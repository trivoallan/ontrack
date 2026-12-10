## Why

On a repository with no ADR and no track, `decide` and `suggest` send the agent to "the rules of this repository on recording decisions", and there are none. A fresh agent guessed the file name and the frontmatter, and only `check` told it the guess worked (#329, found in the devex review of 0.11.0).

## What Changes

- When the repository holds no ADR, the prompts of `decide` and `suggest` add a paragraph after the ADR lists: name the file `ADR-NNNN-<slug>.md`, use the frontmatter keys ontrack reads, with a link to their page, or install a track that rules the format.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `suggest`: a requirement on the format paragraph.
- `decide`: the same requirement.

## Impact

- Code: `adrLists` and `NO_RULES` in `src/suggest.ts`.
- Docs: `docs/commands/suggest.md`, `docs/commands/decide.md`.
- Tests: `test/suggest.test.ts`, `test/decide.test.ts`.
