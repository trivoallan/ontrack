## REMOVED Requirements

### Requirement: New ADRs
**Reason**: It stated what a new ADR is and how it is found, that new ADRs are imported before anything else is reviewed, and that an argument does not name them, in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: `ontrack review` does not change.

## ADDED Requirements

### Requirement: New ADRs found
A new ADR is one the `plan` capability reports as `new`: its track ships it and the repository holds no copy of it. `ontrack review` SHALL find the new ADRs by reading the tracks, as `plan` does: when the tracks cannot be read, it finds no new ADR and reports no error.

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a project without `package.json`, with one `proposed` ADR
- **THEN** it prints the sequence prompt for that ADR

### Requirement: New ADRs imported first
Without an argument, when at least one ADR is new, `ontrack review` SHALL print the import prompt, whether or not other ADRs are pending or revised, and SHALL name no pending and no revised ADR.

#### Scenario: New ADRs and nothing else
- **WHEN** the track installed as `platform` ships `SDR-0015-observability.md`, the repository holds no copy of it, and no ADR is `proposed` or revised
- **THEN** `ontrack review` prints the import prompt, and exits with `2`

#### Scenario: New ADRs before pending ones
- **WHEN** one ADR is new and another is `proposed`
- **THEN** `ontrack review` prints the import prompt, and standard output does not contain the path of the `proposed` ADR

#### Scenario: New ADRs before revised ones
- **WHEN** one ADR is new, another is `accepted` and revised, and no ADR is `proposed`
- **THEN** `ontrack review` prints the import prompt, and not the prompt to rule again

### Requirement: New ADRs not named
With an argument, `ontrack review` SHALL NOT consider new ADRs.

#### Scenario: A named ADR that is not imported
- **WHEN** the user runs `ontrack review SDR-0015`, and the only ADR with that identifier is new
- **THEN** standard error names `SDR-0015`, standard output is empty and the exit code is `1`
