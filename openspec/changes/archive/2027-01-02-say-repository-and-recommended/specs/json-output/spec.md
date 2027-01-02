## MODIFIED Requirements

### Requirement: The --json option
Every `ontrack` subcommand SHALL accept `--json`. With it, the subcommand SHALL print one JSON document on standard output, in place of its text, and SHALL write nothing on standard error unless it fails. The exit code SHALL be the one the text form gives. Without `--json`, no output changes.

#### Scenario: Same exit code
- **WHEN** `ontrack plan --json` runs where one ADR is `revised`
- **THEN** standard output parses as one JSON document, standard error is empty, and the exit code is `2`

#### Scenario: No hint on standard error
- **WHEN** `ontrack plan --json` runs on a repository with no track
- **THEN** the document holds, after `$schema`, `"tracks": []`, `"agents": []` and `"pending": false`, and standard error is empty

### Requirement: The plan document keys
`plan --json` SHALL print the keys `tracks`, `unresolved`, `agents`, `pending` and `visibility`, the repository's visibility (`public`, `private`, or `null` when undeclared). A track SHALL hold `namespace`, `adrs`, `rename`, `migration` and `visibility`, the track's visibility, likewise; an ADR SHALL hold `name`, `title`, `category`, `status`, `revision`, `check` and `instructions`. `adrs` SHALL hold every ADR of the track, the unchanged ones too, whether or not `--all` is given.

#### Scenario: A revised ADR
- **WHEN** the track ships `A.md` at revision 2 and the repository accepted it at revision 1
- **THEN** its entry has `"category": "revised"`, `"status": "accepted"` and `"revision": { "from": 1, "to": 2 }`

#### Scenario: A rename
- **WHEN** a rename from `docs/adr/old/` is pending for track `engineering`
- **THEN** the track has `"rename": { "from": "docs/adr/old/", "to": "docs/adr/engineering/" }`

#### Scenario: Visibilities
- **WHEN** track `platform` declares `"visibility": "private"` and the repository declares none
- **THEN** the track's entry has `"visibility": "private"` and the document has `"visibility": null`

### Requirement: The apply document
`apply --json` SHALL print the keys `dryRun`, `actions`, `links`, `supersedes`, `agents`, `remaining`, `next` and `pending`, whether or not there was anything to apply. An action SHALL hold `kind`, `track`, `adr`, `from` and `to`. `remaining` SHALL be what `plan --json` gives under `tracks` once the actions are done, and `next` the numbers of ADRs left to rule (`proposed`), to rule again (`revised`), and revised but superseded, whose decision is to re-read (`reread`).

#### Scenario: An import
- **WHEN** `ontrack apply --json` imports `B.md` of track `platform`
- **THEN** `actions` holds one entry of kind `imported`, from `node_modules/platform/adr/B.md` to `docs/adr/platform/B.md`, and `next.proposed` is `1`

#### Scenario: Dry run
- **WHEN** `ontrack apply --dry-run --json` runs on the same repository
- **THEN** `dryRun` is `true`, `actions` holds the same entry, and no file is written

#### Scenario: Nothing to apply
- **WHEN** every ADR is up to date
- **THEN** `actions` is empty and `remaining` holds the tracks

### Requirement: The published schema files
ontrack SHALL publish a JSON Schema for each document of `--json`, at `schema/<name>.schema.json` of the repository and of the installed package, where `<name>` is `plan`, `apply`, `check`, `instructions`, `review`, `suggest`, `decide`, `init` or `error`. A schema SHALL require every key of its document, and SHALL accept a key it does not name.

#### Scenario: A document of this version
- **WHEN** the output of `ontrack plan --json` is validated against `schema/plan.schema.json`
- **THEN** it is valid

#### Scenario: A missing key
- **WHEN** a document `{ "tracks": [], "agents": [] }` is validated against `schema/plan.schema.json`
- **THEN** it is invalid: `pending` is required

#### Scenario: A key of a later version
- **WHEN** a document of `plan` carries a key the schema does not name
- **THEN** it is valid
