---
summary: >-
  The `review` prompt names each ADR the repository rejected that the ADR to rule requires. The agent says so, and asks the user what to do, before it proposes a ruling.
---

Issue served: trivoallan/ontrack#470 (`review` does not say that the ADR requires a rejected one)

## Why

A repository rejected its tests convention, then rules on its pipeline convention, which requires it. In three plays out of three of the lab, the agent did not say so. The maintainer learns it from `plan`, once the ruling is written, when they are told to rule again.

## What Changes

- The prompt for one `proposed` ADR names the ADRs it directly requires that the repository rejected.
- The sequence prompt names them on the line of each ADR it lists.
- Before it proposes a ruling, the agent states the conflict and asks the user to choose: accept the ADR all the same, rule on the rejected one again, or reject the ADR too.
- When no required ADR is rejected, the prompts do not change by a byte.

No JSON key and no exit code changes. The `prompt` key of the JSON document carries the new text, as it carries the rest of the prompt.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: what the prompts for `proposed` ADRs say of a requirement the repository rejected.

## Impact

- `src/instructions.ts`, `src/review.ts`, the `review` command, and their tests.
- The pages on `review`, on what the agent does during a review and on required ADRs.
