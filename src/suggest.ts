// Prints the prompt that asks a coding agent to audit the repository, once,
// for the decisions it holds and never recorded, and to record those the user
// agrees to. ontrack reads nothing of the repository but its ADRs and its
// tracks: the agent reads the rest (local/ADR-0029).
import { readAdrs } from './instructions.ts';
import type { Adr } from './instructions.ts';
import { NUMBERING, newAdrs, tracksPlan } from './review.ts';
import type { NewAdr } from './review.ts';
import { repositoryVisibility } from './tracks.ts';

const titled = (file: string, title: string | null) => `\`${file}\`${title ? ` (${title})` : ''}`;

/**
 * The first step of the prompts that write a new ADR of the repository
 * (`suggest`, `decide`). With no ADR here there are no rules to read, only
 * the format the prompt gives (trivoallan/ontrack#338).
 */
export const readRules = (noRules: boolean): string =>
  noRules
    ? 'Read AGENTS.md when there is one, and the format above. Write nothing yet.'
    : 'Read the rules of this repository on recording decisions, in AGENTS.md and in the ADR they come from. Write nothing yet.';

/** How those prompts write the new ADR, once the user agrees. */
export const writeAdr = (noRules: boolean): string =>
  `write the new ADR in \`docs/adr/local/\`, ${noRules ? 'in the format above' : "in the format the repository's rules prescribe"}, with ${WRITE_FIELDS}`;

/**
 * Where the traits of a new ADR go, shared by `suggest` and `decide`. A key a
 * track the user names already uses saves a second key for one decision
 * once that track is installed (trivoallan/ontrack#332).
 */
/** What a proposed check verifies, when the repository already fails it (#356). */
export const CHECK_SCOPE =
  'A check verifies the decision from now on: when files or history the repository already holds would fail it, say so with the proposal and let the user choose to fix them, narrow the check, or record none; never pin a commit hash in it. A check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR. Write the `check:` value as valid YAML on one line: when the command holds `: ` or starts with a quote, wrap it in the quotes it does not contain, such as `check: "node -e \'…\'"`, or move it into a script.';

export const TRAIT_KEYS =
  'keys under a top-level key that no ADR in force uses; when the user names a track that decides the subject, the keys that track uses for it';

const WRITE_FIELDS =
  '`status: accepted`, `supersedes: []`, its title under `title:`, which AGENTS.md and `check` show as written, its traits under `traits:` and its check under `check:` when it has one (without one, `npx ontrack check` lists the ADR as unchecked, which is fine), its context drawn from the evidence. Write it in the language the rules in force give the documentation, or else in the language of the user\'s request. Then run `npx ontrack apply` to update AGENTS.md: an ADR with neither traits nor `instructions:` does not reach it.';

const steps = (noRules: boolean) => `1. ${readRules(noRules)}
2. Look for the decisions this repository made, in this order of weight: review comments a maintainer repeats on pull requests; reversals in the git history, where a dependency, a tool or a pattern was replaced by another; rules written by hand in AGENTS.md or CLAUDE.md that no ADR backs; design notes and change proposals, archived ones included, where a choice was argued; then configuration and dependencies, which show what is, not what was chosen. When the forge cannot be read, or holds no review comment, say so in one line and go on with the other sources.
3. Keep a candidate only when a credible alternative exists, one an agent or a newcomer could take instead. A fact with no alternative is not a decision.
4. Drop a candidate that an \`accepted\` ADR in force already covers. When the ADR that covers it is \`proposed\`, or among the ADRs to import, drop it and say that \`npx ontrack review\` rules it. An ADR that only mentions a fact in passing does not cover it.
5. Merge into one the candidates a single decision explains. Keep at most five candidates, the weightiest first. For each: a title, the decision in one sentence, the alternative it rules out, the traits that state it (${TRAIT_KEYS}), a check command when one can verify it, and its evidence, each piece cited as a file and line, a commit, or a review comment. ${CHECK_SCOPE} When none is left, say so and stop.
6. Present the candidates, with their traits and checks and the file name each new ADR would take, ${NUMBERING}. Then stop and ask the user which ones to record, with a question tool such as \`AskUserQuestion\` when you have one. Write nothing until the user agrees.
7. For each candidate the user agrees to: ${writeAdr(noRules)}
`;

/**
 * What the prompt lists: the ADRs here, in reference order, and those the
 * tracks would import. Unreadable tracks give none to import. `undeclared`
 * names the tracks that declare themselves private while the repository
 * declares no visibility, in alias order; empty when it declares one.
 */
export function suggestInputs(root: string): { held: Adr[]; fresh: NewAdr[]; undeclared: string[] } {
  const plan = tracksPlan(root);
  return {
    held: readAdrs(root).sort((a, b) => a.ref.localeCompare(b.ref)),
    fresh: newAdrs(root, plan),
    undeclared:
      repositoryVisibility(root) === null
        ? plan.filter((t) => t.visibility === 'private').map((t) => t.namespace).sort((a, b) => a.localeCompare(b))
        : [],
  };
}

/**
 * The paragraph that asks the agent to propose the repository's visibility,
 * when private tracks are imported and the repository declares none
 * (trivoallan/ontrack#296). ontrack guesses nothing (local/ADR-0031): the
 * agent finds out, and the user agrees.
 */
export function visibilityRequest(undeclared: string[]): string {
  const names = undeclared.map((n) => `\`${n}\``).join(', ');
  const [subject, whose] = undeclared.length === 1 ? [`The track ${names} declares itself`, 'its'] : [`The tracks ${names} declare themselves`, 'their'];
  return `${subject} private, and this repository's package.json declares no visibility: until it does, \`npx ontrack plan\` cannot tell whether ${whose} ADRs become public here. Find out who can read this repository, from the forge for instance, and propose to the user, apart from the candidates and even when none is left, to declare it under the \`ontrack\` key of its package.json: \`"visibility": "public"\` or \`"visibility": "private"\`, with your evidence. Write it only when the user agrees, then run \`npx ontrack plan\`.`;
}

/** What the prompts that write a new ADR say when the repository holds none, so no rule says how to write it. */
export const NO_RULES =
  'With no ADR here, no rule says how this repository records a decision: until one does, name the file `ADR-NNNN-<slug>.md`, `<slug>` being the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens; give it the frontmatter keys ontrack reads: `title`, `status`, `supersedes` (a list of ADRs), `traits` (a YAML block), `check` (one shell command on one line) and `instructions` (a list of sentences for coding agents), described at https://trivoallan.github.io/ontrack/file-formats/the-frontmatter-of-an-adr/, and a body that gives the context, the decision and the alternative it rules out, and its consequences. A track can rule the format instead: https://trivoallan.github.io/ontrack/find-a-track/';

/** The lists of ADRs here and to import, and what they mean when there is one, shared by `suggest` and `decide`. */
export function adrLists(held: Adr[], fresh: NewAdr[]): string {
  const heldList =
    held.length === 0
      ? 'The repository holds no ADR.'
      : `The repository holds these ADRs:\n\n${held.map((a) => `- ${titled(a.path, a.title)}, ${a.status ?? 'no status'}`).join('\n')}`;
  const freshList =
    fresh.length === 0
      ? 'Its tracks would import no ADR.'
      : `Its tracks would import these ADRs:\n\n${fresh.map((a) => `- ${titled(a.path, a.title)}`).join('\n')}`;
  // With no ADR at all, the line on decisions they cover would name nothing.
  const covered = held.length === 0 && fresh.length === 0 ? '' : '\n\nA decision one of them covers is already recorded, or awaits a ruling: do not record it again.';
  // With no ADR here, no rule says how to record one (trivoallan/ontrack#329).
  const format = held.length === 0 ? `\n\n${NO_RULES}` : '';
  return `${heldList}

${freshList}${covered}${format}`;
}

/** The contract prompt of `suggest` (see docs/commands.md). */
export function formatSuggest(held: Adr[], fresh: NewAdr[], undeclared: string[] = []): string {
  const request = undeclared.length === 0 ? '' : `${visibilityRequest(undeclared)}\n\n`;
  return `Audit this repository for the decisions it holds and has not recorded as architecture decision records, then record the ones the user agrees to. This is done once, when the repository adopts ontrack: a decision taken from now on is recorded by the change that takes it.

${adrLists(held, fresh)}

${request}${steps(held.length === 0)}`;
}
