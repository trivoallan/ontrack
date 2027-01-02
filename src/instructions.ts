// Gathers the traits a repository decided in its ADRs into one block for
// AGENTS.md. The block is copied verbatim: governance says a trait "is read
// without interpretation", and agents read YAML natively. Only its keys count
// here, to refuse two ADRs that decide the same one.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Link } from './links.ts';
import type { Plan } from './plan.ts';
import { OWN, markdownFiles } from './plan.ts';
import { readAdr as readDocument, readTitle } from './adr-document.ts';
import type { Problem, Traits } from './adr-document.ts';
import { OntrackError } from './errors.ts';

type AdrFile = { dir: string; ns: string; file: string };

/**
 * An ADR as read from docs/adr/. `traits` and `check` are null, and
 * `instructions` empty, unless it is `accepted`. `invalidTraits` says why the
 * traits of an accepted one cannot be read, which only matters in force.
 */
export type Adr = {
  ref: string;
  path: string;
  ns: string;
  id: string;
  status: string | null;
  title: string | null;
  supersedes: string[];
  traits: Traits | null;
  invalidTraits?: Problem;
  check: string | null;
  instructions: string[];
};
export type Instructions = { decided: Adr[]; pending: Adr[] };

const stem = (file: string) => file.replace(/\.md$/, '');
const byRef = (a: Adr, b: Adr) => a.ref.localeCompare(b.ref);

// docs/adr/<namespace>/*.md as `<namespace>`; the repository's own are in
// `local`. docs/adr/*.md is their historical layout, still read as `local`.
function adrFiles(root: string): AdrFile[] {
  const adrRoot = path.join(root, 'docs', 'adr');
  if (!existsSync(adrRoot)) return [];
  const files = markdownFiles(adrRoot).map((file) => ({ dir: adrRoot, ns: OWN, file }));
  for (const { file } of files) {
    if (existsSync(path.join(adrRoot, OWN, file))) {
      throw new OntrackError('E201', `docs/adr/${file} and docs/adr/${OWN}/${file} are the same ADR; keep one`);
    }
  }
  for (const entry of readdirSync(adrRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(adrRoot, entry.name);
    files.push(...markdownFiles(dir).map((file) => ({ dir, ns: entry.name, file })));
  }
  return files;
}

function readAdr(root: string, { dir, ns, file }: AdrFile): Adr | null {
  const full = path.join(dir, file);
  const text = readFileSync(full, 'utf8');
  const doc = readDocument(text);
  if (doc === null) return null;
  const where = path.relative(root, full).split(path.sep).join('/');
  const accepted = doc.status === 'accepted';
  const inline = doc.problems.find((p) => p.kind === 'inline');
  const invalidTraits = doc.problems.find((p) => p.kind === 'yaml');
  if (accepted && inline) throw new OntrackError(inline.code, `${where}: ${inline.message}`);
  return {
    ref: `${ns}/${stem(file)}`,
    path: where,
    ns,
    id: doc.id ?? stem(file),
    status: doc.status,
    title: readTitle(text, stem(file)),
    supersedes: accepted ? doc.supersedes.map(({ name }) => name) : [],
    traits: accepted ? doc.traits : null,
    ...(accepted && invalidTraits ? { invalidTraits } : {}),
    check: accepted ? (doc.check?.command ?? null) : null,
    instructions: accepted ? (doc.instructions?.texts ?? []) : [],
  };
}

/**
 * `supersedes:` entries that name namespace `from`, each with its line and
 * the entry it becomes under `to`. A file of docs/adr/<from>/ is reported at
 * its path under docs/adr/<to>/. Reads only.
 */
export function supersedesNaming(root: string, from: string, to: string): Link[] {
  const found: Link[] = [];
  for (const { dir, ns, file } of adrFiles(root)) {
    const where = ns === from ? `docs/adr/${to}/${file}` : path.relative(root, path.join(dir, file)).split(path.sep).join('/');
    for (const { name, line } of readDocument(readFileSync(path.join(dir, file), 'utf8'))?.supersedes ?? []) {
      if (name.startsWith(`${from}/`)) found.push({ file: where, line, old: name, new: `${to}/${name.slice(from.length + 1)}` });
    }
  }
  return found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** A trait key that ADRs of more than one track declare, with their references, sorted. */
export type SharedKey = { key: string; refs: string[] };

/**
 * The trait keys that ADRs of two tracks or more declare, as the tracks ship
 * them, sorted by key: the repository would meet them as E203 once it accepts
 * both. Left out: a copy the repository rejected, an ADR it has not selected,
 * and a key every holder of which is accepted, which E203 reports already.
 * Clashes are found as E203 finds them: a leaf of one ADR is a key path of the
 * other.
 */
export function sharedTraitKeys(plan: Plan): SharedKey[] {
  const held = plan.flatMap((track) =>
    track.adrs.flatMap((adr) => {
      if (adr.category === 'removed' || adr.category === 'available' || adr.status === 'rejected') return [];
      const traits = readDocument(readFileSync(path.join(track.adrDir, adr.name), 'utf8'))?.traits;
      if (!traits) return [];
      return [{ ref: `${track.namespace}/${stem(adr.name)}`, ns: track.namespace, accepted: adr.status === 'accepted', ...traits.keys }];
    }),
  );
  const shared = new Map<string, Set<(typeof held)[number]>>();
  for (const a of held) {
    for (const b of held) {
      if (a.ns === b.ns) continue;
      for (const leaf of a.leaves) {
        if (!b.paths.has(leaf)) continue;
        const holders = shared.get(leaf) ?? new Set();
        shared.set(leaf, holders.add(a).add(b));
      }
    }
  }
  return [...shared]
    .filter(([, holders]) => [...holders].some((h) => !h.accepted))
    .map(([key, holders]) => ({ key, refs: [...holders].map((h) => h.ref).sort() }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Every readable ADR of the repository, unsorted. Reads docs/adr/ only. */
export function readAdrs(root: string): Adr[] {
  return adrFiles(root).map((f) => readAdr(root, f)).filter((adr) => adr !== null);
}

/**
 * Each superseded ADR mapped to the `accepted` ADR that names it in
 * `supersedes:`. A plain name matches in the superseding ADR's directory.
 */
export function supersededBy(adrs: Adr[]): Map<Adr, Adr> {
  const superseded = new Map<Adr, Adr>();
  for (const adr of adrs) {
    for (const name of adr.supersedes) {
      for (const other of supersedable(adrs, adr, name)) superseded.set(other, adr);
    }
  }
  return superseded;
}

/**
 * The decisions in force that supersede `adr`, sorted by reference: when the
 * one that names it is itself superseded, the one at the end of the chain.
 * Empty when nothing supersedes it.
 */
export function supersedingInForce(adrs: Adr[], adr: Adr): Adr[] {
  const chain = new Set([adr]);
  const inForce: Adr[] = [];
  // A Set yields the entries added while it is read, each once: a cycle ends.
  for (const old of chain) {
    const by = adrs.filter((a) => a.supersedes.some((name) => supersedable(adrs, a, name).includes(old)));
    if (by.length === 0 && old !== adr) inForce.push(old);
    by.forEach((a) => chain.add(a));
  }
  return inForce.sort(byRef);
}

// The ADRs other than `adr` that `name`, one of its `supersedes:` entries, designates.
function supersedable(adrs: Adr[], adr: Adr, name: string): Adr[] {
  const slash = name.indexOf('/');
  const [ns, id] = slash < 0 ? [adr.ns, name] : [name.slice(0, slash), name.slice(slash + 1)];
  return adrs.filter((other) => other !== adr && other.ns === ns && other.id === id);
}

/** A `supersedes:` entry of an `accepted` ADR that designates no ADR. */
export type Unresolved = { ref: string; name: string };

/**
 * The `supersedes:` entries that designate no ADR, sorted by reference. Empty
 * when the ADRs cannot be read: `plan` reports that through AGENTS.md.
 */
export function unresolvedSupersedes(root: string): Unresolved[] {
  let adrs: Adr[];
  try {
    adrs = readAdrs(root);
  } catch {
    return [];
  }
  return adrs
    .flatMap((adr) => adr.supersedes.filter((name) => supersedable(adrs, adr, name).length === 0).map((name) => ({ ref: adr.ref, name })))
    .sort((a, b) => a.ref.localeCompare(b.ref));
}

/** A `rejected` ADR, `ref`, and an ADR that requires it, `requiredBy`. */
export type RejectedRequired = { ref: string; requiredBy: string };

// Each ADR of a track with the status `status` and each rejected one it
// directly requires, as the track's copy says: their references in the track's
// namespace, and, under `held`, where the copies are until `apply` moves them.
function rejectedRequirements(plan: Plan, status: string): (RejectedRequired & { held: RejectedRequired })[] {
  return plan.flatMap(({ namespace, adrs, rename, migration }) => {
    const held = (name: string) => `${migration.includes(`${name}.md`) ? OWN : (rename ?? namespace)}/${name}`;
    const rejected = new Set(adrs.filter((a) => a.status === 'rejected').map((a) => stem(a.name)));
    return adrs
      .filter((adr) => adr.status === status)
      .flatMap((adr) => (adr.requires ?? []).filter((name) => rejected.has(name)).map((name) => {
        const by = stem(adr.name);
        return { ref: `${namespace}/${name}`, requiredBy: `${namespace}/${by}`, held: { ref: held(name), requiredBy: held(by) } };
      }));
  });
}

/**
 * The ADRs the repository rejected while a decision requires them, as the
 * track's copy of that decision says, in the order of the decisions. Left out:
 * a rejected one that a decision supersedes, as `review` leaves it out. Empty
 * when the ADRs cannot be read: `plan` reports that through AGENTS.md.
 */
export function rejectedRequired(root: string, plan: Plan): RejectedRequired[] {
  let superseded: Set<string>;
  try {
    superseded = new Set([...supersededBy(readAdrs(root)).keys()].map(({ ref }) => ref));
  } catch {
    return [];
  }
  return rejectedRequirements(plan, 'accepted')
    .filter(({ held }) => !superseded.has(held.requiredBy) && !superseded.has(held.ref))
    .map(({ ref, requiredBy }) => ({ ref, requiredBy }));
}

/** The same for the `proposed` ADRs, each named where its copy is now: ruling on one meets the rejection. */
export const rejectedRequiredByProposed = (plan: Plan): RejectedRequired[] => rejectedRequirements(plan, 'proposed').map(({ held }) => held);

/**
 * The repository's own ADRs, those of docs/adr/local/, in reference order:
 * no track ships them, so the plan holds none. Empty when the ADRs cannot be
 * read: `plan` reports that through AGENTS.md.
 */
export function ownAdrs(root: string): Adr[] {
  let adrs: Adr[];
  try {
    adrs = readAdrs(root);
  } catch {
    return [];
  }
  return adrs.filter((adr) => adr.ns === 'local').sort((a, b) => a.ref.localeCompare(b.ref));
}

/** The values of `status:` that ontrack reads (see docs/file-formats.md). */
const STATUSES = ['proposed', 'accepted', 'rejected'];

/** An ADR whose `status:` is none of STATUSES; null when it has none. */
export type UnknownStatus = { ref: string; status: string | null };

/**
 * The ADRs that every command ignores because of their status, sorted by
 * reference: a typo such as `acepted` would otherwise drop an ADR from the
 * instructions block, from review and from check without a word. Empty when
 * the ADRs cannot be read: `plan` reports that through AGENTS.md.
 */
export function unknownStatuses(root: string): UnknownStatus[] {
  let adrs: Adr[];
  try {
    adrs = readAdrs(root);
  } catch {
    return [];
  }
  return adrs
    .filter((adr) => !STATUSES.includes(adr.status ?? ''))
    .map(({ ref, status }) => ({ ref, status }))
    .sort((a, b) => a.ref.localeCompare(b.ref));
}

// Resolves supersession and trait conflicts once for instructions and check.
function resolve(root: string) {
  const adrs = readAdrs(root);
  const superseded = supersededBy(adrs);

  const inForce = adrs.filter((a) => a.status === 'accepted' && !superseded.has(a)).sort(byRef);
  // Refused before the keys are compared: a block no parser reads has none.
  for (const { path: file, invalidTraits } of inForce) {
    if (invalidTraits) throw new OntrackError(invalidTraits.code, `${file}: ${invalidTraits.message}`);
  }
  // An ADR reaches AGENTS.md with traits, instructions, or both.
  const decided = inForce.filter((a) => a.traits !== null || a.instructions.length > 0);
  const pathOwner = new Map<string, string>();
  const leafOwner = new Map<string, string>();
  for (const adr of decided) {
    if (adr.traits === null) continue;
    const { paths, leaves } = adr.traits.keys;
    // A leaf of one ADR clashes with any path of the other: same key, or a
    // value one sets where the other nests keys.
    const clash = [...leaves].find((p) => pathOwner.has(p)) ?? [...paths].find((p) => leafOwner.has(p));
    if (clash !== undefined) {
      throw new OntrackError(
        'E203',
        `trait "${clash}" is decided by both ${pathOwner.get(clash)} and ${adr.ref}; ` +
          'supersede one of them (supersedes:) to settle it',
      );
    }
    for (const p of paths) pathOwner.set(p, adr.ref);
    for (const p of leaves) leafOwner.set(p, adr.ref);
  }
  const pending = adrs.filter((a) => a.status === 'proposed').sort(byRef);
  return { decided, pending, inForce };
}

/**
 * { decided, pending }: the ADRs in force with traits or instructions, and
 * those still `proposed`, each sorted by reference. Throws when two decided ADRs decide
 * the same trait key, or when the traits of one are not valid YAML. Reads
 * docs/adr/ only.
 */
export function buildInstructions(root: string): Instructions {
  const { decided, pending } = resolve(root);
  return { decided, pending };
}

/** Every `accepted` ADR not superseded, sorted by reference. Throws like buildInstructions. */
export const adrsInForce = (root: string) => resolve(root).inForce;

export const heading = (adr: Adr) => (adr.title ? `${adr.title} (${adr.ref})` : adr.ref);

const isOntrack = (root: string) => {
  const manifest = path.join(root, 'package.json');
  return existsSync(manifest) && (JSON.parse(readFileSync(manifest, 'utf8')) as { name?: unknown }).name === '@trivoallan/ontrack';
};

/**
 * Names the package in `npx ontrack`, since npx otherwise fetches the
 * unrelated `ontrack` package from the registry. Every command ontrack prints
 * takes this canonical form, installed or not, so that an agent meets one
 * form only (trivoallan/ontrack#344). The ontrack repository keeps
 * `npx ontrack`: npx runs its own bin, not the published package.
 */
export const qualify = (root: string, text: string) =>
  isOntrack(root) ? text : text.replaceAll('npx ontrack', 'npx -p @trivoallan/ontrack ontrack');

/**
 * The last line of the prompts of `decide`, `review` and `suggest`, which exit
 * with `2` when they print one: an agent read that code as a failure
 * (trivoallan/ontrack#331).
 */
export const EXIT_NOTE = 'ontrack exits with `2` after printing this prompt: that means there is a prompt to follow, not an error.';

/** A prompt followed by EXIT_NOTE. */
export const withExitNote = (prompt: string): string => `${prompt}\n${EXIT_NOTE}\n`;

/** Tells the agent which command prepares a ruling, so it does not improvise one, and to check before pushing, while a failure is still cheap to fix. */
export const REVIEW_HINT = 'When asked to review, rule on or supersede an ADR, run `npx ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx ontrack decide` and follow its output. When asked which decisions were never recorded, run `npx ontrack suggest` and follow its output. Before pushing, run `npx ontrack check` and fix what it reports, except a failure your change did not cause and that an open tracking item, labelled `ontrack`, already covers: cite that item and leave the fix to it.';

/** The contract output (see docs/commands.md). */
export function formatInstructions({ decided, pending }: Instructions): string {
  const lines = ['<!-- ontrack:begin -->', '## Repository instructions (ontrack)', '', REVIEW_HINT, ''];
  for (const adr of decided) {
    lines.push(`### ${heading(adr)}`, '');
    if (adr.traits !== null) lines.push('```yaml', ...adr.traits.block, '```', '');
    if (adr.instructions.length > 0) lines.push(...adr.instructions.map((i) => `- ${i}`), '');
  }
  if (pending.length > 0) {
    lines.push('### Not yet decided', '', ...pending.map((adr) => `- ${heading(adr)}`), '');
  }
  lines.push('<!-- ontrack:end -->');
  return `${lines.join('\n')}\n`;
}
