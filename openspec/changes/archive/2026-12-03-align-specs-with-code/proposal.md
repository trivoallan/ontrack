## Why

While the long requirements were being split, three places were found where a spec states something the code does not do. The code and the public docs (`docs/commands.md`, `docs/error-messages.md`) agree with each other; the specs are the odd ones out.

## What Changes

- `check`: a `fail` is followed by an `adr:` line, not a `rule:` line. The requirement on a command's environment and the scenario quoting the output now say `adr:`.
- `apply`: on an unrecognized frontmatter, `apply` does not write the file and fails with `E209` and the message `cannot set instructions: no recognizable frontmatter`, which does not name the file and is not raised before the first write. The requirement also says that `plan` classifies such an ADR as `unreadable`, so `apply` never synchronizes it.
- `plan`: with no track, stderr names the public engineering track and the page listing other tracks, as `src/plan.ts` prints. An ADR line shows the title only when the file name carries no slug after its number; a scenario is added for that case.
- No behaviour changes: the specs follow the code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `check`: the line after a `fail` is named `adr:`.
- `apply`: the E209 requirement matches the code.
- `plan`: the no-track step and the title of an ADR line match the code.

## Impact

- Specs only: `openspec/specs/check/spec.md`, `openspec/specs/apply/spec.md`, `openspec/specs/plan/spec.md`. No code, test or docs change.
