// What the prompts that write a new ADR of the repository say the same way:
// where it goes, its traits, its check and its frontmatter. `suggest` and
// `decide` use all of it, `review` for what stands in for a rejected
// convention and, for the number, when it supersedes an ADR. `review` and
// `decide` also share the reminder for a public repository.
import type { Visibility } from './schemas.ts';

/** Where a new ADR of the repository goes and the number it takes, shared by the prompts that write one. */
export const NUMBERING = `in \`docs/adr/local/\` and numbered after the highest number ever used in that directory, by a file there or one the git history shows deleted, and after the repository's own ADRs still placed directly in \`docs/adr/\`, from 0001 when there is none`;

/** What a proposed check verifies, when the repository already fails it (#356). */
export const CHECK_SCOPE =
  'A check verifies the decision from now on: when files or history the repository already holds would fail it, say so with the proposal and let the user choose to fix them, narrow the check, or record none; never pin a commit hash in it. A check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR. Write the `check:` value as valid YAML on one line: when the command holds `: ` or starts with a quote, wrap it in the quotes it does not contain, such as `check: "node -e \'…\'"`, or move it into a script.';

/**
 * Where the traits of a new ADR go, shared by `suggest` and `decide`. A key a
 * track the user names already uses saves a second key for one decision
 * once that track is installed (trivoallan/ontrack#332).
 */
export const TRAIT_KEYS =
  'keys under a top-level key that no ADR in force uses; when the user names a track that decides the subject, the keys that track uses for it';

const WRITE_FIELDS =
  '`status: accepted`, `supersedes: []`, its title under `title:`, which AGENTS.md and `check` show as written, its traits under `traits:` and its check under `check:` when it has one (without one, `npx ontrack check` lists the ADR as unchecked, which is fine), its context drawn from the evidence. Write it in the language the rules in force give the documentation, or else in the language of the user\'s request. Then run `npx ontrack apply` to update AGENTS.md: an ADR with neither traits nor `instructions:` does not reach it.';

/** How those prompts write the new ADR, once the user agrees. */
export const writeAdr = (noRules: boolean): string =>
  `write the new ADR in \`docs/adr/local/\`, ${noRules ? 'in the format above' : "in the format the repository's rules prescribe"}, with ${WRITE_FIELDS}`;

const PUBLIC_REMINDER = `This repository declares itself public in its package.json: anyone can read what you write in an ADR. Each time this prompt has you write in an ADR, first look at the text that you or the user add to it. Look for any sentence that names:
- a person;
- an internal system;
- an open legal question;
- an unfixed security gap.

Show the user each of those sentences with the proposal they are to agree to, or before you write when the sentence comes later. Ask whether to keep it, reword it or drop it, with a question tool such as \`AskUserQuestion\` when you have one. Write a reworded sentence only once the user agrees to it. A reworded reason stays true: it may say less, not something else. Never drop a reason silently: when the user drops one, the ADR says that a reason was given and is not published.`;

/**
 * What `review` and `decide` add to a prompt that leads to writing in an ADR,
 * when the repository declares itself public (trivoallan/ontrack#298); empty
 * otherwise, an undeclared visibility included (local/ADR-0031).
 */
export const publicReminder = (repository: Visibility | null): string => (repository === 'public' ? `\n${PUBLIC_REMINDER}\n` : '');
