## REMOVED Requirements

### Requirement: Named ADR
**Reason**: It stated how an argument selects an ADR, the errors when it selects none or several, the statuses that can be named and the prompt each yields in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: `ontrack review <adr>` does not change.

## ADDED Requirements

### Requirement: ADR named by the argument
With an argument, `ontrack review` SHALL select the ADR it names. An argument holding a `/` names an ADR by its reference. Any other argument names every ADR, in any directory, whose file name without `.md` or whose identifier equals it.

#### Scenario: By reference
- **WHEN** the user runs `ontrack review trivoallan/ADR-0006-commits` and that ADR is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

#### Scenario: By identifier
- **WHEN** the user runs `ontrack review ADR-0006`, and `docs/adr/trivoallan/ADR-0006-commits.md` has `adr: ADR-0006` and is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

#### Scenario: By file name
- **WHEN** the user runs `ontrack review ADR-0006-commits` and `docs/adr/trivoallan/ADR-0006-commits.md` is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

### Requirement: Exactly one ADR named
The argument MUST name exactly one ADR. Otherwise the command fails with exit code `1`, standard output stays empty, and standard error names the argument and says why: no such ADR, or several ADRs, listing their references.

#### Scenario: Unknown
- **WHEN** the user runs `ontrack review ADR-0099` and no ADR has that file name or identifier
- **THEN** standard error names `ADR-0099`, standard output is empty and the exit code is `1`

#### Scenario: Ambiguous
- **WHEN** the user runs `ontrack review ADR-0006`, and both `local/ADR-0006-release` and `trivoallan/ADR-0006-commits` have that identifier
- **THEN** standard error names both references, standard output is empty and the exit code is `1`

### Requirement: ADRs that can be named
The named ADR MUST be either revised (see Revised ADRs), pending, or `accepted` and not superseded; supersession is that of the `instructions` capability: an ADR is superseded when another `accepted` ADR names it in `supersedes:`. Otherwise the command fails with exit code `1`, standard output stays empty, and standard error names the argument and says why: the ADR's status, or the reference of the ADR that supersedes it.

#### Scenario: Already superseded
- **WHEN** the user runs `ontrack review ADR-0006`, `trivoallan/ADR-0006-commits` is `accepted`, and the `accepted` ADR `local/ADR-0001-commits` has `supersedes: [trivoallan/ADR-0006-commits]`
- **THEN** standard error names `trivoallan/ADR-0006-commits` and `local/ADR-0001-commits`, standard output is empty and the exit code is `1`

#### Scenario: Superseded by a proposed ADR
- **WHEN** the user runs `ontrack review ADR-0006`, `trivoallan/ADR-0006-commits` is `accepted`, and the only ADR naming it in `supersedes:` is `proposed`
- **THEN** standard output holds the supersession prompt for `trivoallan/ADR-0006-commits`

#### Scenario: Rejected
- **WHEN** the user runs `ontrack review ADR-0013` and that ADR is `rejected`
- **THEN** standard error names `trivoallan/ADR-0013-frontend` and `rejected`, standard output is empty and the exit code is `1`

### Requirement: Prompt for a named ADR
A revised ADR SHALL yield the prompt to rule again, whatever its status and whether or not it is superseded. A pending ADR SHALL yield the review prompt. An `accepted` ADR that is neither revised nor superseded SHALL yield the supersession prompt.

#### Scenario: Already ruled
- **WHEN** the user runs `ontrack review ADR-0001`, that ADR is `accepted`, and no `accepted` ADR names it in `supersedes:`
- **THEN** standard output holds the supersession prompt for `trivoallan/ADR-0001-record-architecture-decisions`, and the exit code is `2`

#### Scenario: Conflict elsewhere does not stop a supersession
- **WHEN** two `accepted` ADRs share the trait key `commits.tool`, and the user runs `ontrack review` naming one of them
- **THEN** standard output holds the supersession prompt for the named ADR
