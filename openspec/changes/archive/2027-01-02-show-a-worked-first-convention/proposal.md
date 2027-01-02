---
summary: >-
  The next step of `ontrack init --track` shows one complete convention to save as is, with a trait and a check that works. It says where a recommended value goes. The `review` prompts say the same: recommended values are in the Decision section.
---

Issue served: trivoallan/ontrack#401 (say how a track recommends a value, and show a worked check)

## Why

In the devex review of 0.13.0, an agent that read only the CLI's output made up a trait, could not tell where a track recommends a value, and guessed where the check goes and what it reads.

## What Changes

- The next step of `init --track` shows a real convention on commits in place of placeholders, with a `check:` line in its frontmatter.
- It says when a convention needs no trait, that a recommended value goes in the Decision section, where the check runs, and what `ONTRACK_TRAITS` holds.
- The `review` prompts on `proposed` ADRs say that the Decision section gives the recommended values.
- The guide "Write your own track" shows the same convention.

No JSON key, error code or exit code changes. The `next` key of the JSON document carries the new text, as it carries the text form's next step today.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `init`: the format of a first convention.
- `review`: where the prompt says the recommended values are.

## Impact

- `src/init.ts`, `src/review.ts`, their tests and the `review` fixtures.
- The guide "Write your own track" and the page on `ontrack init`.
