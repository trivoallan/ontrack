---
summary: >-
  In a repository that declares itself public, the `review` and `decide` prompts remind the agent that anyone can read what it writes in an ADR. It shows the user each sensitive sentence before writing it.
---

Issue served: trivoallan/ontrack#298 (a repository's own rulings can expose what it does not do)

## Why

`plan` warns when a private track is imported into a public repository. Nothing covers what the repository writes about itself. The reason for a rejected security convention, or a waiver that names an internal system, is published with no warning.

## What Changes

- When the repository declares `"visibility": "public"`, the prompts that lead to writing in an ADR hold a reminder.
- Before writing, the agent shows the user any sentence that names a person, an internal system, an open legal question or an unfixed security gap. The user keeps it, rewords it or drops it.
- In any other repository, the prompts do not change by a byte.
- The guide to ruling says that the reasons are public in a public repository, and become so if a private one is opened.

No JSON key and no exit code changes. The `prompt` key of the JSON documents carries the reminder, as it carries the rest of the prompt.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the reminder in the prompts that lead to writing in an ADR.
- `decide`: the same reminder, and the one case where its text depends on the repository.

## Impact

- `src/new-adr.ts`, the `review` and `decide` commands, and their tests.
- The guide to ruling, the page on visibility and the pages of both commands.
