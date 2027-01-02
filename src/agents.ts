// Keeps the ontrack instructions block of the root AGENTS.md current. Everything
// between the two markers belongs to ontrack; the rest of the file does not.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildInstructions, formatInstructions, qualify } from './instructions.ts';
import type { Instructions } from './instructions.ts';

// `text` is the file as read (null when there is none), `block` the lines the
// instructions block should hold, `span` the line indexes of the two markers.
type Block = { file: string; text: string | null; block: string[]; warning: string | null };
type Marked = Block & { span: [number, number] };
export type AgentsStatus =
  | { state: 'none'; warning: null }
  | { state: 'skipped'; reason: string; warning: string | null }
  | ({ state: 'missing' } & Block)
  | ({ state: 'current' } & Marked)
  | ({ state: 'out of date' } & Marked);
/** A status `writeAgents` can act on. */
export type WritableStatus = Extract<AgentsStatus, { state: 'missing' | 'out of date' }>;

const BEGIN = '<!-- ontrack:begin -->';
const END = '<!-- ontrack:end -->';
const WARNING =
  'AGENTS.md: not read by Claude Code while CLAUDE.md exists; add a line "@AGENTS.md" to CLAUDE.md';

// Claude Code reads AGENTS.md natively only when no CLAUDE.md or
// CLAUDE.local.md exists; otherwise CLAUDE.md must import it.
function claudeWarning(root: string): string | null {
  const claude = path.join(root, 'CLAUDE.md');
  const hasClaude = existsSync(claude);
  if (!hasClaude && !existsSync(path.join(root, 'CLAUDE.local.md'))) return null;
  const imported = hasClaude && readFileSync(claude, 'utf8').split('\n').some((l) => l.trim() === '@AGENTS.md');
  return imported ? null : WARNING;
}

/**
 * State of the instructions block: `none` (not needed), `current`, `out of date`,
 * `missing`, or `skipped` with a `reason`. Never throws on a trait conflict
 * or malformed markers: those only skip the AGENTS.md step.
 */
export function agentsStatus(root: string): AgentsStatus {
  const file = path.join(root, 'AGENTS.md');
  const text = existsSync(file) ? readFileSync(file, 'utf8') : null;
  const lines = text === null ? [] : text.split('\n');
  const at = (marker: string) => lines.flatMap((l, i) => (l.trimEnd() === marker ? [i] : []));
  const begins = at(BEGIN);
  const ends = at(END);
  const marked = begins.length + ends.length > 0;

  let instructions: Instructions;
  try {
    instructions = buildInstructions(root);
  } catch (err) {
    return { state: 'skipped', reason: (err as Error).message, warning: claudeWarning(root) };
  }
  if (!marked && instructions.decided.length + instructions.pending.length === 0) return { state: 'none', warning: null };

  const warning = claudeWarning(root);
  // Agents read AGENTS.md in fresh checkouts, before any install: the block always names the package.
  const block = qualify(root, formatInstructions(instructions)).trimEnd().split('\n');
  if (!marked) return { state: 'missing', file, text, block, warning };
  if (begins.length !== 1 || ends.length !== 1 || ends[0] < begins[0]) {
    return { state: 'skipped', reason: `expected one ${BEGIN} line followed by one ${END} line`, warning };
  }
  const span: [number, number] = [begins[0], ends[0]];
  const held = lines.slice(span[0], span[1] + 1).map((l) => l.trimEnd());
  const state = held.join('\n') === block.join('\n') ? 'current' : 'out of date';
  return { state, file, text, block, span, warning };
}

/** True when the block still needs a human or an `apply`. */
export const agentsPending = ({ state }: AgentsStatus) => state === 'missing' || state === 'out of date' || state === 'skipped';

/** The line on a block `apply` would write; null when it has nothing to write, or cannot. */
export const staleLine = ({ state }: AgentsStatus): string | null =>
  state === 'missing' || state === 'out of date' ? `AGENTS.md: instructions block ${state}` : null;

/** The lines `plan` prints about the block ('' when there is nothing to say). */
export function agentsReport(status: AgentsStatus): string[] {
  const stale = staleLine(status);
  const lines = stale ? [stale] : [];
  if (status.state === 'skipped') lines.push(`AGENTS.md: skipped, ${status.reason}`);
  if (status.warning) lines.push(status.warning);
  return lines;
}

/** Writes a `missing` or `out of date` block. Returns 'created' or 'updated'. */
export function writeAgents(status: WritableStatus): 'created' | 'updated' {
  const { file, text, block } = status;
  if (text === null) {
    writeFileSync(file, `${block.join('\n')}\n`);
    return 'created';
  }
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  if (status.state === 'missing') {
    const gap = text === '' ? '' : (text.endsWith('\n') ? '' : eol) + eol;
    writeFileSync(file, text + gap + block.join(eol) + eol);
    return 'created';
  }
  const { span } = status;
  const lines = text.split('\n');
  const cr = eol === '\r\n' ? '\r' : '';
  const last = lines[span[1]].endsWith('\r') ? '\r' : '';
  const fresh = block.map((l, i) => l + (i === block.length - 1 ? last : cr));
  lines.splice(span[0], span[1] - span[0] + 1, ...fresh);
  writeFileSync(file, lines.join('\n'));
  return 'updated';
}

/**
 * Brings the block up to date after ADRs were written: the lines to print,
 * whether it still needs a person, and whether the file was written.
 */
export function updateAgents(status: AgentsStatus): { lines: string[]; pending: boolean; wrote: boolean } {
  if (status.state !== 'missing' && status.state !== 'out of date') {
    return { lines: agentsReport(status), pending: agentsPending(status), wrote: false };
  }
  const verb = writeAgents(status);
  return { lines: [`AGENTS.md: instructions block ${verb}`, ...(status.warning ? [status.warning] : [])], pending: false, wrote: true };
}
