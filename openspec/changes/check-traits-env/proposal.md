# Proposal

## Why

A track's check has to know what the repository ruled, and today it finds
out by reading ADR frontmatter itself. `ontrack-engineering-check` carries
its own `readTraits`, `frontKey` and `supersededBy`, about 120 lines that
copy what `instructions` already resolves, and that handle "the shapes this
package's ADRs use, not arbitrary YAML". Several of its checks read the
ruling of another ADR than their own, following supersession by hand
(`toolRuling`).

A second track is now being written, for a client. Without a change, it
copies the same parsing, in whatever language it uses, and both copies can
drift from ontrack's reading without anyone noticing. ontrack is the only
program that knows which ADRs are in force and which keys they decide, so
it should hand that answer to the command it runs.

## What Changes

- Each command run by `ontrack check` gets `ONTRACK_TRAITS` in its
  environment: the decided traits of every ADR in force, merged into one
  JSON object, the same keys `instructions` prints.
- A superseded or `proposed` ADR contributes nothing, so a check no longer
  follows `supersedes:` itself.
- ontrack parses the values of a traits block as YAML to build that object.
  This adds one runtime dependency, `yaml` (see design).
- The commands reference (`docs/commands/check-output.md`) documents the
  variable next to `ONTRACK_ADR`.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `check`: the decided traits reach every command, and an unparsable traits block stops the run.

## Impact

- `src/instructions.ts` (the merged traits), `src/check.ts`,
  `test/check.test.ts`, `docs/commands/check-output.md`, `package.json`.
- A caller that already exports `ONTRACK_TRAITS` sees it replaced for the
  duration of each command.
- Not breaking: a check that ignores the variable keeps working.
  ontrack-engineering can then drop its frontmatter parsing in a change of
  its own, keeping `ONTRACK_ADR` to find its file for the messages it prints.
- Out of scope: a helper library for writing checks. It waits until the
  second track's first checks show what the two tracks actually share.
