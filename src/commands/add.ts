import type { Argv } from 'yargs';
import { addNext, formatHeld, selectShipped, selectTrack } from '../add.ts';
import { agentsStatus, updateAgents } from '../agents.ts';
import { formatApply, importAction, runActions } from '../apply.ts';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { AddDocument } from '../documents.ts';
import { qualify } from '../instructions.ts';
import { adrJson, printJson } from '../json.ts';
import { APPLY_EXIT_NOTE, buildPlan, visibilityNote } from '../plan.ts';
import { repositoryVisibility } from '../tracks.ts';

export const command = 'add <alias> <adr>';
export const describe = 'Import one ADR of a track and update AGENTS.md';

export const builder = (y: Argv) =>
  y
    .positional('alias', { type: 'string', describe: 'The namespace of the track: its alias, or its package name without the scope' })
    .positional('adr', { type: 'string', describe: 'An ADR the track ships: a reference, file name or identifier' });

export function handler({ io, alias, adr: name, json }: { io: Io; alias: string; adr: string; json: boolean }): number {
  const root = io.cwd();
  const track = selectTrack(root, buildPlan(root), alias);
  const adr = selectShipped(root, track, name);
  const document = (rest: Pick<AddDocument, 'result' | 'agents' | 'pending'>): AddDocument => ({ $schema: schemaOf('add'), adr: adrJson(adr), ...rest });

  if (adr.held) {
    if (json) printJson(io.stdout, document({ result: 'held', agents: [], pending: false }));
    else io.stdout.write(formatHeld(adr));
    return 0;
  }

  // As in apply: before the copy, on stderr, under --json too.
  const note = visibilityNote(track, repositoryVisibility(root));
  if (note) io.stderr.write(`warning: ${alias}: ${note}\n`);
  const action = importAction(root, track, adr.planned);
  runActions(root, [action]);
  const agents = updateAgents(agentsStatus(root));

  if (json) {
    printJson(io.stdout, document({ result: 'imported', agents: agents.lines, pending: agents.pending }));
  } else {
    // What `plan` still reports on other ADRs is not this command's subject.
    io.stdout.write(formatApply({ actions: [action], links: [], agents: agents.lines, remaining: [] }));
    io.stderr.write(qualify(root, addNext(adr)));
    if (agents.pending) io.stderr.write(APPLY_EXIT_NOTE);
  }
  return agents.pending ? 2 : 0;
}
