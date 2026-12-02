## 1. Reading instructions

- [x] 1.1 In `src/revision.ts`, add `readInstructionLines(text)`: the column-zero `instructions:` line of the recognized frontmatter, plus its `- ` item lines (at column zero or indented) up to the first non-blank line that is not an item, each with its trailing whitespace removed. Return `null` without the key.
- [x] 1.2 In `src/revision.ts`, add `readInstructions(text, file)`: the item texts, trimmed, with one pair of matching surrounding quotes removed and empty items skipped. `instructions: []` gives none, and any other inline value throws `E208` naming the file.
- [x] 1.3 Tests in `test/revision.test.ts`:
  - indented items, column-zero items and quoted items;
  - `[]`, an absent key, and the `E208` inline error;
  - a `- ` line in the body that is not read;
  - the end of the item run at the next key.

## 2. The instructions block

- [x] 2.1 In `src/instructions.ts`, read `instructions` on `accepted` ADRs only, next to `traits` and `check`. Add it to the `Adr` type, and make it an empty list when there is none.
- [x] 2.2 In `formatInstructions`, after a decided ADR's closing fence and empty line, print one `- <instruction>` line per instruction, then an empty line. Leave the output byte-identical for ADRs without instructions.
- [x] 2.3 Add `instructions` to the decided ADRs of `instructions --json`, in the command's document model.
- [x] 2.4 Tests in `test/instructions.test.ts`:
  - a decided ADR with instructions;
  - a `proposed` ADR whose instructions are not printed;
  - an accepted ADR with instructions and no traits, which is not printed;
  - the `--json` field;
  - the unchanged output for ADRs without instructions.

## 3. plan

- [x] 3.1 In `src/plan.ts`, add the category `instructions` after `check` in `Category` and `ORDER`. For an `up-to-date` copy, compare the check line first; on a tie, compare `readInstructionLines` of both copies. Store `{ from, to }` instruction texts on the planned ADR whenever the instruction lines differ, for both `check` and `instructions` ADRs.
- [x] 3.2 Print the `- ` and `+ ` lines: the check lines when they differ, then the old and new instructions when they differ. Extend `checkLines` (or rename it) so `apply` reuses it. Confirm the `--all` layout keeps them.
- [x] 3.3 Count `instructions` ADRs as pending for the exit code, and add `instructions` (`{ from, to }` or `null`) to the ADR entries of `plan --json`.
- [x] 3.4 Tests in `test/plan.test.ts`:
  - instructions added, changed and removed upstream;
  - check wins over instructions, with both sets of lines;
  - revised wins over instructions;
  - same lines, which give `unchanged`;
  - the summary order, the exit code `2`, the `--all` line and the `--json` entry.

## 4. apply

- [x] 4.1 In `src/revision.ts`, add `setInstructionLines(text, lines)`, next to `setCheckLine`:
  - it replaces the local run of lines, or inserts after the check line (else after `revision:`), or removes the run when `lines` is null;
  - it keeps the file's line endings and changes nothing else;
  - it throws `E209` when the frontmatter is unreadable.
- [x] 4.2 In `src/apply.ts`, make `check` and `instructions` ADRs `synced`. Write the check line first, then the instructions lines, both before any `AGENTS.md` update, so the block reflects the new instructions in the same run. Keep every check before the first write, and print the same `- ` and `+ ` lines as `plan`.
- [x] 4.3 Tests in `test/apply.test.ts`:
  - instructions added after `revision:`, and after an existing check line;
  - instructions replaced and removed;
  - check and instructions synchronized together;
  - CRLF kept, the flat-layout copy, and the dry run;
  - a revised ADR left byte-identical;
  - a second `plan` that is `unchanged`, and an `AGENTS.md` block that holds the new instructions.

## 5. Contracts

- [x] 5.1 Regenerate `schema/plan.schema.json`, `schema/apply.schema.json` and `schema/instructions.schema.json` from the models, and keep `test/schemas.test.ts` green.
- [x] 5.2 Add `E208` and `E209` to `src/errors.ts` where codes are listed, and to `test/errors.test.ts` if it enumerates codes.

## 6. Documentation: reference

- [x] 6.1 Update `docs/file-formats.md`:
  - `instructions` in "The keys ontrack reads", filled by the track, read when `accepted`;
  - its reading rules in "How the frontmatter is read", including no `#` comment and one pair of quotes removed;
  - the `instructions` category in "How `revision` is compared" or next to it;
  - where instructions appear in "The instructions block in `AGENTS.md`".
- [x] 6.2 Update `docs/commands.md`:
  - the `instructions` output contract, with an example holding one instruction;
  - the `plan` category list, its summary order and its `-`/`+` lines;
  - the `apply` `synced` lines for instructions.
- [x] 6.3 Add `E208` and `E209` to `docs/error-messages.md`, with cause and fix, in the format of `E202` and `E207`.
- [x] 6.4 In `docs/architecture/arc42/12-glossary.md`:
  - correct "Instructions block", which says it holds the decided traits only;
  - add an "Instruction" entry: a sentence the track writes for coding agents, copied under its ADR's traits.

## 7. Documentation: how-to guides

- [x] 7.1 In `docs/write-your-own-track.md`, add a section "Tell agents how to apply a convention":
  - write `instructions:` under the frontmatter;
  - name trait keys, never their values, with the localization example;
  - keep one instruction per line;
  - say that the block stays in English.
- [x] 7.2 In `docs/revise-a-convention.md`, add a row to "Other changes to a track": "Change the instructions only", seen as `instructions` in `plan`, and `npx ontrack apply` copies them. Keep "None of these needs a new revision" true.

## 8. Documentation: explanation

- [x] 8.1 In `docs/concepts.md`, "The instructions block": traits say what was ruled, instructions say how to apply it. The track owns them like a check, so they change without a new ruling. Link ADR-0030.
- [x] 8.2 In `docs/how-it-works.md`, where the track revises a convention: one sentence saying that a change to instructions or to a check reaches the repository through `apply`, without a new revision.

## 9. Catalogue pages

- [x] 9.1 In `site/astro.config.mjs`, show a convention's instructions after "Traits to rule on", labelled "Instructions for agents", read with the same reader as the CLI (`src/revision.ts`).
- [x] 9.2 Build the site, and run `site/check-links.mjs`. Confirm that a convention without instructions renders as before, and that one with instructions shows the list.

## 10. Verification

- [x] 10.1 Run `npm test` and the coverage gate (95%, engineering/ADR-0007).
- [x] 10.2 Run `npx ontrack plan` on this repository, and confirm it is unchanged for ADRs without instructions.
