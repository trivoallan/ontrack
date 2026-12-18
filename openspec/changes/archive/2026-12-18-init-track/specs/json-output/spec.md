## MODIFIED Requirements

### Requirement: The published schema files
The project SHALL publish a JSON Schema for each document of `--json`, at `schema/<name>.schema.json` of the repository and of the installed package, where `<name>` is `plan`, `apply`, `check`, `instructions`, `review`, `suggest`, `decide`, `init` or `error`. A schema SHALL require every key of its document, and SHALL accept a key it does not name.

#### Scenario: A document of this version
- **WHEN** the output of `ontrack plan --json` is validated against `schema/plan.schema.json`
- **THEN** it is valid

#### Scenario: A missing key
- **WHEN** a document `{ "tracks": [], "agents": [] }` is validated against `schema/plan.schema.json`
- **THEN** it is invalid: `pending` is required

#### Scenario: A key of a later version
- **WHEN** a document of `plan` carries a key the schema does not name
- **THEN** it is valid

## ADDED Requirements

### Requirement: The init document
`init --json` SHALL print the keys `dryRun`, `name`, `namespace`, `files` and `next`. `files` SHALL hold `package.json`, `adr/` and `README.md`, in that order, each as `{ path, action }`, the action being `created`, `updated` or `unchanged`. `next` SHALL be the next step the text form writes on standard error. The exit code SHALL be `0`.

#### Scenario: A dry run in an empty directory
- **WHEN** `ontrack --json init --track --dry-run` runs in an empty directory `product`
- **THEN** `name` and `namespace` are `product`, every action is `created`, `dryRun` is `true`, and standard error is empty
