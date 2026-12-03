## Why

The `Prompt` requirement of the `review` spec is 7,209 characters long. It holds the whole sequence prompt, the survey, the seven ruling steps and the tracking items in one block, followed by 29 scenarios that point back into it by step number. `openspec validate --strict` flags it as too long, and a change to one part has to restate the whole block, which makes deltas hard to review.

## What Changes

- The `Prompt` requirement is removed and replaced by `Prompt output`, which keeps only what both forms share: where the prompt is printed, how it names the ADRs, and that an ADR's own instructions prevail. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Its content moves, word for word where possible, into new requirements: the sequence prompt, the review summary, the survey (grouping, citations, absences, layout), the seven ruling steps (one requirement each, plus one for a repository with no practice to read and one for departure reasons), and the tracking items (when they are proposed, how a ruling is identified, the existing items checked first).
- Each of the 29 scenarios moves under the requirement it tests; the one that tested steps 3 and 5 together is split in two. Seven scenarios are added so that every new requirement has one of its own, each checked against the text of `src/review.ts`.
- No behaviour changes: the prompts `review` prints stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `Prompt` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
