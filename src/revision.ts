// Reads the list of revisions a track keeps in the body of an ADR, which says
// what each one changed. The frontmatter is src/adr-document.ts's.
const REVISION_ITEM = /^[-*] Revision (\d+):\s*(.*?)\s*$/;

/** What a track says changed at `revision`; null when its copy does not list it. */
export type RevisionNote = { revision: number; note: string | null };

/**
 * What a track's copy says changed at each revision after `from`, up to `to`:
 * its `- Revision N: …` items, at column zero, each joined with the indented
 * lines that continue it. A revision the copy does not list is null. The first
 * item for a revision wins.
 */
export function revisionNotes(text: string, from: number, to: number): RevisionNote[] {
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
