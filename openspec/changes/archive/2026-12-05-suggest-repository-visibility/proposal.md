## Why

Since the change track-visibility, `plan` reports a private track imported into a public repository, but only when the repository declares `"ontrack": { "visibility": … }` in its package.json (local/ADR-0031). A repository that declares nothing gets a request to declare, and the check stays silent until someone acts on it (trivoallan/ontrack#296).

`suggest` is the command where an agent already reads the repository and the forge (local/ADR-0029). Its prompt never mentions the key, so the agent has no reason to propose it.

## What Changes

- When a track declares `visibility: private` and the repository declares no visibility, the `suggest` prompt holds one more paragraph, between the lists of ADRs and the steps. It names the private tracks, asks the agent to find out who can read the repository, from the forge for instance, and to propose the key to the user with its evidence, apart from the candidates and even when none is left. The agent writes it only when the user agrees, then runs `npx ontrack plan`.
- Otherwise the prompt is unchanged. ontrack still infers nothing about the repository: the agent finds out, the user decides.
- `decide` is unchanged: a decision being recorded is not the moment to audit the repository.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `suggest`: a visibility request when a private track is imported into a repository that declares no visibility; the fixed-text rule names this exception.

## Impact

- `src/suggest.ts`, `src/commands/suggest.ts`, `test/suggest.test.ts`, `docs/commands.md` (the `suggest` prompt contract), `openspec/specs/suggest/spec.md`.
