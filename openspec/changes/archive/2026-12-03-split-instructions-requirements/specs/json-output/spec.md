## REMOVED Requirements

### Requirement: The plan document
**Reason**: At 713 characters it stated the plan document's keys, the `instructions` entry, the `unresolved` entries and the `pending` flag in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the plan document does not change.

### Requirement: Published schemas
**Reason**: At 522 characters it stated which schemas are published and that each is derived from its model in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the published schemas do not change.

## ADDED Requirements

### Requirement: The plan document keys
`plan --json` SHALL print the keys `tracks`, `unresolved`, `agents` and `pending`. A track SHALL hold `namespace`, `adrs`, `rename` and `migration`; an ADR SHALL hold `name`, `title`, `category`, `status`, `revision`, `check` and `instructions`. `adrs` SHALL hold every ADR of the track, the unchanged ones too, whether or not `--all` is given.

#### Scenario: A revised ADR
- **WHEN** the track ships `A.md` at revision 2 and the repository accepted it at revision 1
- **THEN** its entry has `"category": "revised"`, `"status": "accepted"` and `"revision": { "from": 1, "to": 2 }`

#### Scenario: A rename
- **WHEN** a rename from `docs/adr/old/` is pending for track `engineering`
- **THEN** the track has `"rename": { "from": "docs/adr/old/", "to": "docs/adr/engineering/" }`

### Requirement: The plan instructions entry
`instructions` SHALL be `{ "from", "to" }` when the instructions lines differ for a `check` or `instructions` ADR, each the list of that copy's instructions (empty when it has none), and `null` otherwise.

#### Scenario: Instructions changed upstream
- **WHEN** `ADR-0002-localization` is `instructions`, with the local instruction `A.` and the track's instructions `B.` and `C.`
- **THEN** its entry has `"category": "instructions"`, `"check": null` and `"instructions": { "from": ["A."], "to": ["B.", "C."] }`

### Requirement: The plan unresolved entries
`unresolved` SHALL hold one `{ "ref", "name" }` per `supersedes:` entry that designates no ADR (see `plan`).

#### Scenario: An unresolved supersedes entry
- **WHEN** `local/ADR-0002-new` is accepted with `supersedes: [ADR-0001-old]`, which designates no ADR
- **THEN** `unresolved` is `[{ "ref": "local/ADR-0002-new", "name": "ADR-0001-old" }]`

### Requirement: The plan pending flag
`pending` SHALL be `true` when the exit code is `2`.

#### Scenario: A pending revision
- **WHEN** `ontrack plan --json` runs where one ADR is `revised`
- **THEN** the document has `"pending": true` and the exit code is `2`

### Requirement: The published schema files
The project SHALL publish a JSON Schema for each document of `--json`, at `schema/<name>.schema.json` of the repository and of the installed package, where `<name>` is `plan`, `apply`, `check`, `instructions`, `review`, `suggest`, `decide` or `error`. A schema SHALL require every key of its document, and SHALL accept a key it does not name.

#### Scenario: A document of this version
- **WHEN** the output of `ontrack plan --json` is validated against `schema/plan.schema.json`
- **THEN** it is valid

#### Scenario: A missing key
- **WHEN** a document `{ "tracks": [], "agents": [] }` is validated against `schema/plan.schema.json`
- **THEN** it is invalid: `pending` is required

#### Scenario: A key of a later version
- **WHEN** a document of `plan` carries a key the schema does not name
- **THEN** it is valid

### Requirement: Schemas derived from their model
Each published schema file MUST be the one derived from the model the command's document is typed by; a published file that differs from the derived one SHALL make the test suite fail.

#### Scenario: A file out of date
- **WHEN** a key is added to the model of a document and `schema/` is not regenerated
- **THEN** the test suite fails, and says to run `npm run schema`
