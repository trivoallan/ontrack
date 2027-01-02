## MODIFIED Requirements

### Requirement: The add document
`add --json` SHALL print the keys `adr`, `result`, `required`, `agents` and `pending`. `adr` SHALL describe the ADR as the other documents describe one under `docs/adr/`, with the status of the repository's copy. `result` SHALL be `imported`, or `held` when the repository already had a copy. `agents` SHALL hold the lines on `AGENTS.md`.

#### Scenario: An import
- **WHEN** `ontrack --json add platform ADR-0006` imports a `proposed` ADR and updates the block
- **THEN** `adr.ref` is `platform/ADR-0006-commits`, `adr.status` is `proposed`, `result` is `imported`, `agents` is `["AGENTS.md: instructions block updated"]`, and `pending` is `false`

#### Scenario: An ADR already held
- **WHEN** the repository holds that ADR as `rejected`, and the instructions block is up to date
- **THEN** `result` is `held`, `adr.status` is `rejected`, `agents` is `[]`, and the exit code is `0`

## ADDED Requirements

### Requirement: AGENTS.md in the add document of a held ADR
For `held`, `agents` SHALL hold the line `plan` prints when the instructions block is missing or out of date, and nothing otherwise. `pending` SHALL stay `false`, as `add` wrote nothing.

#### Scenario: An ADR held, the block out of date
- **WHEN** the repository holds that ADR and the instructions block is out of date
- **THEN** `result` is `held`, `agents` is `["AGENTS.md: instructions block out of date"]`, `pending` is `false`, and the exit code is `0`

### Requirement: Warnings beside the add document
With `add --json`, standard error SHALL hold nothing but the visibility and requirement warnings (see `add`) and those on the repository's key (see `tracks`).

#### Scenario: A mistyped key
- **WHEN** the repository holds `"ontrack": { "imports": {} }` and `ontrack --json add platform ADR-0006` runs
- **THEN** standard output is one JSON document, and standard error holds the warning on `ontrack.imports`
