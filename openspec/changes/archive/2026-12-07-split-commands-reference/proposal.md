## Why

`docs/commands.md` reads in about 35 minutes at 200 words a minute, without fenced code. ADR-0028 gives a documentation page two minutes, and the repository rules that a reference page holds to that budget too. The page is split into one page per command, under `docs/commands/`, with the long output contracts on pages of their own. Nine requirements name `docs/commands.md`, and would name a file that no longer exists.

## What Changes

- Each requirement that names `docs/commands.md` names the page that now holds its contract: `instructions-output.md`, `suggest.md`, `decide.md`, `plan-output.md`, `review-prompt.md` (four requirements) and `check-output.md`, under `docs/commands/`.
- The `Contract documented` requirements of `suggest` and `decide` ask for a page titled `ontrack suggest` and `ontrack decide`, in place of a section of the same name.
- No behaviour changes: every command prints what it printed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `check`, `decide`, `instructions`, `plan`, `review`, `suggest`: the requirements name the page of the commands reference that holds their contract.

## Impact

- Specs: the six specs above. Docs: `docs/commands.md` becomes `docs/commands/`, and the links to it follow. Tests: each reads the page that holds its example.
