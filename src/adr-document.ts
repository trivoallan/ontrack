// Everything ontrack knows about the text of an ADR: where its frontmatter
// is, what each key holds, what a track's revision changes in a repository's
// copy, and how to change one line and leave every other byte as it was.
// Text in, data or text out: this module reads and writes no file.
//
// Two readings, on purpose. The keys are found line by line, which accepts an
// unquoted `check:` no YAML parser would; the traits and `rule_again:` are each
// a YAML document of their own, whose content only a parser knows for certain. `compareAdr` alone
// parses the whole frontmatter, and reports one that is not valid YAML.
import { parse } from 'yaml';
import type { z } from 'zod';
import { adrFrontmatter, scalar } from './schemas.ts';
import { OntrackError } from './errors.ts';

export type Mapping = Record<string, unknown>;
export const isMapping = (v: unknown): v is Mapping => typeof v === 'object' && v !== null && !Array.isArray(v);

/** The dotted paths of the keys, and those with no key under them. */
export type TraitKeys = { paths: Set<string>; leaves: Set<string> };
/** `block` is the text as written, dedented; `values` and `keys` are what a YAML parser reads in it. */
export type Traits = { block: string[]; values: Mapping; keys: TraitKeys };
/** `lines` are the key line and its items as written, right-trimmed; `texts`, the instructions they hold. */
export type InstructionList = { lines: string[]; texts: string[] };
/**
 * What is wrong in the text, without the file, which the caller names:
 * `inline`, a value on a line that must hold none, or `yaml`, traits no
 * parser reads.
 */
export type Problem = { kind: 'inline' | 'yaml'; code: string; message: string };

/** An ADR's frontmatter. An absent or empty value is null; `line` counts from 1 in the file. */
export type AdrDocument = {
  id: string | null;
  status: string | null;
  revision: number | null;
  domain: string | null;
  check: { line: string; command: string | null } | null;
  supersedes: { name: string; line: number }[];
  /** The entries as written: what they designate is for the track to say. */
  requires: string[];
  /**
   * The revisions that ask for a new ruling whatever the trait keys, sorted,
   * and the entries that are no revision of this ADR after the first, as text.
   */
  ruleAgain: { revisions: number[]; invalid: string[] };
  /** Null when there is none, and when a problem says why it cannot be read. */
  traits: Traits | null;
  instructions: InstructionList | null;
  /** The caller decides whether they stop it: a `proposed` ADR may hold some. */
  problems: Problem[];
};

/** Before (`from`, the repository's copy) and after (`to`, the track's); null when absent. */
export type Change<T> = { from: T | null; to: T | null };
/**
 * How the repository's copy stands against the track's. `from` and `to` are
 * the revisions: both when `revised` or `carried`, `to` alone when
 * `undetermined`. `check` and `instructions` are set when they differ and
 * concern the category. `invalidYaml` says, for an accepted `revised` copy,
 * which frontmatter kept the trait keys from being compared. `ruleAgain`
 * holds, for an accepted `revised` copy, the revisions after its own that the
 * track lists as asking for a new ruling.
 */
export type AdrComparison = {
  category: 'revised' | 'carried' | 'undetermined' | 'unreadable' | 'check' | 'instructions' | 'unchanged';
  status: string | null;
  from?: number | null;
  to?: number | null;
  check?: Change<string>;
  instructions?: Change<InstructionList>;
  invalidYaml?: { copy: string | null; shipped: string | null };
  ruleAgain?: number[];
};

const FENCE = /^---\s*$/;
const PAIR = /^([A-Za-z_][\w-]*):\s*(.*?)\s*$/;
const ITEM = /^\s*-( |$)/;

// A line that may sit inside a frontmatter. Anything else (a prose line, a
// code fence) is body, and stops the search for the closing fence: that is
// what keeps a truncated frontmatter from swallowing a body example.
const mayBelongToFrontmatter = (line: string): boolean =>
  line.trim() === '' || line.startsWith('#') || /^[A-Za-z_][\w-]*\s*:/.test(line) || /^-( |$)/.test(line) || /^\s/.test(line);

// Lines between the fences, without their line ending, or null when the
// frontmatter is unreadable. The line at index `i` is line `i + 2` of the file.
function frontmatter(text: string): string[] | null {
  const lines = text.split(/\r?\n/);
  if (!FENCE.test(lines[0])) return null;
  for (let i = 1; i < lines.length; i += 1) {
    if (FENCE.test(lines[i])) return lines.slice(1, i);
    if (!mayBelongToFrontmatter(lines[i])) return null;
  }
  return null;
}

const { shape } = adrFrontmatter;
type Fields = Pick<z.infer<typeof adrFrontmatter>, 'adr' | 'title' | 'status' | 'revision' | 'domain' | 'check'>;

// What `model` reads in `raw`; null when it refuses it, which is "no value",
// never an error.
function accept<T>(model: z.ZodType<T>, raw: string): T | null {
  const parsed = model.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

// The values of each top-level `key:` line, in order; null where the model
// refuses one.
function values<K extends keyof Fields>(fm: string[], key: K): (Fields[K] | null)[] {
  return fm.flatMap((line) => {
    const pair = PAIR.exec(line);
    return pair?.[1] === key ? [accept(shape[key] as unknown as z.ZodType<Fields[K]>, pair[2])] : [];
  });
}

// A top-level key that may continue below: the index of its line, what the
// line holds after the colon, and the lines below that `belongs` accepts,
// blank ones among them. Null when the key is absent.
function entry(fm: string[], key: string, belongs: (line: string) => boolean) {
  const at = fm.findIndex((l) => l.startsWith(`${key}:`));
  if (at < 0) return null;
  let end = at + 1;
  for (let i = end; i < fm.length && (fm[i].trim() === '' || belongs(fm[i])); i += 1) {
    if (fm[i].trim() !== '') end = i + 1;
  }
  return { at, inline: fm[at].slice(key.length + 1).trim(), below: fm.slice(at + 1, end) };
}

const keyLine = (fm: string[], key: string) => entry(fm, key, () => false);
const isItem = (l: string) => ITEM.test(l);

// A list of ADR names, each with its line in the file.
function readNames(fm: string[], key: 'supersedes' | 'requires'): { name: string; line: number }[] {
  // A comment between two items of `requires:` must not drop those below it without a word.
  const item = key === 'requires' ? /^\s*(-\s|#)/ : /^\s*-\s/;
  const found = entry(fm, key, (l) => item.test(l));
  if (found === null) return [];
  const inline = accept(scalar, found.inline) ?? '';
  // A lone name is easy to write, and would otherwise be dropped without a word.
  const lone = key === 'requires' && inline !== '' && !inline.startsWith('[');
  const items = lone
    ? [{ name: inline, line: found.at + 2 }]
    : inline.startsWith('[')
    ? inline.replace(/^\[|\]$/g, '').split(',').map((name) => ({ name, line: found.at + 2 }))
    : found.below.map((l, i) => ({ name: l.replace(/^\s*-/, ''), line: found.at + 3 + i }));
  return items.flatMap(({ name: raw, line }) => {
    const name = accept(shape[key].element, raw);
    return name === null ? [] : [{ name, line }];
  });
}

// A track's text must not make every command print the parser's warnings.
const parseYaml = (lines: string[]): unknown => parse(lines.join('\n'), { logLevel: 'error' });

// The parser's message, with the line and column in the file: `above` is the
// number of lines above the parsed text, `cut` the columns taken off each of
// its lines. Some errors, such as an alias to nothing, have no position.
function yamlMessage(err: unknown, above: number, cut: number[] = []): string {
  const { message, linePos } = err as Error & { linePos?: { line: number; col: number }[] };
  const head = message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '');
  if (!linePos) return head;
  const [{ line, col }] = linePos;
  return `${head} (line ${line + above}, column ${col + (cut[line - 1] ?? 0)})`;
}

// A key that holds a dot is quoted, so that it does not read as two levels.
function traitKeys(mapping: Mapping, parent = ''): TraitKeys {
  const keys: TraitKeys = { paths: new Set(), leaves: new Set() };
  for (const [key, value] of Object.entries(mapping)) {
    const path = parent + (key.includes('.') ? JSON.stringify(key) : key);
    const under = isMapping(value) ? traitKeys(value, `${path}.`) : null;
    keys.paths.add(path);
    if (under === null || under.paths.size === 0) keys.leaves.add(path);
    under?.paths.forEach((p) => keys.paths.add(p));
    under?.leaves.forEach((p) => keys.leaves.add(p));
  }
  return keys;
}

function readTraits(fm: string[]): Traits | Problem | null {
  const found = entry(fm, 'traits', (l) => /^\s/.test(l));
  if (found === null) return null;
  const inline = accept(scalar, found.inline) ?? '';
  if (inline === '{}') return null;
  if (inline !== '') return { kind: 'inline', code: 'E202', message: `write traits: as an indented block, not "${inline}"` };
  if (found.below.length === 0) return null;
  const indent = found.below[0].length - found.below[0].trimStart().length;
  const block = found.below.map((l) => l.replace(new RegExp(`^\\s{0,${indent}}`), ''));
  const first = found.at + 3;
  const invalid = (why: string): Problem => ({ kind: 'yaml', code: 'E210', message: `its traits block is not valid YAML: ${why}` });
  let read: unknown;
  try {
    // A block of comments holds no key yet, which is no error.
    read = block.every((l) => /^\s*(#|$)/.test(l)) ? {} : parseYaml(block);
    // A check reads the values as JSON, which an alias to its own parent has none of.
    JSON.stringify(read);
  } catch (err) {
    const why = yamlMessage(err, first - 1, found.below.map((l, i) => l.length - block[i].length));
    return invalid((err as { linePos?: unknown }).linePos ? why : `${why} (block at line ${first})`);
  }
  if (!isMapping(read)) return invalid(`it holds no key (block at line ${first})`);
  return { block, values: read, keys: traitKeys(read) };
}

// The revisions listed under `rule_again:`. Read as YAML, not line by line, so
// that no way to write the list drops an entry without a word.
function readRuleAgain(fm: string[], revision: number | null): AdrDocument['ruleAgain'] {
  const found = entry(fm, 'rule_again', (l) => /^[\s#-]/.test(l));
  const revisions = new Set<number>();
  // The key written twice, or in a form that the line scanner does not find.
  const invalid = new Set(fm.filter((l, i) => i !== found?.at && /^rule_again\s*:/.test(l)).map((l) => l.trim()));
  const text = found === null ? [] : [found.inline, ...found.below];
  let read: unknown;
  try {
    read = parseYaml(text) ?? [];
    // An alias to its own parent has no JSON.
    JSON.stringify(read);
  } catch {
    read = text.join(' ');
  }
  for (const item of Array.isArray(read) ? read : [read]) {
    const written = (typeof item === 'string' ? item : JSON.stringify(item)).replace(/\s+/g, ' ').trim();
    const n = accept(shape.rule_again.element, written);
    // No repository has ruled before revision 1, and a later one than the ADR's is a typo.
    if (n !== null && n > 1 && (revision === null || n <= revision)) revisions.add(n);
    else invalid.add(written);
  }
  return { revisions: [...revisions].sort((a, b) => a - b), invalid: [...invalid] };
}

function readInstructions(fm: string[]): { list: InstructionList | null; problem: Problem | null } {
  const found = entry(fm, 'instructions', isItem);
  if (found === null) return { list: null, problem: null };
  const texts = found.below.map((l) => accept(shape.instructions.element, l.replace(ITEM, ''))).filter((text) => text !== null);
  const list = { lines: [fm[found.at], ...found.below].map((l) => l.trimEnd()), texts };
  const problem: Problem | null =
    found.inline === '' || found.inline === '[]' ? null : { kind: 'inline', code: 'E208', message: `write instructions: as a list of "- " lines, not "${found.inline}"` };
  return { list, problem };
}

/** The frontmatter of an ADR; null when it is unreadable. Never throws. */
export function readAdr(text: string): AdrDocument | null {
  const fm = frontmatter(text);
  if (fm === null) return null;
  const check = keyLine(fm, 'check');
  const traits = readTraits(fm);
  const instructions = readInstructions(fm);
  const broken = traits !== null && 'code' in traits;
  const revision = values(fm, 'revision').find((v) => v !== null) ?? null;
  return {
    id: values(fm, 'adr')[0] ?? null,
    status: values(fm, 'status')[0] ?? null,
    revision,
    domain: values(fm, 'domain')[0] ?? null,
    check: check && { line: fm[check.at].trimEnd(), command: values(fm, 'check')[0] ?? null },
    supersedes: readNames(fm, 'supersedes'),
    requires: readNames(fm, 'requires').map(({ name }) => name),
    ruleAgain: readRuleAgain(fm, revision),
    traits: broken ? null : traits,
    instructions: instructions.list,
    problems: [...(broken ? [traits] : []), ...(instructions.problem ? [instructions.problem] : [])],
  };
}

/**
 * The ADR's title: frontmatter `title:`, else the first `# ` heading without
 * a leading `<name>:` repeating the file name; null when there is none. Apart
 * from `readAdr` because an ADR with no readable frontmatter has one too.
 */
export function readTitle(text: string, name: string): string | null {
  const fm = frontmatter(text);
  const titles = values(fm ?? [], 'title');
  if (titles.length > 0) return titles[0];
  const heading = text.split('\n').slice(fm ? fm.length + 2 : 0).find((l) => l.startsWith('# '));
  if (!heading) return null;
  const title = heading.slice(2).trim();
  const prefix = `${name}:`;
  return (title.startsWith(prefix) ? title.slice(prefix.length).trim() : title) || null;
}

// The whole frontmatter as YAML: its `traits:` ({} when absent or empty), or
// why it does not parse. `traits` is undefined when there are none to compare.
function parsedTraits(text: string): { traits?: unknown; error: string | null } {
  const fm = frontmatter(text);
  if (fm === null) return { error: null };
  try {
    const doc: unknown = parseYaml(fm);
    return { traits: isMapping(doc) ? (doc.traits ?? {}) : undefined, error: null };
  } catch (err) {
    return { error: yamlMessage(err, 1) };
  }
}

// Whether `ruled` has the keys of `track`: the same keys in every mapping
// the track declares, whatever the repository wrote under a leaf.
function sameKeys(track: unknown, ruled: unknown): boolean {
  if (!isMapping(track)) return true;
  if (!isMapping(ruled)) return false;
  const keys = Object.keys(track);
  return keys.length === Object.keys(ruled).length && keys.every((k) => Object.hasOwn(ruled, k) && sameKeys(track[k], ruled[k]));
}

/**
 * What the track's copy, `shipped`, changes in the repository's `copy`. The
 * revisions, those that ask for a new ruling and the trait keys say whether a ruling
 * must be taken again: the values and the body never count.
 */
export function compareAdr(copy: string, shipped: string): AdrComparison {
  const local = readAdr(copy);
  if (local === null) return { category: 'unreadable', status: null };
  const track = readAdr(shipped);
  const { status } = local;
  const to = track?.revision ?? null;
  // 0 is the "never compared" flag, not a number.
  if (!local.revision || to === null) return { category: 'undetermined', status, to };

  const lines = { from: local.check?.line ?? null, to: track?.check?.line ?? null };
  const check = lines.from === lines.to ? {} : { check: lines };
  const lists = { from: local.instructions, to: track?.instructions ?? null };
  const instructions = JSON.stringify(lists.from) === JSON.stringify(lists.to) ? {} : { instructions: lists };

  if (local.revision >= to) {
    // The check line and the instructions follow the track; the ruling stays
    // the repository's. A check change names the category.
    const category = 'check' in check ? 'check' : 'instructions' in instructions ? 'instructions' : 'unchanged';
    return { category, status, ...check, ...instructions };
  }
  // A revised ADR shows the instructions its new revision brings, so that
  // whoever rules again reads them; `apply` writes them only once ruled.
  const revised: AdrComparison = { category: 'revised', status, from: local.revision, to, ...instructions };
  if (status !== 'accepted') return revised;
  // What the track asks comes before the keys. An invalid entry may be meant
  // for any revision, so it carries nothing over (trivoallan/ontrack#445).
  const { revisions, invalid } = track?.ruleAgain ?? { revisions: [], invalid: [] };
  const ruledOn = local.revision;
  const ruleAgain = revisions.filter((n) => n > ruledOn);
  if (ruleAgain.length > 0) return { ...revised, ruleAgain };
  if (invalid.length > 0) return revised;
  const [ruledTraits, trackTraits] = [parsedTraits(copy), parsedTraits(shipped)];
  // Keys that cannot be read are not compared: say why, rather than ask for
  // a ruling with no reason (trivoallan/ontrack#381).
  if (ruledTraits.error !== null || trackTraits.error !== null) return { ...revised, invalidYaml: { copy: ruledTraits.error, shipped: trackTraits.error } };
  // An accepted ruling whose trait keys the revision leaves as they were is
  // carried over: `apply` moves its revision, check and instructions, and the
  // ruling stays. With no key upstream, the keys say nothing of what moved.
  const keyed = isMapping(trackTraits.traits) && Object.keys(trackTraits.traits).length > 0;
  return keyed && sameKeys(trackTraits.traits, ruledTraits.traits) ? { ...revised, category: 'carried', ...check } : revised;
}

/**
 * `text` with these frontmatter lines changed, and nothing else. A present
 * line is replaced in place, an absent one inserted: the revision after
 * `status:`, the check after the revision, the instructions after the check,
 * and each first when what it follows is absent. Null removes. A written line
 * ends like the file's. Throws when the frontmatter is unreadable.
 */
export function editAdr(text: string, { revision, check, instructions }: { revision?: number; check?: string | null; instructions?: string[] | null }): string {
  const edits: { key: string; code: string; lines: string[]; after: string[] }[] = [];
  if (revision !== undefined) edits.push({ key: 'revision', code: 'E206', lines: [`revision: ${revision}`], after: ['status'] });
  if (check !== undefined) edits.push({ key: 'check', code: 'E207', lines: check === null ? [] : [check], after: ['revision'] });
  if (instructions !== undefined) edits.push({ key: 'instructions', code: 'E209', lines: instructions ?? [], after: ['check', 'revision'] });
  const all = text.split('\n');
  const eol = all[0].endsWith('\r') ? '\r' : '';
  for (const { key, code, lines, after } of edits) {
    const fm = frontmatter(all.join('\n'));
    if (fm === null) throw new OntrackError(code, `cannot set ${key}: no recognizable frontmatter`);
    const held = entry(fm, key, key === 'instructions' ? isItem : () => false);
    const previous = after.map((k) => keyLine(fm, k)).find((found) => found !== null);
    // `all` has the opening fence before the lines of `fm`.
    const at = (held?.at ?? (previous ? previous.at + 1 : 0)) + 1;
    all.splice(at, held ? held.below.length + 1 : 0, ...lines.map((l) => l + eol));
  }
  return all.join('\n');
}
