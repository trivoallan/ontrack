## Why

The block ontrack writes into `AGENTS.md` holds each decided ADR's traits and nothing else, so a rule an ADR states in prose reaches a coding agent only if the agent opens the ADR, which it does not do each session (trivoallan/ontrack#252). A blind measurement on this repository showed what the missing rule costs. Two English pages were written in French by separate agents, 4 drafts per condition, and scored by two judges. With the trait alone, calque scored 6.7–7.1 out of 10. With the trait plus one instruction, it scored 3.2–3.6, whether the instruction quoted the trait's value or named its key.

## What Changes

- An ADR's frontmatter may hold an `instructions:` key: a list of sentences for coding agents, one per `- ` line.
- `ontrack instructions` writes an ADR's instructions under its YAML in the block, as a Markdown list, copied verbatim. This happens only when the ADR carries decided traits (accepted, not superseded). The `AGENTS.md` block that `apply` maintains follows.
- Instructions are never templated. A sentence that depends on a trait names the trait's key (for example `localization.language.documentation`), and the agent reads the value from the YAML printed just above. ontrack does not parse trait values, which keeps the rule that traits are read without interpretation.
- Like `check:`, `instructions:` belongs to the track. When a repository's copy is up to date (same `revision`) and its instructions differ from the track's:
  - `plan` reports the ADR with the old instructions as `- ` lines and the new ones as `+ ` lines, and exits with `2`;
  - `apply` writes the track's instructions into the copy, without a new ruling and without touching anything else.
- **New `plan` category `instructions`**, after `check` in the counts. An ADR whose check line and instructions both differ stays `check`, shows both sets of `-`/`+` lines, and has both synchronized by `apply`. Consumers of `plan --json` that list categories exhaustively see a new value.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: an ADR's instructions are read and written under its traits in the block.
- `plan`: a new `instructions` category, its `-`/`+` lines, and the exit code.
- `apply`: synchronizing instructions, like check lines.
- `track-catalogue`: a convention's catalogue page shows its instructions, so a track can be judged before it is installed.
- `json-output`: `instructions` in the decided ADRs of `instructions --json`. In `plan --json` and `apply --json`, the instructions change of an ADR, and the new category.

## Impact

- Code: `src/instructions.ts` (reading the key, formatting the block), `src/revision.ts` (reading and replacing the frontmatter block, next to `readCheckLine`), `src/plan.ts` (category, lines), `src/apply.ts` (synchronization), the JSON models and `schema/*.schema.json`.
- Docs: the reference pages (`file-formats`, `commands`, `error-messages`, the glossary), the how-to guides `write-your-own-track` and `revise-a-convention`, the explanation pages `concepts` and `how-it-works`, and the catalogue pages built by `site/astro.config.mjs`.
- Tracks: a track can add or change instructions in a patch release, without bumping `revision` and without asking repositories to rule again. Repositories pick the change up through `plan` and `apply`, as they do for checks.
- Non-goals:
  - placeholders or any interpretation of trait values;
  - instructions for ADRs that carry no decided traits;
  - letting `review` or `decide` write instructions;
  - translating instructions: the block stays in English.
