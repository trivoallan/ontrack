// Reads the `revision:` of an inherited ADR from files ontrack did not write.
// No YAML parser: two fences and a column-zero key are all we need. The
// values the scanner finds are parsed with the `adrFrontmatter` model.

import type { z } from 'zod';
import { parse } from 'yaml';
import { adrFrontmatter } from './schemas.ts';
import { OntrackError } from './errors.ts';

export type Comparison = 'up-to-date' | 'stale' | 'undetermined' | 'unreadable';

const FENCE = /^---\s*$/;
const PAIR = /^([A-Za-z_][\w-]*):\s*(.*?)\s*$/;

type Fields = z.infer<typeof adrFrontmatter>;

// A line that may sit inside a frontmatter. Anything else (a prose line, a
// code fence) is body, and stops the search for the closing fence: that is
// what keeps a truncated frontmatter from swallowing a body example.
function mayBelongToFrontmatter(line: string): boolean {
  return (
    line.trim() === '' ||
    line.startsWith('#') ||
    /^[A-Za-z_][\w-]*\s*:/.test(line) ||
    /^-( |$)/.test(line) ||
    /^\s/.test(line)
  );
}

// Lines between the fences, or null when the frontmatter is unreadable.
export function frontmatter(text: string): string[] | null {
  const lines = text.split('\n');
  if (!FENCE.test(lines[0])) return null;
  for (let i = 1; i < lines.length; i += 1) {
    if (FENCE.test(lines[i])) return lines.slice(1, i);
    if (!mayBelongToFrontmatter(lines[i])) return null;
  }
  return null;
}

// The value of each top-level `key:` line, in order; null where the model
// refuses it. A refused value is "no value", never an error.
function values<K extends keyof Fields>(lines: string[], key: K): (Fields[K] | null)[] {
  const found: (Fields[K] | null)[] = [];
  for (const line of lines) {
    const pair = PAIR.exec(line);
    if (pair?.[1] !== key) continue;
    const parsed = adrFrontmatter.shape[key].safeParse(pair[2]);
    found.push(parsed.success ? (parsed.data as Fields[K]) : null);
  }
  return found;
}

function revisionOf(lines: string[]): number | null {
  return values(lines, 'revision').find((value) => value !== null) ?? null;
}

/**
 * The ADR's title: frontmatter `title:`, else the first `# ` heading without
 * a leading `<name>:` repeating the file name. null when there is none.
 */
export function readTitle(text: string, name: string): string | null {
  const lines = text.split('\n');
  const fm = frontmatter(text);
  const titles = values(fm ?? [], 'title');
  if (titles.length) return titles[0];
  const heading = lines.slice(fm ? fm.length + 2 : 0).find((line) => line.startsWith('# '));
  if (!heading) return null;
  const title = heading.slice(2).trim();
  const prefix = `${name}:`;
  return (title.startsWith(prefix) ? title.slice(prefix.length).trim() : title) || null;
}

/**
 * `text` with its frontmatter `revision:` set to `revision`: the column-zero
 * line is replaced, or inserted after `status:` (first line otherwise).
 * Nothing else changes. Throws when the frontmatter is unreadable.
 */
export function setRevision(text: string, revision: number): string {
  const fm = frontmatter(text);
  if (fm === null) throw new OntrackError('E206', 'cannot set revision: no recognizable frontmatter');
  const lines = text.split('\n');
  const eol = lines[0].endsWith('\r') ? '\r' : '';
  const line = `revision: ${revision}${eol}`;
  const at = (re: RegExp) => fm.findIndex((l) => re.test(l)) + 1; // index in `lines`, 0 if absent
  const existing = at(/^revision:/);
  if (existing) lines[existing] = line;
  else lines.splice((at(/^status:/) || 0) + 1, 0, line);
  return lines.join('\n');
}

/** The first column-zero `check:` line of the frontmatter, right-trimmed; null when there is none. */
export function readCheckLine(text: string): string | null {
  const line = (frontmatter(text) ?? []).find((l) => l.startsWith('check:'));
  return line === undefined ? null : line.trimEnd();
}

/**
 * `text` with its frontmatter `check:` line set to `line`: replaced, inserted
 * after `revision:`, or removed when `line` is null. Nothing else changes.
 * Throws when the frontmatter is unreadable.
 */
export function setCheckLine(text: string, line: string | null): string {
  const fm = frontmatter(text);
  if (fm === null) throw new OntrackError('E207', 'cannot set check: no recognizable frontmatter');
  const lines = text.split('\n');
  const eol = lines[0].endsWith('\r') ? '\r' : '';
  const at = (re: RegExp) => fm.findIndex((l) => re.test(l)) + 1; // index in `lines`, 0 if absent
  const existing = at(/^check:/);
  if (line === null) lines.splice(existing, 1);
  else if (existing) lines[existing] = line + eol;
  else lines.splice(at(/^revision:/) + 1, 0, line + eol);
  return lines.join('\n');
}

const ITEM = /^\s*-( |$)/;
const INSTRUCTIONS = /^instructions:/;

// Index in `fm` of the `instructions:` line, and how many lines its block
// holds: the key line, then its `- ` items and the blank lines among them.
function instructionsRun(fm: string[]): { start: number; length: number } | null {
  const start = fm.findIndex((l) => INSTRUCTIONS.test(l));
  if (start < 0) return null;
  let end = start + 1;
  for (let i = start + 1; i < fm.length && (ITEM.test(fm[i]) || fm[i].trim() === ''); i += 1) {
    if (fm[i].trim() !== '') end = i + 1;
  }
  return { start, length: end - start };
}

/**
 * The frontmatter's `instructions:` line and its `- ` item lines, each
 * right-trimmed; null when there is no such line. Compared as written.
 */
export function readInstructionLines(text: string): string[] | null {
  const fm = frontmatter(text) ?? [];
  const run = instructionsRun(fm);
  return run === null ? null : fm.slice(run.start, run.start + run.length).map((l) => l.trimEnd());
}

const unquote = (v: string) => v.replace(/^(["'])(.*)\1$/, '$2');

/** The instructions those lines hold, in order: each item's text, unquoted, empty ones skipped. */
export const instructionTexts = (lines: string[] | null): string[] =>
  (lines ?? [])
    .slice(1)
    .filter((l) => l.trim() !== '')
    .map((l) => unquote(l.replace(ITEM, '').trim()))
    .filter(Boolean);

/**
 * The ADR's instructions. `instructions: []` and an absent key give none.
 * Throws E208, naming `file`, when the key line holds any other value.
 */
export function readInstructions(text: string, file: string): string[] {
  const lines = readInstructionLines(text);
  if (lines === null) return [];
  const inline = lines[0].slice('instructions:'.length).trim();
  if (inline === '[]') return [];
  if (inline !== '') throw new OntrackError('E208', `${file}: write instructions: as a list of "- " lines, not "${inline}"`);
  return instructionTexts(lines);
}

/**
 * `text` with its frontmatter instructions set to `lines`: the block
 * replaced, inserted after `check:` (else after `revision:`), or removed when
 * `lines` is null. Each written line ends like the file's. Nothing else
 * changes. Throws when the frontmatter is unreadable.
 */
export function setInstructionLines(text: string, lines: string[] | null): string {
  const fm = frontmatter(text);
  if (fm === null) throw new OntrackError('E209', 'cannot set instructions: no recognizable frontmatter');
  const all = text.split('\n');
  const eol = all[0].endsWith('\r') ? '\r' : '';
  const written = (lines ?? []).map((l) => l + eol);
  const run = instructionsRun(fm);
  if (run !== null) {
    all.splice(run.start + 1, run.length, ...written); // +1: `fm` starts after the opening fence
    return all.join('\n');
  }
  const after = (re: RegExp) => fm.findIndex((l) => re.test(l)) + 1; // index in `all`, 0 if absent
  all.splice((after(/^check:/) || after(/^revision:/)) + 1, 0, ...written);
  return all.join('\n');
}

/** The ADR's status: its first frontmatter `status:` value, or null when unreadable, absent or empty. */
export function readStatus(text: string): string | null {
  return values(frontmatter(text) ?? [], 'status')[0] ?? null;
}

/** The ADR's revision, or null when unreadable, absent or not an integer. */
export function readRevision(text: string): number | null {
  const lines = frontmatter(text);
  return lines === null ? null : revisionOf(lines);
}

/**
 * Classifies an imported ADR against its upstream copy.
 * Only `revision:` is compared; status, fields and ruling never count.
 */
export function compareRevision(importedText: string, upstreamText: string): Comparison {
  const lines = frontmatter(importedText);
  if (lines === null) return 'unreadable';
  const imported = revisionOf(lines);
  const upstream = readRevision(upstreamText);
  // 0 is the "never compared" flag, not a number.
  if (!imported || upstream === null) return 'undetermined';
  return imported < upstream ? 'stale' : 'up-to-date';
}

type Mapping = Record<string, unknown>;
const isMapping = (v: unknown): v is Mapping => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Why the frontmatter is not valid YAML: the parser's message, with the
 * line and column in the file. null when it parses, or when there is no
 * readable frontmatter (`plan` reports that as `unreadable`).
 */
export function yamlError(text: string): string | null {
  const fm = frontmatter(text);
  if (fm === null) return null;
  try {
    parse(fm.join('\n'));
    return null;
  } catch (err) {
    const { message, linePos } = err as Error & { linePos?: { line: number; col: number }[] };
    const head = message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '');
    // The parser counts from the line after the opening fence.
    return linePos ? `${head} (line ${linePos[0].line + 1}, column ${linePos[0].col})` : head;
  }
}

// The `traits:` value of the frontmatter, parsed as YAML: {} when absent or
// empty; undefined when the frontmatter is unreadable or not a YAML mapping.
function traitsOf(text: string): unknown {
  const fm = frontmatter(text);
  if (fm === null) return undefined;
  let doc: unknown;
  try {
    doc = parse(fm.join('\n'));
  } catch {
    return undefined;
  }
  return isMapping(doc) ? (doc.traits ?? {}) : undefined;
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
 * Whether the ruled copy holds the trait keys of the track's copy: no key
 * added, removed or renamed, at any depth. Values never count: the track's
 * are empty, the repository's are its ruling. False when the track's copy
 * declares no trait key, since the keys then say nothing of what moved, and
 * when either frontmatter cannot be read as YAML.
 */
export function sameTraitKeys(ruledText: string, trackText: string): boolean {
  const [ruled, track] = [traitsOf(ruledText), traitsOf(trackText)];
  return ruled !== undefined && isMapping(track) && Object.keys(track).length > 0 && sameKeys(track, ruled);
}

const REVISION_ITEM = /^[-*] Revision (\d+):\s*(.*?)\s*$/;

/**
 * What a track's copy says changed at each revision after `from`, up to `to`:
 * its `- Revision N: …` items, at column zero, each joined with the indented
 * lines that continue it. A revision the copy does not list is null. The first
 * item for a revision wins.
 */
export function revisionNotes(text: string, from: number, to: number): { revision: number; note: string | null }[] {
  const notes = new Map<number, string>();
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = REVISION_ITEM.exec(lines[i]);
    if (!m) continue;
    const parts = [m[2]];
    while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) parts.push(lines[(i += 1)].trim());
    const n = Number(m[1]);
    if (!notes.has(n)) notes.set(n, parts.join(' '));
  }
  const out = [];
  for (let n = from + 1; n <= to; n += 1) out.push({ revision: n, note: notes.get(n) ?? null });
  return out;
}
