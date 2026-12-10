## Why

Trait keys form one tree shared by every track. When two ADRs in force decide the same key, ontrack reports `E203` and skips the instructions block, but only after the repository has ruled on both: the adopter then has to supersede an ADR to settle it. No third-party track exists yet; the first repository that imports one would meet the clash late (#321).

## What Changes

- `plan` warns, after the last track, about each trait key that ADRs of more than one track declare, naming the key and the ADRs. A warning: the exit code does not change, since the repository may reject one of them.
- An ADR whose copy the repository rejected is left out, and so is a key every holder of which is accepted: `E203` reports those.
- `plan --json` carries the same facts in a new `shared` key.
- `review` names the shared keys next to each ADR in the sequence prompt, asks to keep those ADRs next to each other, and names them in the prompt for one ADR.
- `E203` is unchanged, still reserved for ADRs in force.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the shared trait keys lines.
- `json-output`: the `shared` key of the plan document.
- `review`: the shared keys in the sequence prompt and the prompt for one ADR.

## Impact

- Code: `src/instructions.ts` (`sharedTraitKeys`), `src/plan.ts` (`formatShared`), `src/review.ts`, `src/commands/plan.ts`, `src/commands/review.ts`, `src/documents.ts` and the generated `schema/plan.schema.json`.
- Docs: `docs/commands/plan.md`, `plan-moves-and-warnings.md`, `review-sequence.md`, `review-one-adr.md`.
- Tests: `test/plan.test.ts`, `test/review.test.ts`, `test/json.test.ts`.
