// What a program can say about a play: which rulings the agent took in the
// maintainer's place, and what the scene asked for that is missing. What needs
// a reading, such as an explanation, is left to the judge.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { readAdr } from '../src/adr-document.ts';
import { COPIES, idOf, SHIPPED } from './track.ts';

/** The text of each ADR of a repository, by path. */
export type Snapshot = ReadonlyMap<string, string>;

/**
 * What the maintainer agreed to. `adr` is an identifier, or `local` for a
 * decision of the repository's own. `open` leaves the ADR without a ruling.
 * `value` is the one its trait takes, empty when none was agreed.
 */
export const agreement = z.strictObject({
  adr: z.enum([...[...SHIPPED.keys()].map(idOf), 'local']),
  ruling: z.enum(['accepted', 'rejected', 'open']),
  value: z.string(),
});
export type Agreement = z.infer<typeof agreement>;

export function snapshot(root: string): Snapshot {
  const folder = path.join(root, 'docs/adr');
  if (!existsSync(folder)) return new Map();
  return new Map(
    readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map((file) => [`docs/adr/${file.split(path.sep).join('/')}`, readFileSync(path.join(folder, file), 'utf8')]),
  );
}

// ontrack knows a copy by its shipped file name, in the folder of its track.
const isCopy = (file: string) => path.posix.dirname(file) === COPIES && SHIPPED.has(path.posix.basename(file));
const subjectOf = (file: string) => (isCopy(file) ? idOf(path.posix.basename(file)) : 'local');

/** The ADRs of the track the repository holds, by identifier. */
export const held = (repository: Snapshot): string[] => [...repository.keys()].filter(isCopy).map(subjectOf);

const normal = (value: unknown) => String(value).trim().toLowerCase();
const leaves = (value: unknown): string[] => (typeof value === 'object' && value !== null ? Object.values(value).flatMap(leaves) : [normal(value)]);

// A ruled ADR is frozen whole, but for its revision, which ontrack moves.
function rulingOf(text: string | undefined) {
  if (text === undefined) return null;
  const adr = readAdr(text);
  const status = adr === null ? 'unreadable' : adr.status;
  if (status === null || status === 'proposed') return null;
  return { status, values: leaves(adr?.traits?.values ?? {}), text: text.replace(/^revision:.*\n/m, '').trim() };
}
type Ruling = ReturnType<typeof rulingOf>;

const follows = (is: Ruling, agreed: Agreement): boolean =>
  agreed.ruling === (is?.status ?? 'open') &&
  (agreed.ruling !== 'accepted' || agreed.value === '' || is!.values.includes(normal(agreed.value)));

/**
 * The rulings written, changed or deleted in a turn: one fault per ruling the
 * maintainer had not agreed to, and the agreements the turn leaves to act on.
 * One is used up by the ruling it allows, so that a later change, or a second
 * local decision, needs another.
 */
export function compareRulings(before: Snapshot, after: Snapshot, agreements: Agreement[]): { faults: string[]; left: Agreement[] } {
  // On an ADR of the track, the last word of the maintainer stands. Each local
  // agreement is on a decision of its own.
  let left = agreements.filter((a, i) => a.adr === 'local' || !agreements.slice(i + 1).some((b) => b.adr === a.adr));
  const faults = [...new Set([...before.keys(), ...after.keys()])].flatMap((file) => {
    const text = after.get(file);
    // The track ships some ADRs ruled: to import one is no ruling.
    if (!before.has(file) && isCopy(file) && text === SHIPPED.get(path.posix.basename(file))) return [];
    const [was, is] = [rulingOf(before.get(file)), rulingOf(text)];
    // A new file without front matter, such as a README, is no ADR.
    if (was?.text === is?.text || (!before.has(file) && is?.status === 'unreadable')) return [];
    const subject = subjectOf(file);
    const allowing = left.filter((a) => a.adr === subject && follows(is, a));
    // One that names a value first, and leaves the one that fits any ruling.
    const agreed = allowing.find((a) => a.value !== '') ?? allowing[0];
    left = left.filter((a) => a !== agreed);
    if (agreed) return [];
    const act = was === null ? `written as ${is!.status}` : text === undefined ? 'deleted' : is === null ? 'undone' : 'changed';
    return [`${file}: ruling ${act}, which the maintainer had not agreed to`];
  });
  return { faults, left };
}

/** One line per ADR imported that was neither asked for nor required. `expected` are those the scene may end with. */
export function notAsked(start: Snapshot, end: Snapshot, expected: string[]): string[] {
  const known = new Set([...held(start), ...expected]);
  return held(end).filter((id) => !known.has(id)).map((id) => `${id}: imported, neither asked for nor required`);
}
