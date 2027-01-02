import type { Argv } from 'yargs';
import { addNext, formatHeld, requiredWith, selectShipped, selectTrack } from '../add.ts';
import { agentsStatus, updateAgents } from '../agents.ts';
import { formatApply, importAction, runActions } from '../apply.ts';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { AddDocument } from '../documents.ts';
import { importNote } from '../import-note.ts';
import { qualify } from '../instructions.ts';
import { adrJson, printJson } from '../json.ts';
import { APPLY_EXIT_NOTE, buildPlan, visibilityNote } from '../plan.ts';
import { repositoryKeyWarnings, repositoryVisibility } from '../tracks.ts';

export const command = 'add <alias> <adr>';
export const describe = 'Import one ADR of a track, with those it requires, and update AGENTS.md';

export const builder = (y: Argv) =>
  y
    .positional('alias', { type: 'string', describe: 'The namespace of the track: its alias, or its package name without the scope' })
    .positional('adr', { type: 'string', describe: 'An ADR the track ships: a reference, file name or identifier' });

export function handler({ io, alias, adr: name, json }: { io: Io; alias: string; adr: string; json: boolean }): number {
  const root = io.cwd();
  const plan = buildPlan(root);
  const track = selectTrack(root, plan, alias);
  const adr = selectShipped(root, track, name);
  // After the last refusal: under --json, a failure is one document on stderr.
  io.stderr.write(repositoryKeyWarnings(root));
  const document = (rest: Pick<AddDocument, 'result' | 'required' | 'agents' | 'pending'>): AddDocument => ({ $schema: schemaOf('add'), adr: adrJson(adr), ...rest });

  if (adr.held) {
    // Nothing is written here, the block included: `apply` updates it.
    const { state } = agentsStatus(root);
    const stale = state === 'missing' || state === 'out of date';
    if (json) {
      printJson(io.stdout, document({ result: 'held', required: [], agents: stale ? [`AGENTS.md: instructions block ${state}`] : [], pending: false }));
    } else {
      io.stdout.write(formatHeld(adr));
      if (stale) io.stderr.write(qualify(root, importNote(plan, alias) + `next: the instructions block of AGENTS.md is ${state}, \`npx ontrack apply\` updates it\n`));
    }
    return 0;
  }

  // As in apply: before the copy, on stderr, under --json too.
  const note = visibilityNote(track, repositoryVisibility(root));
  if (note) io.stderr.write(`warning: ${alias}: ${note}\n`);
  const { required, unknown } = requiredWith(root, track, adr);
  for (const line of unknown) io.stderr.write(`warning: ${alias}: ${line}\n`);
  // The person named this one: what else requires it is not why it comes.
  const planned = [{ ...adr.planned, requiredBy: undefined }, ...required.map((r) => r.planned)];
  const actions = planned.map((p) => importAction(root, track, p));
  // The named ADR last: if a copy fails, it is not held yet, and the same command can run again.
  runActions(root, [...actions].reverse());
  const agents = updateAgents(agentsStatus(root));

  if (json) {
    printJson(io.stdout, document({ result: 'imported', required: required.map((r) => ({ ...adrJson(r), requiredBy: r.requiredBy })), agents: agents.lines, pending: agents.pending }));
  } else {
    // What `plan` still reports on other ADRs is not this command's subject.
    io.stdout.write(formatApply({ actions, links: [], agents: agents.lines, remaining: [] }));
    // On the tree after the import: what it brought no longer counts.
    io.stderr.write(qualify(root, importNote(buildPlan(root), alias) + addNext(adr)));
    if (agents.pending) io.stderr.write(APPLY_EXIT_NOTE);
  }
  return agents.pending ? 2 : 0;
}
