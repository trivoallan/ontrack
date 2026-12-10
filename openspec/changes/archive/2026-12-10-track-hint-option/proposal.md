## Why

With no track, `plan` and `apply` print `next: install a track, …` on standard error. In the replay of the agent journey of 0.11.0, a fresh agent asked only to record one decision read "next:" as a step it had to take (#341).

## What Changes

- The first line becomes `optional: a track can rule conventions for this repository, for instance the public engineering track`. The install command and the link to other tracks stay.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: a requirement on the wording of the track offer, which `apply` shares.

## Impact

- Code: `NO_TRACK_NEXT` in `src/plan.ts`.
- Docs: `docs/commands/plan-output.md`.
- Tests: `test/plan.test.ts`.
