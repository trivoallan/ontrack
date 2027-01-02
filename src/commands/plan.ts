import type { Argv } from 'yargs';
import { agentsPending, agentsReport, agentsStatus } from '../agents.ts';
import { ownAdrs, qualify, rejectedRequired, sharedTraitKeys, unknownStatuses, unresolvedSupersedes } from '../instructions.ts';
import { availableNote, buildPlan, confirmNext, exposed, formatOwn, formatPlan, formatRejectedRequired, formatShared, formatUnknownStatus, formatSettled, formatUnresolved, hasPendingChanges, noTrack, noTrackNext, PLAN_EXIT_NOTE } from '../plan.ts';
import { formatRereads, rereads } from '../review.ts';
import { addOffer } from '../import-note.ts';
import { repositoryKeyWarnings, repositoryVisibility } from '../tracks.ts';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { PlanDocument } from '../documents.ts';
import { adrJson, planJson, printJson } from '../json.ts';

export const command = 'plan';
export const describe = 'Show what importing the tracks would change in the repository';

export const builder = (y: Argv) =>
  y.option('all', { type: 'boolean', default: false, describe: 'List every ADR, the unchanged and available ones too, with its status' });

export function handler({ io, all, json }: { io: Io; all: boolean; json: boolean }): number {
  const root = io.cwd();
  const plan = buildPlan(root);
  const unresolved = unresolvedSupersedes(root);
  const unknownStatus = unknownStatuses(root);
  const own = ownAdrs(root);
  const shared = sharedTraitKeys(plan);
  const reread = rereads(root, plan);
  const refused = rejectedRequired(root, plan);
  const agents = agentsStatus(root);
  const repository = repositoryVisibility(root);
  const pending =
    hasPendingChanges(plan) || exposed(plan, repository) || unresolved.length > 0 || unknownStatus.length > 0 || agentsPending(agents);
  if (json) {
    const document: PlanDocument = { $schema: schemaOf('plan'), tracks: planJson(plan), own: own.map(adrJson), unresolved, unknownStatus, shared, reread, rejectedRequired: refused, agents: agentsReport(agents), visibility: repository, pending };
    printJson(io.stdout, document);
    return pending ? 2 : 0;
  }
  const lines = [
    ...(all ? formatOwn(own) : []),
    ...formatUnresolved(unresolved),
    ...formatUnknownStatus(unknownStatus),
    ...formatShared(shared),
    ...formatRereads(reread),
    ...formatRejectedRequired(refused),
    ...agentsReport(agents),
  ];
  const body = formatPlan(plan, { all, visibility: { repository }, onAvailable: qualify(root, availableNote(plan)) }) + lines.map((l) => `${l}\n`).join('');
  io.stdout.write(body === 'no track found\n' ? body + formatSettled(own.length, agents.state === 'current') : body);
  // On stderr, so that stdout keeps its documented format (as apply's `next:`).
  io.stderr.write(repositoryKeyWarnings(root));
  if (noTrack(plan)) io.stderr.write(qualify(root, noTrackNext(root)));
  io.stderr.write(qualify(root, addOffer(plan) + confirmNext(plan)));
  if (pending) io.stderr.write(PLAN_EXIT_NOTE);
  return pending ? 2 : 0;
}
