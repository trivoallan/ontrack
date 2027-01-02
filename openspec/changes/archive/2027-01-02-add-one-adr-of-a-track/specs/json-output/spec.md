## ADDED Requirements

### Requirement: The add document
`add --json` SHALL print the keys `adr`, `result`, `agents` and `pending`. `adr` SHALL describe the ADR as the other documents describe one under `docs/adr/`, with the status of the repository's copy. `result` SHALL be `imported`, or `held` when the repository already had a copy. `agents` SHALL hold the lines on `AGENTS.md`, and be empty for `held`. Standard error SHALL hold nothing but the visibility warning (see `add`).

#### Scenario: An import
- **WHEN** `ontrack --json add platform ADR-0006` imports a `proposed` ADR and updates the block
- **THEN** `adr.ref` is `platform/ADR-0006-commits`, `adr.status` is `proposed`, `result` is `imported`, `agents` is `["AGENTS.md: instructions block updated"]`, and `pending` is `false`

#### Scenario: An ADR already held
- **WHEN** the repository holds that ADR as `rejected`
- **THEN** `result` is `held`, `adr.status` is `rejected`, `agents` is `[]`, and the exit code is `0`

## MODIFIED Requirements

### Requirement: The published schema files
ontrack SHALL publish a JSON Schema for each document of `--json`, at `schema/<name>.schema.json` of the repository and of the installed package, where `<name>` is `plan`, `apply`, `add`, `check`, `instructions`, `review`, `suggest`, `decide`, `init` or `error`. A schema SHALL require every key of its document, and SHALL accept a key it does not name.

#### Scenario: A document of this version
- **WHEN** the output of `ontrack plan --json` is validated against `schema/plan.schema.json`
- **THEN** it is valid

#### Scenario: A missing key
- **WHEN** a document `{ "tracks": [], "agents": [] }` is validated against `schema/plan.schema.json`
- **THEN** it is invalid: `pending` is required

#### Scenario: A key of a later version
- **WHEN** a document of `plan` carries a key the schema does not name
- **THEN** it is valid
