---
summary: >-
  A track ADR names the ADRs of the same track it presumes. Selecting it, alone or through its domain, imports those too.
---

Issue served: trivoallan/ontrack#435 (import the ADRs that a selected ADR requires)

## Why

An ADR can presume another one of its track. A repository that imports on demand selects the first and never learns about the second. It then rules on a convention whose ground is missing.

## What Changes

- A track ADR lists the ADRs it presumes in a new frontmatter key, `requires:`.
- `add` imports the required ADRs too, directly required or not, and names each with the ADR that requires it.
- In an on-demand track, an absent ADR that a selected one requires is `new`, whatever its domain.
- `plan` reports a required ADR that the repository rejected while a decision requires it. Nothing imports it again.
- `plan` and `add` report a `requires:` entry that designates no single ADR of the track, as the track's fault.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `adr-revision`: reading `requires:`.
- `plan`: the selection by requirement, and the lines on requirements.
- `apply`: the line of a required ADR.
- `add`: the import of required ADRs.
- `json-output`: the requirements in the documents.

## Impact

- Code: `src/adr-document.ts`, `src/plan.ts`, `src/add.ts`, `src/instructions.ts` and the JSON documents.
- The published schemas, the documentation and the glossary.
- No ADR of ontrack-engineering declares a requirement yet. That is a change of its own, in that repository.
- Out of scope: a need that crosses tracks (trivoallan/ontrack#390, an ADR presumes a trait another track decides).
