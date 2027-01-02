import { agentsPending, agentsReport, agentsStatus, updateAgents } from '../agents.ts';
import { formatApply, planActions, planAfter, runActions } from '../apply.ts';
import type { Action } from '../apply.ts';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { ApplyDocument } from '../documents.ts';
import { actionJson, planJson, printJson } from '../json.ts';
import path from 'node:path';
import type { Argv } from 'yargs';
import { findLinks } from '../links.ts';
import { APPLY_EXIT_NOTE, availableNote, buildPlan, confirmNext, formatPlan, hasPendingChanges, markdownFiles, noTrack, noTrackNext, visibilityNote } from '../plan.ts';
import { repositoryKeyWarnings, repositoryVisibility } from '../tracks.ts';
import type { Plan } from '../plan.ts';
import { qualify, supersedesNaming } from '../instructions.ts';
import { carriedNext, isSuperseded, pendingAdrs, revisedAdrs } from '../review.ts';

export const command = 'apply';
export const describe = 'Import new ADRs (of a track imported on demand, only the selected ones), move flat-layout files and update AGENTS.md, as plan reports';

export const builder = (y: Argv) =>
  y
    .option('prune', { type: 'boolean', default: false, describe: 'Delete ADRs the track no longer ships' })
    .option('confirm', { type: 'string', array: true, requiresArg: true, default: [], describe: 'Declare an undetermined ruling still holds (a name, or "all")' })
    .option('dry-run', { type: 'boolean', default: false, describe: 'Print what apply would do, write nothing' });

const CHANGES_BLOCK: Action['kind'][] = ['renamed', 'imported', 'moved', 'pruned'];

// The AGENTS.md lines of this run, and whether the block is still pending.
// The block is computed on the resulting tree, which a dry run does not have:
// there, any import, move or prune announces an update.
function agentsStep(
  root: string,
  actions: Action[],
  dryRun: boolean,
): { lines: string[]; pending: boolean; wrote?: boolean } {
  const status = agentsStatus(root);
  if (!dryRun) return updateAgents(status);
  const writable = status.state === 'missing' || status.state === 'out of date';
  const touched = actions.some((a) => CHANGES_BLOCK.includes(a.kind));
  if (status.state === 'skipped' || (!writable && !touched)) {
    return { lines: agentsReport(status), pending: agentsPending(status) };
  }
  const verb = status.state === 'missing' || status.state === 'none' ? 'create' : 'update';
  return { lines: [`AGENTS.md: instructions block to ${verb}`, ...(status.warning ? [status.warning] : [])], pending: true, wrote: true };
}

// The next step, on stderr so that stdout keeps its documented format: imported
// ADRs are `proposed`, which the plan no longer reports, and a revised one is
// ruled again with the same command. Both forms are given, since the reader
// is at a shell or is a coding agent. Proposed ADRs do not make `plan` or
// `check` fail, so the hint says the repository works with them open.
// The ADRs left to rule once this run is done: the proposed ones first.
// The ones a decision supersedes are not ruled again: that decision is re-read.
const toRule = (root: string, plan: Plan) => {
  const revised = revisedAdrs(root, plan);
  const reread = revised.filter(isSuperseded).length;
  return { proposed: pendingAdrs(root).length, revised: revised.length - reread, reread };
};

function nextStep(io: Io, root: string, plan: Plan): void {
  if (noTrack(plan)) io.stderr.write(qualify(root, noTrackNext(root)));
  io.stderr.write(qualify(root, confirmNext(plan)));
  const { proposed, revised, reread } = toRule(root, plan);
  const n = proposed || revised || reread;
  if (n === 0) return;
  const s = n > 1 ? 's' : '';
  io.stderr.write(qualify(
    root,
    (proposed
      ? `next: ${n} proposed ADR${s}, ruled when you choose: the repository works as it is\n` +
        '  check runs only the decided ADRs. Start with a few:\n'
      : revised
        ? `next: ${n} revised ADR${s} to rule again\n`
        : `next: ${n} revised ADR${s} superseded by a decision, to re-read against the revision\n`) +
      '  from a shell:  claude "$(npx ontrack review)"\n' +
      '  as a prompt:   Run `npx ontrack review` and follow its output.\n',
  ));
}

export function handler({
  io,
  prune,
  confirm,
  dryRun,
  json,
}: {
  io: Io;
  json: boolean;
  prune: boolean;
  confirm: string[];
  dryRun: boolean;
}): number {
  const root = io.cwd();
  const plan = buildPlan(root);
  // apply is what copies a track's ADRs: warn before anything else, on
  // stderr, so that stdout and the exit code stay what they are.
  const repository = repositoryVisibility(root);
  for (const track of plan) {
    const note = visibilityNote(track, repository);
    if (note) io.stderr.write(`warning: ${track.namespace}: ${note}
`);
  }
  const actions = planActions(root, plan, { prune, confirm });
  // After the refusals: under --json, a failure is one document on stderr.
  io.stderr.write(repositoryKeyWarnings(root));
  // A renamed folder moves each of its files.
  const moves = actions.flatMap((a) =>
    a.kind === 'moved'
      ? [{ from: a.from, to: a.to }]
      : a.kind === 'renamed'
        ? markdownFiles(a.from).map((file) => ({ from: path.join(a.from, file), to: path.join(a.to, file) }))
        : [],
  );
  const links = moves.length > 0 ? findLinks(root, moves) : [];
  const supersedes = plan.flatMap((track) => (track.rename ? supersedesNaming(root, track.rename, track.namespace) : []));
  // Read on the tree before the run, where a superseded copy and the decision
  // that names it still agree on its namespace.
  const rel = (file: string) => path.relative(root, file).split(path.sep).join('/');
  const again = carriedNext(root, {
    carried: actions.flatMap((a) => (a.kind === 'carried' ? [rel(a.to)] : [])),
    moves: new Map(moves.map(({ from, to }) => [rel(from), rel(to)])),
    renames: new Map(plan.flatMap((track) => (track.rename ? [[track.rename, track.namespace]] : []))),
    dryRun,
  });
  if (!dryRun) runActions(root, actions);
  const agents = agentsStep(root, actions, dryRun);

  if (json) {
    // One shape, whether or not anything was applied: no action, and the plan
    // as what remains.
    const left = actions.length === 0 ? plan : dryRun ? planAfter(plan, actions) : buildPlan(root);
    const pending = hasPendingChanges(left) || agents.pending;
    const document: ApplyDocument = {
      $schema: schemaOf('apply'),
      dryRun,
      actions: actions.map((a) => actionJson(root, a)),
      links,
      supersedes,
      agents: agents.lines,
      remaining: planJson(left),
      next: toRule(root, left),
      pending,
    };
    printJson(io.stdout, document);
    return pending ? 2 : 0;
  }
  if (actions.length === 0 && !agents.wrote) {
    io.stdout.write(formatPlan(plan, { onAvailable: qualify(root, availableNote(plan)) }) + agents.lines.map((l) => `${l}\n`).join(''));
    nextStep(io, root, plan);
    return exit(io, hasPendingChanges(plan) || agents.pending);
  }
  const remaining = actions.length === 0 ? plan : dryRun ? planAfter(plan, actions) : buildPlan(root);
  io.stdout.write(formatApply({ actions, links, supersedes, agents: agents.lines, remaining, dryRun }));
  io.stderr.write(qualify(root, again));
  nextStep(io, root, remaining);
  return exit(io, hasPendingChanges(remaining) || agents.pending);
}

/** The exit code of the text form, after the line that explains a `2`. */
function exit(io: Io, pending: boolean): number {
  if (pending) io.stderr.write(APPLY_EXIT_NOTE);
  return pending ? 2 : 0;
}
