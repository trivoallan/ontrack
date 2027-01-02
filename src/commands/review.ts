import {
  formatCarried,
  formatImport,
  formatReread,
  formatReview,
  formatRevision,
  formatRevisions,
  formatSequence,
  formatSupersession,
  isSuperseded,
  newAdrs,
  pendingAdrs,
  rejectedRequirements,
  revisedAdrs,
  selectAdr,
  selectRevised,
  tracksPlan,
} from '../review.ts';
import { importReminder } from '../import-note.ts';
import { publicReminder } from '../new-adr.ts';
import { buildPlan } from '../plan.ts';
import { repositoryVisibility } from '../tracks.ts';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { ReviewDocument } from '../documents.ts';
import { adrJson, printJson } from '../json.ts';
import type { Revised } from '../review.ts';
import { qualify, sharedTraitKeys, withExitNote } from '../instructions.ts';
import type { Argv } from 'yargs';

export const command = 'review [adr]';
export const describe = 'Print the prompt a coding agent follows to rule the ADRs that await a ruling, or the one you name';

export const builder = (y: Argv) =>
  y.positional('adr', { type: 'string', describe: 'A reference, file name or identifier: a proposed ADR to rule, a revised one to rule again, or to re-read the decision that supersedes it, or an accepted one to supersede (default: the new ADRs to import, or else every proposed ADR, in sequence, or else every revised one)' });

/** What `review` found to print: the kind of prompt, the ADRs it names, and the prompt. */
type Found = { kind: Exclude<ReviewDocument['kind'], 'none'>; adrs: ReviewDocument['adrs']; prompt: string };

const revisedJson = ({ adr, from, to }: Revised) => ({ ...adrJson(adr), revision: { from, to } });

const reread = (revised: Revised[]): Found => ({
  kind: 'reread',
  adrs: revised.map((r) => ({ ...revisedJson(r), supersededBy: r.by.map(adrJson) })),
  prompt: formatReread(revised),
});

function find(root: string, adr: string | undefined): Found | null {
  if (adr !== undefined) {
    const revised = selectRevised(root, adr);
    if (revised && isSuperseded(revised)) return reread([revised]);
    if (revised) return { kind: 'revision', adrs: [revisedJson(revised)], prompt: formatRevision(revised) };
    const selected = selectAdr(root, adr);
    if (selected.status === 'accepted') return { kind: 'supersession', adrs: [adrJson(selected)], prompt: formatSupersession(selected) };
    const plan = tracksPlan(root);
    return { kind: 'review', adrs: [adrJson(selected)], prompt: formatReview(selected, sharedTraitKeys(plan), rejectedRequirements(root, plan)) };
  }
  // Imported first: a new ADR has no copy to rule yet, and `apply` may move
  // the copies the other prompts name.
  const plan = tracksPlan(root);
  const fresh = newAdrs(root, plan);
  if (fresh.length > 0) return { kind: 'import', adrs: fresh, prompt: formatImport(fresh) };
  const pending = pendingAdrs(root);
  if (pending.length > 0) return { kind: 'sequence', adrs: pending.map(adrJson), prompt: formatSequence(pending, sharedTraitKeys(plan), rejectedRequirements(root, plan)) };
  const all = revisedAdrs(root, plan);
  const revised = all.filter((r) => !isSuperseded(r));
  const carried = revisedAdrs(root, plan, 'carried');
  if (revised.length > 0) return { kind: 'revisions', adrs: revised.map(revisedJson), prompt: formatRevisions(revised, carried) };
  // Last, as they wait for nothing: the decision stays in force meanwhile.
  if (all.length > 0) return reread(all);
  // "Nothing to review" holds only when the tracks were read: when they
  // cannot be, say why, as `plan` does, instead of reporting all ruled.
  buildPlan(root);
  return null;
}

// `import` runs `apply`, and `reread` sets a revision: neither writes a reason in an ADR.
// `import` is there to import what the others only warn about.
const reminder = (root: string, { kind }: Found) =>
  (kind === 'import' ? '' : importReminder(tracksPlan(root))) +
  (kind === 'import' || kind === 'reread' ? '' : publicReminder(repositoryVisibility(root)));

export function handler({ io, adr, json }: { io: Io; adr?: string; json: boolean }): number {
  const root = io.cwd();
  const found = find(root, adr);
  const prompt = found && qualify(root, withExitNote(found.prompt + reminder(root, found)));
  if (json) {
    // `none`, not a sentence on standard error: the document says it.
    const document: ReviewDocument = { $schema: schemaOf('review'), kind: found?.kind ?? 'none', adrs: found?.adrs ?? [], prompt };
    printJson(io.stdout, document);
  } else if (prompt) {
    io.stdout.write(prompt);
  } else {
    io.stderr.write('ontrack: no ADR is proposed or revised, nothing to review\n' + qualify(root, formatCarried(revisedAdrs(root, tracksPlan(root), 'carried'))));
  }
  return found ? 2 : 0;
}
