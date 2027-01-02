import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { compareAdr, readAdr, readTitle } from './adr-document.ts';
import type { AdrComparison, Change, InstructionList } from './adr-document.ts';
import { tryFromNeighbour } from './init.ts';
import { revisionNotes } from './revision.ts';
import type { RevisionNote } from './revision.ts';
import { discoverTracks, ownTrack } from './tracks.ts';
import type { Track } from './tracks.ts';
import type { Visibility } from './schemas.ts';
import { OntrackError } from './errors.ts';

/** The namespace of the ADRs a repository writes for itself. */
export const OWN = 'local';

/**
 * What `plan` and `apply` offer when no track is installed, on stderr
 * (see docs/commands.md). It names a public track, so that a repository that
 * has none can run something rather than fill in a placeholder.
 * Worded as an option: an agent read "next:" as a step it had to take
 * (trivoallan/ontrack#341).
 */
export const NO_TRACK_NEXT =
  'optional: a track can rule conventions for this repository, for instance the public engineering track\n' +
  '  npm i -D @trivoallan/ontrack-engineering\n' +
  '  other tracks: https://trivoallan.github.io/ontrack/find-a-track/\n';

/**
 * What `plan` and `apply` write instead of NO_TRACK_NEXT when they run in a
 * track's own directory, which installs no track: an agent read "no track
 * found" there as a broken track (trivoallan/ontrack#396).
 */
export function noTrackNext(root: string): string {
  const track = ownTrack(root);
  if (track === null) return NO_TRACK_NEXT;
  return (
    `this directory is the track ${track.name}: plan and apply run in a repository that installs it, for instance one next to it\n` +
    tryFromNeighbour(root, track.name, track.namespace)
  );
}

/**
 * The last line of `plan` and `apply` on standard error when they exit with
 * `2`, which an agent could not tell from a failure (trivoallan/ontrack#396).
 */
export const PLAN_EXIT_NOTE = 'exit code 2: the changes listed above are pending, this is not a failure\n';
export const APPLY_EXIT_NOTE = 'exit code 2: what is listed above still needs a person, this is not a failure\n';

/** Whether the plan holds no track, only the repository's own ADRs. */
export const noTrack = (plan: { namespace: string }[]): boolean => plan.every((t) => t.namespace === OWN);

export type Category = AdrComparison['category'] | 'new' | 'available' | 'removed';
/** A copy whose frontmatter is not valid YAML: its path from the repository root, and the parser's message. */
export type InvalidYaml = { path: string; error: string };
/**
 * An ADR of a track, as `compareAdr` says it stands against the repository's
 * copy, or `new`, `available` or `removed` when only one of the two exists:
 * `available` when the repository has not selected it. `invalidYaml`
 * names the copies that are not valid YAML. `status` is the status of the
 * repository's copy: set when there is one, null when it states none.
 * `domain` is the one the track's copy declares, when it does. `requires` are
 * the ADRs of the track that copy requires, by file name without .md, and
 * `unknownRequires` its entries that designate none, or several. `requiredBy`
 * names the ADR that requires a `new` one, when nothing else selects it.
 * `invalidRuleAgain` holds the entries of the track's `rule_again:` that are
 * none of its revisions after the first.
 * `changes` is what the track says of each revision a `carried` one goes
 * through: no prompt asks to rule it again, so nothing else would say it.
 * `shippedAccepted` is set on a `new` one of an on-demand track that comes
 * because the track ships it `accepted`.
 * `byDefault` is set on a `new` one that comes only because the repository does
 * not import the track on demand.
 */
export type PlannedAdr = {
  name: string;
  category: Category;
  title: string | null;
  domain?: string;
  requires?: string[];
  unknownRequires?: string[];
  requiredBy?: string;
  byDefault?: boolean;
  shippedAccepted?: boolean;
  from?: number | null;
  to?: number | null;
  check?: Change<string>;
  instructions?: Change<InstructionList>;
  invalidYaml?: InvalidYaml[];
  ruleAgain?: number[];
  invalidRuleAgain?: string[];
  changes?: RevisionNote[];
  status?: string | null;
};
/**
 * `rename` is the namespace of the folder `apply` moves to `docs/adr/<namespace>/`,
 * when the namespace changed. `visibility` is the one the track declares.
 * `domains` are those its ADRs declare, sorted, and `unknownDomains` those the
 * repository subscribes to that none declares.
 */
export type TrackPlan = { namespace: string; adrDir: string; adrs: PlannedAdr[]; migration: string[]; rename?: string; onDemand?: boolean; visibility?: Visibility | null; domains?: string[]; unknownDomains?: string[] };
export type Plan = TrackPlan[];

const ORDER: Category[] = ['revised', 'carried', 'new', 'removed', 'undetermined', 'unreadable', 'check', 'instructions', 'available', 'unchanged'];

// `*.md` files placed directly in `dir` (subdirectories ignored), sorted.
export function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
}

function trackFiles(track: Track): string[] {
  try {
    return markdownFiles(track.adrDir);
  } catch {
    throw new OntrackError('E111', `track "${track.namespace}" has no readable ADR directory ${track.adrDir}`);
  }
}

// Gives each ADR its `requires` and `unknownRequires`, from the `entries` of
// the track's copies. An entry designates an ADR by its identifier or its file
// name, never by a reference: the track does not choose its alias.
function resolveRequires(adrs: PlannedAdr[], ids: Map<string, string>, entries: Map<string, string[]>): void {
  const designated = (entry: string) => [...ids].filter(([file, id]) => id === entry || stem(file) === entry).map(([file]) => stem(file));
  for (const adr of adrs) {
    const known = new Set<string>();
    const unknown = new Set<string>();
    for (const entry of entries.get(adr.name) ?? []) {
      const names = designated(entry);
      if (names.length === 1) known.add(names[0]);
      else unknown.add(entry);
    }
    if (known.size > 0) adr.requires = [...known];
    if (unknown.size > 0) adr.unknownRequires = [...unknown];
  }
}

/**
 * The ADRs that those of `from` require, directly or not, each with the ADR
 * that requires it. A rejected ADR requires nothing, and is left out.
 */
export function requirements(adrs: PlannedAdr[], from: PlannedAdr[]): Map<PlannedAdr, PlannedAdr> {
  const byName = new Map(adrs.map((adr) => [stem(adr.name), adr]));
  const applies = (adr: PlannedAdr) => adr.status !== 'rejected';
  const found = new Map<PlannedAdr, PlannedAdr>();
  // A Set yields the entries added while it is read, each once: a cycle ends.
  const reached = new Set(from.filter(applies));
  for (const adr of reached) {
    for (const required of (adr.requires ?? []).flatMap((name) => byName.get(name) ?? [])) {
      if (reached.has(required) || !applies(required)) continue;
      reached.add(required);
      found.set(required, adr);
    }
  }
  return found;
}

function planTrack(root: string, track: Track, shipped: string[], rename?: string): TrackPlan {
  const adrRoot = path.join(root, 'docs', 'adr');
  // A pending rename is classified as if it were done: against the old folder.
  const localDir = path.join(adrRoot, rename ?? track.namespace);
  const adrs: PlannedAdr[] = [];
  const migration: string[] = [];
  const domains = new Set<string>();
  const ids = new Map<string, string>();
  const requires = new Map<string, string[]>();

  for (const file of shipped) {
    const upstream = readFileSync(path.join(track.adrDir, file), 'utf8');
    const title = readTitle(upstream, stem(file));
    const document = readAdr(upstream);
    const domain = document?.domain ?? undefined;
    if (domain !== undefined) domains.add(domain);
    ids.set(file, document?.id ?? stem(file));
    requires.set(file, document?.requires ?? []);
    const invalidRuleAgain = document?.ruleAgain.invalid ?? [];
    const described = { name: file, title, ...(domain === undefined ? {} : { domain }), ...(invalidRuleAgain.length > 0 ? { invalidRuleAgain } : {}) };
    let localPath = path.join(localDir, file);
    if (!existsSync(localPath)) {
      localPath = path.join(adrRoot, file);
      if (!existsSync(localPath)) {
        // What the track ships as `accepted` says how the others are ruled: always imported.
        const accepted = document?.status === 'accepted';
        const selected = accepted || (domain !== undefined && track.domains.includes(domain));
        adrs.push({ ...described, category: selected || !track.onDemand ? 'new' : 'available', ...(selected || track.onDemand ? {} : { byDefault: true }), ...(accepted && track.onDemand ? { shippedAccepted: true } : {}) });
        continue;
      }
      migration.push(file);
    }
    const { invalidYaml, ...comparison } = compareAdr(readFileSync(localPath, 'utf8'), upstream);
    const invalid = [
      { file: localPath, error: invalidYaml?.copy },
      { file: path.join(track.adrDir, file), error: invalidYaml?.shipped },
    ].flatMap(({ file: at, error }) => (error ? [{ path: path.relative(root, at).split(path.sep).join('/'), error }] : []));
    const { category, from, to } = comparison;
    const changes = category === 'carried' && typeof from === 'number' && typeof to === 'number' ? { changes: revisionNotes(upstream, from, to) } : {};
    adrs.push({ ...described, ...comparison, ...(invalid.length > 0 ? { invalidYaml: invalid } : {}), ...changes });
  }

  resolveRequires(adrs, ids, requires);
  // What the repository holds is selected, as what it is about to import is.
  for (const [adr, by] of requirements(adrs, adrs.filter((a) => a.category !== 'available' && !a.byDefault))) {
    if (adr.category === 'available') Object.assign(adr, { category: 'new', requiredBy: stem(by.name) });
    delete adr.byDefault;
  }

  for (const file of existsSync(localDir) ? markdownFiles(localDir) : []) {
    if (shipped.includes(file)) continue;
    const local = readFileSync(path.join(localDir, file), 'utf8');
    adrs.push({ name: file, category: 'removed', title: readTitle(local, stem(file)), status: readAdr(local)?.status ?? null });
  }
  adrs.sort((a, b) => a.name.localeCompare(b.name));
  return {
    namespace: track.namespace,
    adrDir: track.adrDir,
    adrs,
    migration,
    ...(rename ? { rename } : {}),
    onDemand: track.onDemand,
    visibility: track.visibility,
    domains: [...domains].sort(),
    unknownDomains: track.domains.filter((domain) => !domains.has(domain)),
  };
}

const rel = (dir: string) => `docs/adr/${dir}/`;

/**
 * For each track with no folder of its own, the orphan folder of docs/adr/
 * (neither local nor the namespace of an installed track) that holds at least one file it
 * ships: the folder of its former namespace. Throws when
 * a track has two candidates, or a folder two tracks.
 */
function findRenames(adrRoot: string, tracks: Track[], shipped: Map<Track, string[]>): Map<Track, string> {
  const renames = new Map<Track, string>();
  if (!existsSync(adrRoot)) return renames;
  const taken = new Set([OWN, ...tracks.map((t) => t.namespace)]);
  const orphans = readdirSync(adrRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !taken.has(entry.name))
    .map((entry) => ({ name: entry.name, files: new Set(markdownFiles(path.join(adrRoot, entry.name))) }));
  const owner = new Map<string, Track>();
  for (const track of tracks) {
    if (existsSync(path.join(adrRoot, track.namespace))) continue;
    const files = shipped.get(track) ?? [];
    const candidates = orphans.filter((o) => files.some((f) => o.files.has(f))).map((o) => o.name);
    if (candidates.length > 1) {
      throw new OntrackError('E112', `track "${track.namespace}" could be renamed from ${candidates.map(rel).join(' or ')}; remove the folder that is not its own`);
    }
    if (candidates.length === 0) continue;
    const [old] = candidates;
    const other = owner.get(old);
    if (other) {
      throw new OntrackError('E113', `${rel(old)} could be renamed to tracks "${other.namespace}" and "${track.namespace}"; create the folder of the one it is not`);
    }
    owner.set(old, track);
    renames.set(track, old);
  }
  return renames;
}

/** What importing each track would change, as data. Reads only. */
export function buildPlan(root: string): Plan {
  const tracks = discoverTracks(root);
  const adrRoot = path.join(root, 'docs', 'adr');
  const files = new Map(tracks.map((track) => [track, trackFiles(track)]));
  const renames = findRenames(adrRoot, tracks, files);
  const plan = tracks.map((track) => planTrack(root, track, files.get(track) ?? [], renames.get(track)));
  // The repository's own ADRs still placed directly in docs/adr/: the root
  // files no track ships. They move to docs/adr/local/, as a last entry
  // that has no ADR to classify.
  const shipped = new Set([...files.values()].flat());
  const own = existsSync(adrRoot) ? markdownFiles(adrRoot).filter((file) => !shipped.has(file)) : [];
  if (own.length > 0) plan.push({ namespace: OWN, adrDir: path.join(adrRoot, OWN), adrs: [], migration: own });
  return plan;
}

/**
 * Whether nothing is to do on an ADR: it is up to date, or the repository has
 * not selected it, which may last.
 */
const settled = ({ category }: { category: Category }) => category === 'unchanged' || category === 'available';

/**
 * Whether an ADR needs a change: any that is not settled, and a `carried` one
 * only when its check or instructions differ, since those reach AGENTS.md
 * and `check`; a carried revision alone leaves the ruling as it is.
 */
const pendingAdr = (a: { category: Category; check?: unknown; instructions?: unknown }) =>
  !settled(a) && (a.category !== 'carried' || a.check !== undefined || a.instructions !== undefined);

/** True when anything in the plan needs a human. */
export function hasPendingChanges(plan: { adrs: { category: Category; check?: unknown; instructions?: unknown }[]; migration: unknown[]; rename?: string; unknownDomains?: unknown[] }[]): boolean {
  return plan.some((s) => s.rename !== undefined || s.migration.length > 0 || (s.unknownDomains ?? []).length > 0 || s.adrs.some(pendingAdr));
}

/**
 * What `plan` says of a track's visibility against the repository's, or null
 * when there is nothing to say: only a private track in a repository that is
 * public, or that declares nothing, is reported.
 */
export function visibilityNote(track: { visibility?: Visibility | null }, repository: Visibility | null): string | null {
  if (track.visibility !== 'private' || repository === 'private') return null;
  return repository === 'public' ? 'private track, public repository' : "private track; declare this repository's visibility in its package.json";
}

/** True when a private track is imported into a public repository: a finding that makes `plan` exit with 2. */
export const exposed = (plan: { visibility?: Visibility | null }[], repository: Visibility | null): boolean =>
  repository === 'public' && plan.some((t) => t.visibility === 'private');

export const stem = (file: string) => file.replace(/\.md$/, '');
export const row = (category: string, text: string) => `  ${category.padEnd(12)}  ${text}`;
/** An ADR's name, followed by its title when the name carries no slug of its own. */
export const label = (adr: PlannedAdr) => {
  const name = stem(adr.name);
  return name + (adr.title && !/\d-./.test(name) ? `  ${adr.title}` : '');
};

/**
 * The `- ` / `+ ` lines under a `check`, `instructions`, `revised` or
 * `carried` ADR: the check line that goes and the one that comes, then the
 * instructions that go and come. A `revised` ADR has no check change, only
 * instructions. Under a `carried` one, a line then says what the track
 * changed at each revision.
 */
export const changeLines = (adr: PlannedAdr): string[] => [
  ...Object.entries({ '-': adr.check?.from, '+': adr.check?.to })
    .filter(([, line]) => line != null)
    .map(([sign, line]) => `    ${sign} ${line}`),
  ...(adr.instructions
    ? [...(adr.instructions.from?.texts ?? []).map((i) => `    - ${i}`), ...(adr.instructions.to?.texts ?? []).map((i) => `    + ${i}`)]
    : []),
  ...(adr.category === 'carried' ? (adr.changes ?? []) : []).map(({ revision, note }) => `    revision ${revision}: ${note ?? 'the track does not describe it'}`),
];

/** The lines on the subscribed domains that no ADR of the track declares, one each, with those to choose from. */
const unknownDomainLines = ({ domains = [], unknownDomains = [] }: TrackPlan): string[] => {
  const fix = domains.length > 0 ? `use one of ${domains.join(', ')}, or remove it` : 'it declares no domain, remove it';
  return unknownDomains.map((domain) => `  domain: no ADR of the track declares "${domain}"; ${fix}`);
};

/** The lines on the `requires:` entries that designate no single ADR, one each: the repository has nothing to change. */
const unknownRequiresLines = ({ adrs }: TrackPlan): string[] =>
  adrs.flatMap((adr) => (adr.unknownRequires ?? []).map((entry) => `  requires: ${unknownRequire(adr, entry)}`));

/** The lines on the invalid `rule_again:` entries, one each: the repository has nothing to change. */
const invalidRuleAgainLines = ({ adrs }: TrackPlan): string[] =>
  adrs.flatMap((adr) => (adr.invalidRuleAgain ?? []).map((entry) => `  rule_again: ${stem(adr.name)} lists "${entry}", which is none of its revisions after the first: tell its author`));

/** What `plan` and `add` say of `entry`, in the `requires:` of `adr`, when it designates no single ADR. */
export const unknownRequire = (adr: PlannedAdr, entry: string) =>
  `${stem(adr.name)} requires "${entry}", which designates no single ADR of the track: tell its author`;

/** What ends the line of an ADR to import that another one requires, when nothing else selects it. */
export const requiredBySuffix = ({ requiredBy }: PlannedAdr) => (requiredBy === undefined ? '' : ` (required by ${requiredBy})`);

/** The lines under a `revised` ADR on the revisions that ask for a new ruling: no trait key may have moved, so they say why. */
export const ruleAgainLines = (adr: PlannedAdr): string[] => (adr.ruleAgain ?? []).map((revision) => `    revision ${revision}: the track asks for a new ruling`);

/** The `! ` lines under a `revised` ADR whose trait keys could not be compared, one per copy that is not valid YAML. */
export const invalidYamlLines = (adr: PlannedAdr): string[] =>
  (adr.invalidYaml ?? []).map(({ path: file, error }) => `    ! ${file}: not valid YAML, trait keys not compared: ${error}`);

/** An `undetermined` ADR whose track's copy has a revision to adopt, above 0. */
export type ConfirmableAdr = PlannedAdr & { to: number };
/** Whether `apply --confirm` can confirm `adr`: what `plan` offers is what `apply` accepts. */
export const confirmable = (adr: PlannedAdr): adr is ConfirmableAdr =>
  adr.category === 'undetermined' && typeof adr.to === 'number' && adr.to > 0;

/**
 * The `! ` line under an `undetermined` ADR: which copy has no usable
 * `revision:`, and what settles it. An agent found the cause only by reading
 * ontrack's code (trivoallan/ontrack#395).
 */
export const undeterminedLines = (adr: PlannedAdr): string[] => {
  if (adr.category !== 'undetermined') return [];
  return [
    confirmable(adr)
      ? `    ! your copy has no revision: if your ruling still holds, apply --confirm ${stem(adr.name)} gives it revision ${adr.to}`
      : "    ! the track's copy has no usable revision: its author adds one, revision: 1 for a first version",
  ];
};

/**
 * The next step of `plan` and `apply` when ADRs are undetermined and their
 * track's copy has a revision: the command that confirms them; none otherwise.
 */
export function confirmNext(plan: Plan): string {
  const names = plan.flatMap((t) => t.adrs.filter(confirmable).map((a) => stem(a.name)));
  if (names.length === 0) return '';
  const s = names.length > 1 ? 's' : '';
  return `next: ${names.length} undetermined ADR${s}: confirm each ruling that still holds\n` + names.map((n) => `  npx ontrack apply --confirm ${n}\n`).join('');
}

const hasAvailable = (track: TrackPlan) => track.adrs.some((a) => a.category === 'available');

/**
 * What `available` asks of the repository, which is nothing: an agent guessed
 * otherwise from the word alone (trivoallan/ontrack#471). Empty when no ADR is
 * available. The command names the track when only one has such ADRs.
 */
export function availableNote(plan: Plan): string {
  const tracks = plan.filter(hasAvailable).map((t) => t.namespace);
  if (tracks.length === 0) return '';
  const track = tracks.length === 1 ? tracks[0] : '<track>';
  return `not imported, nothing to do or to record; \`apply\` leaves them out, \`npx ontrack add ${track} <adr>\` imports one`;
}

/**
 * The contract output (see docs/commands.md). With `all`, the unchanged and
 * available ADRs get a line too and every ADR line carries the repository's status. With
 * `visibility`, the repository's, a track's lines end with its visibility line
 * when it has one; `apply` leaves it out of its standard output. With
 * `onAvailable`, the text of `availableNote`, the first track that has such ADRs
 * says it under its summary line; `apply` leaves it out of what remains after a run.
 */
export function formatPlan(
  plan: Plan,
  { all = false, visibility, onAvailable }: { all?: boolean; visibility?: { repository: Visibility | null }; onAvailable?: string } = {},
): string {
  const firstAvailable = plan.find(hasAvailable);
  const lines: string[] = plan.some((s) => s.namespace !== OWN) ? [] : ['no track found'];
  for (const track of plan) {
    const counts = ORDER.map((category): [Category, number] => [
      category,
      track.adrs.filter((a) => a.category === category).length,
    ]).filter(([category, n]) => n > 0 || category === 'unchanged');
    if (track.namespace !== OWN) lines.push(`${track.namespace}: ${counts.map(([c, n]) => `${n} ${c}`).join(', ')}`);
    if (onAvailable && track === firstAvailable) lines.push(`  available: ${onAvailable}`);

    for (const adr of track.adrs) {
      if (settled(adr) && !all) continue;
      const revision = adr.category === 'revised' || adr.category === 'carried' ? ` (revision ${adr.from} → ${adr.to})` : '';
      const status = all ? `${(adr.status ?? '-').padEnd(10)}  ` : '';
      const domain = adr.category === 'available' && adr.domain ? ` (domain: ${adr.domain})` : '';
      const by = adr.category === 'new' ? requiredBySuffix(adr) + (adr.shippedAccepted ? ' (always imported: the track ships it accepted)' : '') : '';
      lines.push(row(adr.category, status + label(adr) + revision + domain + by), ...changeLines(adr), ...ruleAgainLines(adr), ...invalidYamlLines(adr), ...undeterminedLines(adr));
    }

    if (track.rename) lines.push(`rename: ${rel(track.rename)} → ${rel(track.namespace)}`);
    if (track.migration.length > 0) {
      const n = track.migration.length;
      lines.push(`migration: ${n} file${n === 1 ? '' : 's'} docs/adr/ → docs/adr/${track.namespace}/`);
      for (const file of track.migration) lines.push(row('move', file));
    }
    lines.push(...unknownDomainLines(track), ...unknownRequiresLines(track), ...invalidRuleAgainLines(track));
    const note = visibility && visibilityNote(track, visibility.repository);
    if (note) lines.push(`  visibility: ${note}`);
  }
  return `${lines.join('\n')}\n`;
}

/** The lines of `plan --all` on the repository's own ADRs (see docs/commands.md); none when there is none. */
export function formatOwn(own: { ref: string; title: string | null; status: string | null }[]): string[] {
  if (own.length === 0) return [];
  const n = own.length;
  return [
    `${OWN}: ${n} ADR${n === 1 ? '' : 's'} of this repository`,
    ...own.map(({ ref, title, status }) => {
      const name = ref.slice(OWN.length + 1);
      return row('own', `${(status ?? '-').padEnd(10)}  ${name}${title && !/\d-./.test(name) ? `  ${title}` : ''}`);
    }),
  ];
}

/**
 * What `plan` adds to a bare "no track found", so that nothing to do reads as
 * a state rather than a blank (trivoallan/ontrack#347): the count of the
 * repository's own ADRs, and AGENTS.md when its block is up to date.
 */
export function formatSettled(own: number, agentsCurrent: boolean): string {
  const lines = own === 0 ? [] : [`${OWN}: ${own} ADR${own === 1 ? '' : 's'} of this repository, nothing to change`];
  if (agentsCurrent) lines.push('AGENTS.md: instructions block up to date');
  return lines.map((l) => `${l}\n`).join('');
}

/** The lines on the ADRs ontrack ignores for their status (see docs/commands.md); none when there is none. */
export function formatUnknownStatus(unknown: { ref: string; status: string | null }[]): string[] {
  if (unknown.length === 0) return [];
  const n = unknown.length;
  return [
    `status: ${n} ADR${n === 1 ? '' : 's'} ignored, not proposed, accepted or rejected`,
    ...unknown.map(({ ref, status }) => row('unknown', `${ref} (${status === null ? 'no status' : `status: ${status}`})`)),
  ];
}

/**
 * The lines on the trait keys that ADRs of more than one track declare (see
 * docs/commands.md); none when there is none. A warning: the exit code does
 * not change, since the repository may still reject one of the ADRs.
 */
export function formatShared(shared: { key: string; refs: string[] }[]): string[] {
  if (shared.length === 0) return [];
  const n = shared.length;
  return [
    `traits: ${n} key${n === 1 ? '' : 's'} declared by more than one track, rule on them together`,
    ...shared.map(({ key, refs }) => row('shared', `${key} in ${refs.join(', ')}`)),
  ];
}

/**
 * The lines on the rejected ADRs that a decision requires (see
 * docs/commands/plan.mdx); none when there is none. A warning, as for the
 * shared keys: both rulings may hold, each with its reasons.
 */
export function formatRejectedRequired(found: { ref: string; requiredBy: string }[]): string[] {
  if (found.length === 0) return [];
  const n = new Set(found.map(({ ref }) => ref)).size;
  return [
    `requires: ${n} rejected ADR${n === 1 ? '' : 's'} that an accepted one requires, rule on one of them again`,
    ...found.map(({ ref, requiredBy }) => row('rejected', `${ref} required by ${requiredBy}`)),
  ];
}

/** The lines on the `supersedes:` entries that designate no ADR (see docs/commands.md); none when there is none. */
export function formatUnresolved(unresolved: { ref: string; name: string }[]): string[] {
  if (unresolved.length === 0) return [];
  const n = unresolved.length;
  return [
    `supersedes: ${n} reference${n === 1 ? '' : 's'} to no ADR`,
    ...unresolved.map(({ ref, name }) => row('unresolved', `${ref} supersedes ${name}`)),
  ];
}
