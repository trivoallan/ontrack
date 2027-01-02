## ADDED Requirements

### Requirement: Mistyped repository key
When a key of the `ontrack` object of the repository's `package.json` is close to `import` or `visibility` without being a key ontrack reads, `plan`, `apply` and `add` SHALL write on standard error `warning: package.json: "ontrack.<key>" is not a key ontrack reads; did you mean "<name>"?`. Close means one letter added, removed or replaced, or two neighbors swapped, whatever the case. `plan --json`, and `apply` and `add` when they refuse to run, SHALL stay silent. They SHALL NOT report any other unknown key, nor change their exit code.

#### Scenario: A plural
- **WHEN** the repository holds `"ontrack": { "imports": { "platform": {} } }` and `ontrack plan` runs
- **THEN** standard error holds `warning: package.json: "ontrack.imports" is not a key ontrack reads; did you mean "import"?`
- **AND** the plan is the one of a repository with no `imports` key

#### Scenario: A key of another tool
- **WHEN** the repository holds `"ontrack": { "owner": "platform team" }`
- **THEN** no warning is written

### Requirement: Repository key that is not an object
When `ontrack` in the repository's `package.json` is present and is not an object, `plan`, `apply` and `add` SHALL write on standard error `warning: package.json: "ontrack" must be an object, such as "ontrack": { "import": { "<alias>": {} } }; it is ignored`, and go on as without it.

#### Scenario: A string
- **WHEN** the repository holds `"ontrack": "platform"` and `ontrack plan` runs
- **THEN** standard error holds the warning, and the exit code is the one without the key
