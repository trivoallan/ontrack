## Why

During a trial of `review` on an empty repository (trivoallan/ontrack#254), the user picked three departures from the track's recommendations without saying why: French as the default language, `team` as the documentation audience, and `critical` as the code-scanning threshold. The agent wrote a reason for each one in the ADR anyway, and the reasons were its own guesses. A reason in an ADR is what later readers trust about why a decision was taken. A made-up one is as misleading as treating an absence as evidence, which is the problem the previous change fixed.

## What Changes

- Step 6 of the review prompt and of the prompt to rule a revised ADR again gains one instruction. When the user departs from the recommendation without saying why, the agent asks for the reason before writing. If the user gives none, the ADR says that no reason was given. The agent never writes a reason of its own for a departure the user chose.
- A departure the agent proposes itself still carries the evidence it presented, as today.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: step 6 of the review prompt and of the prompt to rule again forbids made-up reasons for departures the user chose.

## Impact

- Code: `src/review.ts` (one shared sentence, used in both prompts) and `test/review.test.ts`.
- Docs: the prompts quoted in `docs/commands.md`.
- The supersession prompt is unchanged: its step 2 already asks the user what changes and why.
