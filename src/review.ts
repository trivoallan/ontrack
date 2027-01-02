// Prints the prompt that asks a coding agent to rule `proposed` ADRs: every
// one in sequence, or a single named one; to import first the ADRs the
// repository does not hold yet; to rule again the ruled ADRs whose
// track revised the convention; to re-read the decisions that supersede such
// an ADR; or, for a named `accepted` ADR, to supersede it. The prompt is fixed text plus paths, titles and references:
// everything specific to a convention is in its ADR, which the agent reads.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { qualify, readAdrs, rejectedRequiredByProposed, supersededBy, supersedingInForce } from './instructions.ts';
import type { Adr, SharedKey } from './instructions.ts';
import { addable } from './add.ts';
import { buildPlan, row, stem } from './plan.ts';
import type { InvalidYaml, Plan } from './plan.ts';
import { OntrackError } from './errors.ts';
import { matching, suggestion } from './names.ts';
import { CHECK_SCOPE, NUMBERING, TRAIT_KEYS, writeAdr } from './new-adr.ts';
import { revisionNotes } from './revision.ts';

const sorted = (root: string) => readAdrs(root).sort((a, b) => a.ref.localeCompare(b.ref));
const named = (adr: Adr) => `\`${adr.path}\`${adr.title ? ` (${adr.title})` : ''}`;

// For each trait key the ADR shares with another track's: `key` is also declared by `ref`.
const sharing = (adr: Adr, shared: SharedKey[]) =>
  shared
    .filter(({ refs }) => refs.includes(adr.ref))
    .map(({ key, refs }) => `\`${key}\` is also declared by ${refs.filter((r) => r !== adr.ref).map((r) => `\`${r}\``).join(', ')}`);

// Two ADRs in force that decide the same key fail every command with E203.
const SHARED = 'once both are accepted, two rulings decide that key and ontrack fails with E203.';

/** A `proposed` ADR, by its reference `requiredBy`, and an ADR it requires, which the repository rejected. */
export type RejectedRequirement = { requiredBy: string; rejected: Adr };

/**
 * The ADRs the repository rejected that a `proposed` one directly requires.
 * Left out: one that a decision in force supersedes, since the repository has
 * ruled on its subject again.
 */
export function rejectedRequirements(root: string, plan: Plan = tracksPlan(root)): RejectedRequirement[] {
  const adrs = sorted(root);
  const superseded = supersededBy(adrs);
  return rejectedRequiredByProposed(plan).flatMap(({ ref, requiredBy }) =>
    adrs.filter((adr) => adr.ref === ref && !superseded.has(adr)).map((rejected) => ({ requiredBy, rejected })),
  );
}

// What the ADR requires and the repository rejected, as the end of a sentence; null when nothing.
function requirementNote(adr: Adr, requirements: RejectedRequirement[]): string | null {
  const rejected = requirements.filter(({ requiredBy }) => requiredBy === adr.ref).map((r) => named(r.rejected));
  return rejected.length === 0 ? null : `requires ${listed(rejected)}, which this repository rejected`;
}

// `plan` reports the two rulings only once both are written: here the user
// still chooses. A ruling is frozen, and `review` fails on a rejected ADR, so
// ruling on it again is a new ADR that supersedes it (docs/error-messages.md, E303).
const REJECTED_CHOICE = `Before you propose a ruling on an ADR that requires a rejected one, read the rejected one too: why it was rejected, and what stands in for it. Say that the ADR requires one this repository rejected, and give that reason. Then ask the user what to do, with a question tool such as \`AskUserQuestion\` when you have one:
- accept the ADR all the same: the rejection stands, and the ADR says why it applies without what it requires. Ask the user for that reason when they have not given it;
- rule on the rejected one again: do not run \`npx ontrack review\` on it, which fails on a rejected ADR, and leave its file untouched. Run \`npx ontrack decide\` and follow its output to record the new decision, except that \`supersedes:\` names the rejected ADR, as \`<its directory under docs/adr/>/<its adr: value, or else its file name without .md>\`. Then come back to this ADR;
- reject the ADR too: the user's choice is then the evidence that it does not apply here.

Do not choose for the user, even when they already said they want the ADR: they may have forgotten the rejection. Their answer does not replace their agreement to the ruling, which you still ask for.`;

// A reason written in an ADR is evidence the agent showed or words the user
// gave, never one the agent makes up for a departure the user chose.
const DEPARTURE_REASON = 'When the user departs from the recommendation without saying why, ask for their reason before writing; if they give none, the ADR says that no reason was given. Never write a reason of your own for a departure the user chose.';

// The values a ruling gives `status:`, and where its reasons go: with the
// decision they explain, since a track's schema may refuse a heading it does not know.
const STATUS_CHOICE = '`accepted` when the convention applies here, with the recommended values or others, or `rejected` when it does not';
const REASONS_PLACE = 'at the end of its Decision section, without a new heading';
const REASONS = `${REASONS_PLACE}, the reason for a rejection or for every departure from the recommendation`;

// AGENTS.md holds nothing of a rejected ADR, so what stands in for its
// convention reaches an agent only through an ADR in force. The new one is
// written as `decide` would write it, after the same agreement as the ruling.
const STAND_IN = `When you propose \`rejected\`, or the user chooses it, AGENTS.md will hold nothing of that ADR, so what stands in for the convention needs an ADR in force to reach a coding agent:
- When nothing stands in for it, because the subject does not arise in this repository, say so and propose no local decision.
- When an \`accepted\` ADR in force already decides what stands in, name that ADR in the proposed ruling and propose no second one. When a \`proposed\` ADR would decide it, name that one and leave it to its own ruling.
- Otherwise, present with the ruling a local decision to record, a new ADR of this repository: a title, the decision in one sentence, the traits that state it (${TRAIT_KEYS}), a check command when one can verify it, the evidence, and the file name the new ADR would take, ${NUMBERING}. ${CHECK_SCOPE}
- Ask about the rejection and the local decision separately: the user can agree to the rejection and decline the local decision. The rejected ADR then says what stands in, and you write no other ADR.
- Once the user agrees to both, write the ruling first, then the local decision: ${writeAdr(false)}
- Whenever an ADR decides what stands in, already there or new, the rejected ADR refers to it by its reference.
`;

// A ruling can be ahead of the repository, and its check then fails from the
// first run. The user agrees knowing it, and the tracking item names the check.
const CHECK_AHEAD = 'When the ADR would be `accepted` with a `check:` command and this repository does not follow the ruling yet, also say whether that check is expected to fail once the ruling is written, and why.';

// When a repository has no practice to read: the ruling steps and the order of
// the sequence prompt give one definition.
const NO_PRACTICE = 'because its files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote';

const STEPS = `1. Read its file in full. Do not edit any other ADR.
2. Start from what this repository does today on this convention: its files, configuration, CI and history. Where it does nothing, say so: an absence is evidence too. Describe the repository as it is, not as the other \`proposed\` ADRs would make it. Then compare with the recommendation the ADR makes, and name every difference. When this repository has no practice of its own to read, ${NO_PRACTICE}, say so in one line: there, an absence is not evidence, since nobody has decided yet, and the recommendation is the value to propose.
3. When a recommendation is conditional ("if this repository…"), check the condition and cite the file or command output that settles it. In a repository with no practice to read, there is nothing to check it against but the rulings already taken: cite the one that settles it, or else ask the user about the condition instead, as a question of what they intend.
4. For every key under \`traits:\` that the ADR leaves to the repository, propose a value with its evidence, and mark it \`observed\` when the repository does it today, \`absent\` when it does not and the ruling would make it do so, or \`recommended\` when the repository has no practice to read and the value is the one the ADR recommends. In a repository with a practice to read, a value it does not follow stays \`absent\`, even when the ADR recommends it. Where the ADR recommends no value, ask the user for it: nothing can be marked \`recommended\`.
5. Propose \`rejected\` only on evidence that the convention does not apply here, and say what stands in for it, or that nothing does, as described after these steps. In a repository with no practice to read, propose it only when the user says the convention will not apply.
6. Present the proposed ruling: the status, ${STATUS_CHOICE}; one line per trait key with its value, marked observed, absent or recommended, and its evidence, and every departure from the recommendation with its reason. ${CHECK_AHEAD} Then stop and ask for the user's agreement, with a question tool such as \`AskUserQuestion\` when you have one. Write nothing until the user agrees. ${DEPARTURE_REASON}
7. Once the user agrees: fill the \`traits:\` keys, or remove the block when rejected; set the status; write in the ADR, ${REASONS} and, when values are marked \`recommended\`, that they come from the track's recommendation, with no practice to observe; then run \`npx ontrack apply\` to update AGENTS.md. Editing the ADR's file is how a ruling is recorded: \`npx ontrack apply\` keeps its status, its traits and its text, and \`npx ontrack plan\` does not report them as a change. When the ADR comes from a track, leave its \`check:\` and \`instructions:\` lines alone: \`npx ontrack apply\` writes the track's back.

${STAND_IN}`;

// Rulings ahead of the repository become tracking items, proposed once the
// review ends (every ADR ruled, or the user stops), since the tracker may be
// one of the ADRs ruled.
const TRACKING = `Once the review ends, whether every ADR is ruled or the user stops, list the rulings this repository does not follow yet: a value its code, configuration or tooling does not match, or a tool the ruling names that is not set up. A ruling is identified by its ADR's reference without the slug, in brackets, and its trait key, as in \`[trivoallan/ADR-0015] secrets.guard\`. The tracker is the one named by the decided \`tracking\` trait in AGENTS.md. Before proposing, list the items in that tracker that carry the label \`ontrack\`, open and closed: propose nothing for a ruling whose identifier starts the title of one of those items, and say in one line which closed items name a ruling this repository still does not follow. When you cannot list the tracker's items, propose every ruling and say that duplicates were not checked. For each ruling left, propose a tracking item: its title starts with the ruling's identifier, as in \`[trivoallan/ADR-0015] secrets.guard: install gitleaks\`, and it names the ADR it serves. When that ADR's \`check:\` command fails until this repository follows the ruling, the item names that command too, so that whoever meets the failure finds the item. Create in the tracker (\`tracking.tool\`, in \`tracking.project\`) only the items the user agrees to, asked with a question tool such as \`AskUserQuestion\` when you have one, each with the label \`ontrack\`, creating the label first when the tracker requires it. When no \`tracking\` trait is decided, or \`tracking.tool\` is \`none\`, give the list in your reply and create nothing.
`;

// In a repository with no practice to read, nearly every ruling is ahead of it,
// and one item for each would flood the tracker. Only the sequence has an order
// that names foundations, so this stays outside TRACKING, which all forms share.
const FOUNDATIONS_FIRST = `When you found no practice of its own to read in this repository, take the tracking step below in two rounds, since nearly every ruling is ahead of the repository there:
- List the rulings and look for existing items once, for both rounds, as that step says. When it has you create nothing, give the whole list in your reply and leave out the rounds. When you cannot list the existing items, keep the two rounds.
- First propose the items of the foundations only: the ruled ADRs that other ADRs of this repository depend on and that depend on none of them, whether ruled in the order by dependency, adopted from the list of recommendations or ruled in an earlier review. When no foundation has an item to propose, say so and go on to the next round.
- Then say how many other rulings are left without an item and, when there are any, ask the user whether to propose items for those too, with a question tool such as \`AskUserQuestion\` when you have one. Propose those items only if the user asks for them.
- End with a list, in your reply, of every ruling left without an item, by its identifier, including those whose item the user declined, so that none is lost.

In any other repository, take the tracking step as it stands.
`;

// How a superseded ADR is marked, and the sections of the new one, are the
// repository's rules (its track's ADR on recording decisions), not ontrack's:
// the prompt names neither.
const supersedeSteps = (adr: Adr) => `1. Read its file in full. Read the rules of this repository on recording decisions, in AGENTS.md and in the ADR they come from.
2. Establish what changes in the decision; ask the user when they have not said. Cite the file or command output that supports the change: what moved in this repository since the decision was taken, or what the decision never matched. If you find nothing, say so in one line.
3. List every key under its \`traits:\`. For each one, propose the value it keeps or the value it takes, with the evidence for every change. Leave no key out: a key the new ADR omits is no longer decided.
4. When it has a \`check:\` command, propose to keep it, change it or drop it, and say why.
5. Present the proposal: the new ADR's file name, ${NUMBERING}; its title; one line per trait key with its value; the check; and the reason for the change. ${CHECK_AHEAD} Then stop and ask for the user's agreement, with a question tool such as \`AskUserQuestion\` when you have one. Write nothing until the user agrees.
6. Once the user agrees: write the new ADR in \`docs/adr/local/\`, in the format the repository's rules prescribe, with \`status: accepted\`, \`supersedes: [${adr.ns}/${adr.id}]\` and the traits; refer to the superseded ADR for context instead of restating it. Mark the superseded ADR only as the repository's rules spell out; when they do not say what to write in it, leave its file untouched. Then run \`npx ontrack apply\` to update AGENTS.md.
`;

// The ruling is carried over where the convention did not move, and taken as
// for a new convention where it did. The track's copy replaces the local one,
// so the new text and its `revision:` come with it.
const RULE_AGAIN = `1. Read both files in full: the repository's copy, which holds the ruling, and the track's copy, which holds the convention as it stands now. Edit neither the track's copy nor any other ADR.
2. List what moved in the convention between the two: every key under \`traits:\` added, removed or renamed, every set of allowed values that changed, and every recommendation that changed. Leave out what only the ruling changed. If nothing that moved touches the ruling, say so in one line.
3. For every trait key that did not move, keep the value this repository ruled, and the reason written for it where it departs from the recommendation.
4. For every trait key that moved, start from the recommendation the track's copy makes. Look in this repository for evidence that it does not apply here, check every condition it states ("if this repository…"), and propose a value drawn from the repository, with its evidence.
5. Keep the status, unless what moved settles whether the convention applies here. Propose \`rejected\` only on evidence that it does not, and say what stands in for it, or that nothing does, as described after these steps.
6. Present the proposed ruling: the status, ${STATUS_CHOICE}; one line per trait key with its value, marked kept or changed, the evidence for every change, and every departure from the recommendation with its reason. ${CHECK_AHEAD} Then stop and ask for the user's agreement, with a question tool such as \`AskUserQuestion\` when you have one. Write nothing until the user agrees. ${DEPARTURE_REASON}
7. Once the user agrees: replace the repository's copy with the track's copy, which carries the new \`revision:\`; write the ruling in it: the agreed status, the \`traits:\` keys filled, or the block removed when rejected, and, ${REASONS}; then run \`npx ontrack apply\` to update AGENTS.md.

${STAND_IN}`;

/**
 * What `plan` reports for the tracks; empty when they cannot be read (no
 * `package.json`, a dependency not installed). A prompt for the ADRs already
 * here does not need them: the command says why only when it has nothing
 * else to print.
 */
export function tracksPlan(root: string): Plan {
  try {
    return buildPlan(root);
  } catch {
    return [];
  }
}

/** An ADR its track ships and the repository holds no copy of: where `apply` writes it, and its title. */
export type NewAdr = { path: string; title: string | null };

/** The ADRs `plan` reports as `new`, in reference order. */
export function newAdrs(root: string, plan: Plan = tracksPlan(root)): NewAdr[] {
  return plan
    .flatMap((track) =>
      track.adrs
        .filter((planned) => planned.category === 'new')
        .map((planned) => ({ ref: `${track.namespace}/${planned.name.replace(/\.md$/, '')}`, title: planned.title })),
    )
    .sort((a, b) => a.ref.localeCompare(b.ref))
    .map(({ ref, title }) => ({ path: `docs/adr/${ref}.md`, title }));
}

/** The contract prompt to import the new ADRs, then review them (see docs/commands.md). */
export function formatImport(adrs: NewAdr[]): string {
  return `Import the architecture decision records this repository does not hold yet, then review them.

1. Run \`npx ontrack apply\`. It imports these ADRs as their track ships them, and writes nothing to an ADR this repository has ruled:
${adrs.map(({ path: file, title }) => `   - \`${file}\`${title ? ` (${title})` : ''}`).join('\n')}
   If \`apply\` fails, stop and report its error.
2. Run \`npx ontrack review\` and follow the prompt it prints. It exits with \`2\` when it prints a prompt: that is not an error.
`;
}

/**
 * A ruled ADR whose track ships a later revision of the convention. `notes`
 * holds what the track's copy says changed at each revision after `from`;
 * `by`, the decisions in force that supersede the ADR: they are re-read, and
 * the ADR is not ruled again. `invalidYaml`, the copies whose trait keys `plan` could not compare.
 * `ruleAgain`, the revisions that ask for a new ruling, and
 * `invalidRuleAgain`, the entries of `rule_again:` that are no revision.
 */
export type Revised = { adr: Adr; track: string; from: number; to: number; notes: ReturnType<typeof revisionNotes>; by: Adr[]; invalidYaml?: InvalidYaml[]; ruleAgain?: number[]; invalidRuleAgain?: string[] };

/**
 * The ruled ADRs whose track has revised the convention, in reference order:
 * those `plan` reports as `category`, `revised` by default, or `carried` for
 * those whose ruling `apply` carries over. A `proposed` one is left to the
 * review prompt.
 */
export function revisedAdrs(root: string, plan: Plan = tracksPlan(root), category: 'revised' | 'carried' = 'revised'): Revised[] {
  const adrs = sorted(root);
  return plan
    .flatMap((track) =>
      track.adrs.flatMap((planned): Revised[] => {
        if (planned.category !== category) return [];
        const paths = [`docs/adr/${track.namespace}/${planned.name}`, `docs/adr/${planned.name}`];
        const adr = adrs.find((a) => paths.includes(a.path) && a.status !== 'proposed');
        if (!adr) return [];
        const file = path.join(track.adrDir, planned.name);
        const copy = path.relative(root, file).split(path.sep).join('/');
        const [from, to] = [planned.from as number, planned.to as number];
        const notes = revisionNotes(readFileSync(file, 'utf8'), from, to);
        return [{
          adr, track: copy, from, to, notes, by: supersedingInForce(adrs, adr),
          ...(planned.invalidYaml ? { invalidYaml: planned.invalidYaml } : {}),
          ...(planned.ruleAgain ? { ruleAgain: planned.ruleAgain } : {}),
          ...(planned.invalidRuleAgain && adr.status === 'accepted' ? { invalidRuleAgain: planned.invalidRuleAgain } : {}),
        }];
      }),
    )
    .sort((a, b) => a.adr.ref.localeCompare(b.adr.ref));
}

/** Whether a decision in force supersedes the revised ADR, and is to be re-read in its place. */
export const isSuperseded = ({ by }: Revised) => by.length > 0;

/** A decision in force, `ref`, and the revised ADR it supersedes, `supersedes`. */
export type Reread = { ref: string; supersedes: string };

/**
 * The decisions to re-read since the track revised the ADR they supersede, in
 * the order of those ADRs. Empty when the ADRs cannot be read: `plan` reports
 * that through AGENTS.md.
 */
export function rereads(root: string, plan: Plan): Reread[] {
  try {
    return revisedAdrs(root, plan).flatMap(({ adr, by }) => by.map(({ ref }) => ({ ref, supersedes: adr.ref })));
  } catch {
    return [];
  }
}

/**
 * What `apply` adds when it carries rulings over, the copies at `carried`: the
 * command that rules each of them again, on the decision in force when one
 * supersedes the ADR, since `review` refuses a superseded one. Worded as an
 * option, as NO_TRACK_NEXT is: nothing asks for a new ruling.
 * Called before the run, whose `moves` and `renames` say what each ADR is
 * then called: the supersessions are those of the tree it leaves, and the
 * command names an ADR as the repository holds it once `apply` returns. All
 * paths are from the repository root.
 */
export function carriedNext(
  root: string,
  { carried, moves, renames, dryRun }: { carried: string[]; moves: Map<string, string>; renames: Map<string, string>; dryRun: boolean },
): string {
  if (carried.length === 0) return '';
  const now = new Map<Adr, Adr>();
  const after = sorted(root).map((adr) => {
    const file = moves.get(adr.path) ?? adr.path;
    const supersedes = adr.supersedes.map((name) => {
      const [ns, ...rest] = name.split('/');
      return [rest.length > 0 ? (renames.get(ns) ?? ns) : ns, ...rest].join('/');
    });
    const moved = file === adr.path ? adr : { ...adr, ns: path.posix.basename(path.posix.dirname(file)), ref: stem(file.replace('docs/adr/', '')) };
    const left = { ...moved, path: file, supersedes };
    now.set(left, dryRun ? adr : left);
    return left;
  });
  const refs = after
    .filter((adr) => carried.includes(adr.path))
    .flatMap((adr) => {
      const by = supersedingInForce(after, adr);
      return by.length > 0 ? by : [adr];
    })
    .map((adr) => (now.get(adr) ?? adr).ref);
  const n = carried.length;
  return (
    `optional: ${n} ruling${n > 1 ? 's' : ''} carried over, to rule again only if what changed calls for it\n` +
    [...new Set(refs)].map((ref) => `  npx ontrack review ${ref}\n`).join('')
  );
}

/** The lines of `plan` on the decisions to re-read (see docs/commands/plan.mdx); none when there is none. */
export function formatRereads(found: Reread[]): string[] {
  if (found.length === 0) return [];
  const n = found.length;
  return [
    `reread: ${n} decision${n === 1 ? '' : 's'} superseding a revised ADR, to re-read against the revision`,
    ...found.map(({ ref, supersedes }) => row('reread', `${ref} supersedes ${supersedes}`)),
  ];
}

/** The `proposed` ADRs, in reference order. */
export function pendingAdrs(root: string): Adr[] {
  return sorted(root).filter((a) => a.status === 'proposed');
}

// What to do about a name no ADR of the repository has: import it, when a track
// ships it, or else what `suggestion` says.
function unheld(root: string, adrs: Adr[], name: string): string {
  const found = addable(root, tracksPlan(root), name);
  if (found.length === 0) return suggestion(root, adrs, name);
  const refs = found.map((a) => a.ref).join(', ');
  const sameTrack = found.every((a) => a.ns === found[0].ns);
  const command = `npx ontrack add ${sameTrack ? found[0].ns : '<track>'} ${found.length === 1 ? stem(found[0].planned.name) : '<adr>'}`;
  return qualify(root, `${sameTrack ? 'the track ships' : 'tracks ship'} ${refs}: run \`${command}\` to import ${found.length === 1 ? 'it' : 'one'}`);
}

// The one ADR `name` designates. Throws when it matches none, or several.
function findAdr(root: string, adrs: Adr[], name: string): Adr {
  const matches = matching(adrs, name);
  if (matches.length === 0) {
    throw new OntrackError('E301', `no ADR named "${name}" under docs/adr/; ${unheld(root, adrs, name)}`);
  }
  if (matches.length > 1) {
    throw new OntrackError('E302', `"${name}" names several ADRs: ${matches.map((a) => a.ref).join(', ')}; name one by its reference`);
  }
  return matches[0];
}

/**
 * The ADR `name` designates: a reference, a file name without .md, or an
 * identifier. Throws when the name matches no ADR, several, or one that is
 * neither `proposed` nor `accepted` and in force.
 */
export function selectAdr(root: string, name: string): Adr {
  const adrs = sorted(root);
  const adr = findAdr(root, adrs, name);
  if (adr.status === 'proposed') return adr;
  if (adr.status !== 'accepted') {
    throw new OntrackError('E303', `${adr.ref} is ${adr.status ?? 'without a status'}, neither proposed nor accepted: nothing to review`);
  }
  const by = supersededBy(adrs).get(adr);
  if (by) throw new OntrackError('E304', `${adr.ref} is already superseded by ${by.ref}: name that one`);
  return adr;
}

/** The contract prompt for one ADR (see docs/commands.md). */
export function formatReview(adr: Adr, shared: SharedKey[] = [], requirements: RejectedRequirement[] = []): string {
  const keys = sharing(adr, shared);
  const note = keys.length === 0 ? '' : `\nIt shares trait keys with ADRs of another track: ${keys.join('; ')}. Read them too: ${SHARED} Propose a ruling in which only one of them decides each key.\n`;
  const requires = requirementNote(adr, requirements);
  const conflict = requires === null ? '' : `\nIt ${requires}. ${REJECTED_CHOICE}\n`;
  return `Review one architecture decision record of this repository: ${named(adr)}.

It is \`proposed\`: a convention this repository has not ruled on yet. Its Decision section gives the values its track recommends. Propose a ruling; the user decides. Where the ADR itself says how to rule, it prevails over this prompt.
${note}${conflict}
${STEPS}
${TRACKING}`;
}

// Why a revised ADR was not carried over when its trait keys could not be
// read: fixing the repository's copy may make the ruling again needless.
const invalidYamlNote = (invalid: InvalidYaml[] = []) =>
  invalid.length === 0
    ? ''
    : `ontrack could not compare its trait keys with the track's, since ${invalid.map(({ path: file, error }) => `\`${file}\` is not valid YAML (${error})`).join(' and ')}. Before ruling again, fix the repository's copy when it is at fault, often a \`check:\` value to quote, and run \`npx ontrack review\` again: the ruling may then carry over. A track's copy at fault is the track's to fix.\n\n`;

// Why an ADR is ruled again when its trait keys may not have moved. The steps
// keep a value whose key did not move, which is what such a revision asks to check.
const listed = (items: string[]) => new Intl.ListFormat('en').format(items);
function ruleAgainNote({ ruleAgain = [], invalidRuleAgain = [] }: Revised): string | null {
  if (ruleAgain.length > 0) {
    return `The track asks for a new ruling at revision${ruleAgain.length > 1 ? 's' : ''} ${listed(ruleAgain.map(String))}, whether or not a trait key moved: in step 3, keep a value only once you have checked it, and the reason written for it, against what changed.`;
  }
  if (invalidRuleAgain.length > 0) {
    return `The track's copy lists ${listed(invalidRuleAgain.map((entry) => `"${entry}"`))} under \`rule_again:\`, which ${invalidRuleAgain.length > 1 ? 'are' : 'is'} none of its revisions after the first, and ontrack carries no ruling over until ${invalidRuleAgain.length > 1 ? 'they are' : 'it is'} corrected: tell the user, so that the track's author hears of it.`;
  }
  return null;
}

// What the track's copy says changed, one list item per revision.
const noteLines = (notes: Revised['notes']) =>
  notes.map(({ revision, note }) => `- Revision ${revision}: ${note ?? "the track's copy does not say; read it in full."}`);

/** The contract prompt to rule one revised ADR again (see docs/commands.md). */
export function formatRevision(revised: Revised): string {
  const { adr, track, from, to, notes, invalidYaml } = revised;
  const asked = ruleAgainNote(revised);
  return `Rule again one architecture decision record of this repository: ${named(adr)}.

Its track has revised the convention: this repository ruled on revision ${from}, and \`${track}\` asks revision ${to}. The ruling stands until it is taken again. Propose the new ruling; the user decides. Where the track's copy itself says how to rule, it prevails over this prompt.

${invalidYamlNote(invalidYaml)}${asked === null ? '' : `${asked}\n\n`}What changed in the convention, as the track's copy lists it:

${noteLines(notes).join('\n')}

${RULE_AGAIN}
${TRACKING}`;
}

// The copy takes the revision alone: it is no longer in force, so there is no
// ruling to write in it, and `apply` then brings its check and instructions.
const REREAD = `1. Read in full the decision, the superseded copy and the track's copy. Write nothing yet. When several decisions supersede the copy, take steps 3 to 5 for each of them.
2. List what the revision changed in the convention, from the notes above and the two copies: every key under \`traits:\` added, removed or renamed, every set of allowed values that changed, and every recommendation that changed.
3. Compare each change with the decision: say whether the decision already covers it, contradicts it or does not address it, and whether it removes a reason the decision gives for departing from the convention. Cite the text, file or command output that shows it. If no change concerns the decision, say so in one line.
4. Present the changes, what each means for the decision, and your recommendation: keep the decision as it is, or supersede it, with the reason. Then stop and ask the user which, with a question tool such as \`AskUserQuestion\` when you have one. Write nothing until the user answers.
5. When the user keeps the decision, leave its file untouched. When the user changes it, run \`npx ontrack review <reference>\` with the decision's reference, and follow the prompt it prints: it writes a new decision that supersedes this one.
6. Once the user has answered, and the new decision is written when there is one: in the superseded copy, set \`revision:\` to the revision the track asks, and change nothing else. Then run \`npx ontrack apply\`, which brings the track's check and instructions into that copy and updates AGENTS.md. If the user does not answer, leave the copy untouched: the revision stays pending.
`;

/** The contract prompt to re-read the decisions that supersede a revised ADR (see docs/commands/review.md). */
export function formatReread(revised: Revised[]): string {
  const lines = revised.flatMap(({ adr, track, from, to, notes, by }) => [
    `- ${named(adr)}, superseded by ${by.map((b) => `${named(b)}, reference \`${b.ref}\``).join(', and by ')}: the copy holds revision ${from}, and \`${track}\` is at revision ${to}`,
    ...noteLines(notes).map((l) => `  ${l}`),
  ]);
  return `Re-read the decisions of this repository that supersede a convention its track has revised, one at a time, in this order:

${lines.join('\n')}

Each line names the superseded copy, the decision in force that supersedes it, the track's copy, and what changed in the convention, as the track's copy lists it. The superseded copy is no longer in force: do not rule it again. The revision may still concern the decision that replaced it. Say whether it does; the user keeps the decision or changes it.

For each line, in turn:

${REREAD}
Then take the next line in the list. Do not start one before the user has answered on the previous one.
`;
}

// The revised ADRs `apply` carries over, which the user may still choose to rule again.
const carriedNote = (carried: Revised[]) =>
  carried.length === 0
    ? ''
    : `\nThese ADRs were revised too, but their revision changes no trait key: \`npx ontrack apply\` carries their ruling over. Do not rule them again unless the user asks, with \`npx ontrack review <adr>\`:

${carried.map(({ adr, from, to }) => `- ${named(adr)}, revision ${from} → ${to}`).join('\n')}
`;

/** The lines `review` writes to stderr on the carried-over ADRs when it has nothing else to print. */
export function formatCarried(carried: Revised[]): string {
  if (carried.length === 0) return '';
  const n = carried.length;
  return `carried over: ${n} revised ADR${n === 1 ? '' : 's'} whose revision changes no trait key; \`npx ontrack apply\` keeps the ruling, \`npx ontrack review <adr>\` rules one again\n${carried
    .map(({ adr, from, to }) => `  ${adr.ref} (revision ${from} → ${to})\n`)
    .join('')}`;
}

// The revised ADRs whose trait keys could not be read, under the list.
const invalidYamlList = (revised: Revised[]) => {
  const invalid = revised.flatMap((r) => r.invalidYaml ?? []);
  return invalid.length === 0
    ? ''
    : `\nontrack could not compare trait keys for some of them, since these copies are not valid YAML:

${invalid.map(({ path: file, error }) => `- \`${file}\`: ${error}`).join('\n')}

Before ruling again, fix those of the repository when they are at fault, often a \`check:\` value to quote, and run \`npx ontrack review\` again: their ruling may then carry over. A track's copy at fault is the track's to fix.
`;
};

/** The contract prompt for every revised ADR, ruled again one at a time (see docs/commands.md). */
export function formatRevisions(revised: Revised[], carried: Revised[] = []): string {
  return `Rule again the architecture decision records of this repository whose track has revised the convention, one at a time, in this order:

${revised
  .flatMap((r) => {
    const asked = ruleAgainNote(r);
    return [`- ${named(r.adr)}, ruled on revision ${r.from}: \`${r.track}\` asks revision ${r.to}`, ...(asked === null ? [] : [`  ${asked}`])];
  })
  .join('\n')}
${invalidYamlList(revised)}
Each holds a ruling of this repository; the file named after it is its track's copy. The ruling stands until it is taken again. Propose the new ruling; the user decides. Where a track's copy itself says how to rule, it prevails over this prompt.

For each ADR, in turn:

${RULE_AGAIN}
Then take the next ADR in the list. Do not start an ADR before the previous one is ruled.
${carriedNote(carried)}
${TRACKING}`;
}

/**
 * The revised ADR `name` designates, if it is one, carried over or not: a
 * carried-over ruling can still be taken again. Throws like `selectAdr` on a
 * name that matches none, or several.
 */
export function selectRevised(root: string, name: string): Revised | undefined {
  const { ref } = findAdr(root, sorted(root), name);
  const plan = tracksPlan(root);
  return [...revisedAdrs(root, plan), ...revisedAdrs(root, plan, 'carried')].find((r) => r.adr.ref === ref);
}

/** The contract prompt to supersede one `accepted` ADR (see docs/commands.md). */
export function formatSupersession(adr: Adr): string {
  return `Supersede one architecture decision record of this repository: ${named(adr)}.

It is \`accepted\`: a decision this repository has taken, whose text is frozen. Changing the decision takes a new ADR that supersedes it. Propose that ADR; the user decides. Where the rules of this repository on recording decisions say how to supersede an ADR, they prevail over this prompt.

${supersedeSteps(adr)}
${TRACKING}`;
}

/** The contract prompt for every pending ADR, ruled one at a time (see docs/commands.md). */
// The order is the agent's reading of the repository, agreed by the user:
// the CLI lists in reference order and judges nothing, so the prompt holds both
// orders, by dependency and by evidence, and the agent picks one. Only the
// first has recommendations to adopt from a list. That list, the orders, skip,
// stop and summary stay outside STEPS, which both forms share.
export function formatSequence(adrs: Adr[], shared: SharedKey[] = [], requirements: RejectedRequirement[] = []): string {
  const lines = adrs.map((adr) => [`- ${named(adr)}`, ...sharing(adr, shared), requirementNote(adr, requirements)].filter((part) => part !== null).join('; '));
  const conflict = adrs.some((adr) => requirementNote(adr, requirements) !== null)
    ? `\n${REJECTED_CHOICE} Adopt no such ADR from a list of recommendations.\n`
    : '';
  const note = adrs.some((adr) => sharing(adr, shared).length > 0)
    ? `\nAn ADR whose line names a trait key shares it with an ADR of another track: ${SHARED} Keep them next to each other in the order, and rule them so that only one of them decides each key. Adopt none of them from a list of recommendations.\n`
    : '';
  return `Review the architecture decision records of this repository that are still \`proposed\`, one at a time, in the order agreed with the user:

${lines.join('\n')}
${note}${conflict}
Each is a convention this repository has not ruled on yet. Its Decision section gives the values its track recommends. Propose a ruling; the user decides. Where an ADR itself says how to rule, it prevails over this prompt.

None of them has to be ruled now: the repository works with them open, and \`npx ontrack check\` runs only the decided ADRs. The user rules as many as they choose.

When this repository has no practice of its own to read, ${NO_PRACTICE}, say so in one line. There, nothing can be cited yet, and the recommendations rest on each other. When the list holds a single ADR, go straight to its ruling. Otherwise, do not survey them: read every ADR in the list, have the user adopt the recommendations that need no discussion, then rule the rest one at a time. An ADR depends on another when its recommendation, or a condition it states, rests on a value the other decides. Read the dependencies in the ADRs themselves, not in what you know of such conventions.

Adopt first, from one list, the recommendations that need no discussion:
- Put an ADR in the list of recommendations only when the ADR recommends exactly one value for every key under \`traits:\`, with no condition ("if this repository…"). A key the ADR recommends to leave empty has a recommended value: empty.
- Leave out an ADR with a key that has no recommended value, or several to choose from, and an ADR that asks for no value. Leave out an ADR that names, anywhere in its text, a kind of repository it does not apply to or for which another value is better; a general note that any ADR can be rejected does not count. When in doubt, leave it out.
- Leave out an ADR that depends on one still to rule outside the list of recommendations. When it depends on an ADR already ruled, put it in only if that ruling supports the recommendation, and cite the ruling.
- Present the list of recommendations: one row per value, with the ADR, the key and the value. Below it, name the ADRs whose \`check:\` command is expected to fail once they are written, and why. When no ADR qualifies, say so and go on to the order.
- Then stop and ask the user to agree to the list of recommendations, with a question tool such as \`AskUserQuestion\` when you have one. The user can take any ADR out of it, to discuss it or to change a value: it is then ruled one at a time, like the rest. Take out with it every ADR of the list of recommendations that depends on it: when there is one, present the list of recommendations again and ask again. Write nothing until the user agrees to the list of recommendations.
- Once the user agrees, write every ADR left in the list of recommendations: fill its \`traits:\` keys with the values listed, set its status to \`accepted\`, and write in it, ${REASONS_PLACE}, that its values were adopted from the track's recommendation, with no practice to observe. Then run \`npx ontrack apply\` once to update AGENTS.md.

Then rule the rest one at a time:
- When more than one ADR is left to rule, order them by dependency, writing nothing. Put every ADR after those it depends on, the foundations first, and leave out the dependencies on an ADR already ruled. A foundation is an ADR that others left to rule depend on and that depends on none of them. When ADRs depend on each other, say so and put first the one that more of the others depend on. After the foundations, where no dependency decides, keep the order in which this prompt lists them.
- Present the order as a numbered list: for each foundation, and for an ADR put first among those that depend on each other, why it comes first, naming the ADRs whose recommendation it settles; for each other ADR, those it depends on, or that it depends on none.
- Then ask the user to agree to that order or give another, with a question tool such as \`AskUserQuestion\` when you have one.
- Then rule these ADRs in the agreed order, as described after the survey.

In any other repository, adopt nothing from a list: rule every ADR one at a time, after surveying them as follows.

First, when the list holds more than one ADR, survey them, writing nothing. The survey decides which conventions the user meets first: those this repository already answers, which the user can check against what they know, come before those that need a discussion.

Read every ADR in the list and look at this repository's files, configuration, CI and history. For each ADR, take every value it asks for (every key under \`traits:\`) and look for a citation: a file, a configuration entry or a command output in this repository. Give a count only when it comes from a command you ran, and name the command. Label each citation with exactly one of these two labels, word for word:
- \`shows the value\`: the citation states the value itself. For instance, \`"license": "MIT"\` in \`package.json\` shows \`license.spdx: MIT\`. A value read from the file tree also shows the value: the main language, counted from the source files listed by \`git ls-files\`.
- \`next to it\`: the citation shows something from which you would infer the value. For instance, a \`renovate.json\` that extends a preset and has no \`automerge\` key does not show the automerge setting, which the preset holds; a contributing guide that says releases are published by hand does not show the build provenance, which the registry holds. A citation drawn from history alone, such as scopes read from past commits, is \`next to it\`.

An absence counts as a citation only when the thing, if it existed, would have to leave a file or a configuration in this repository, and none is there: no workflow that runs an audit tool shows \`forge.audit: none\`, and no OpenSpec directory shows \`changes.framework: none\`. An absence does not count for a thing that could exist without leaving a trace in this repository, such as a dependency-update app, the provenance a registry records, a convention like the language of the documentation, or which agents contributors use: an ADR that rests on such an absence goes to the second group.

Put an ADR in the first group only when every one of its values has a citation labelled \`shows the value\`. Put every other ADR in the second group, including one where a single value is held outside this repository or is inferred.

Do not put an ADR in the first group on a \`next to it\` citation, however likely the value seems. Do not leave a value you could not show without saying where it lives: a forge setting, a file outside this repository, a choice people make, or "unknown".

Present the survey in this form, the first group first:
- a heading per group with its number of ADRs, equal to the ADRs listed under it;
- for the first group, one row per value: ADR, key, value, citation;
- for the second group, one row per value you could not show, and no row for the values you could: ADR, key, where the value lives or "unknown", and any citation you have, with its label.

Then ask the user to agree to that order or give another, with a question tool such as \`AskUserQuestion\` when you have one.

Then, for each ADR, in the agreed order:

${STEPS}
When you present a ruling, the user can also skip the ADR: leave its file untouched and take the next one. The user can stop the review at any time: then write nothing more for the open ADR.

Then take the next ADR in the list. Do not start an ADR before the previous one is ruled or skipped.

When the list is done or the user stops, give a summary: the ADRs ruled in this review, the ADRs still \`proposed\`, with the group each belongs to if you surveyed them, and a sentence saying the repository works with them open.

${FOUNDATIONS_FIRST}
${TRACKING}`;
}
