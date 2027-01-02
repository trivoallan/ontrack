# json-output Specification

## Purpose
Gives every command a `--json` form: what it reports, and every error, as one JSON document a script, a CI job or a coding agent reads without parsing text.

## Requirements

### Requirement: The --json option
Every `ontrack` subcommand SHALL accept `--json`. With it, the subcommand SHALL print one JSON document on standard output, in place of its text, and SHALL write nothing on standard error unless it fails. The exit code SHALL be the one the text form gives. Without `--json`, no output changes.

#### Scenario: Same exit code
- **WHEN** `ontrack plan --json` runs where one ADR is `revised`
- **THEN** standard output parses as one JSON document, standard error is empty, and the exit code is `2`

#### Scenario: No hint on standard error
- **WHEN** `ontrack plan --json` runs on a repository with no track
- **THEN** the document holds, after `$schema`, `"tracks": []`, `"agents": []` and `"pending": false`, and standard error is empty

### Requirement: Stable documents
Every key of a document SHALL be present whatever the case, with `null` or an empty list where the text prints nothing. A path SHALL be relative to the repository, with forward slashes. A later version MAY add a key; it MUST NOT remove a key or change its meaning without a breaking change.

#### Scenario: A moved file
- **WHEN** `ontrack apply --json` moves `docs/adr/mine.md` to `docs/adr/local/`
- **THEN** its action is `{ "kind": "moved", "track": "local", "adr": null, "from": "docs/adr/mine.md", "to": "docs/adr/local/mine.md" }`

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

### Requirement: The plan instructions entry
`instructions` SHALL be `{ "from", "to" }` when the instructions lines differ for a `check`, `instructions`, `revised` or `carried` ADR, each the list of that copy's instructions (empty when it has none), and `null` otherwise.

#### Scenario: Instructions changed upstream
- **WHEN** `ADR-0002-localization` is `instructions`, with the local instruction `A.` and the track's instructions `B.` and `C.`
- **THEN** its entry has `"category": "instructions"`, `"check": null` and `"instructions": { "from": ["A."], "to": ["B.", "C."] }`

#### Scenario: Instructions of a revised ADR
- **WHEN** `ADR-0006-commits` is `revised` from revision 1 to 2, with no local instruction and the track's instruction `B.`
- **THEN** its entry has `"category": "revised"`, `"check": null` and `"instructions": { "from": [], "to": ["B."] }`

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

### Requirement: The check document
`check --json` SHALL print the keys `results` and `counts`. A result SHALL hold `ref`, `title`, `status`, `path`, `check`, `result` (`pass`, `fail` or `unchecked`) and `output`, the lines a failed command printed. `counts` SHALL hold `fail`, `pass` and `unchecked`.

#### Scenario: A failed check
- **WHEN** an accepted ADR's check prints `no` and exits with `1`
- **THEN** its result has `"result": "fail"` and `"output": ["no"]`, `counts.fail` is `1`, and the exit code is `2`

### Requirement: The instructions document
`instructions --json` SHALL print the keys `hint`, `decided`, `pending` and `block`. A decided ADR, one with a section in the block, SHALL hold `ref`, `title`, `status`, `path`, `traits`, its YAML as one text (empty when it carries no decided traits), and `instructions`, the list of its instructions (empty when it has none). `block` SHALL be the text `ontrack instructions` prints.

#### Scenario: Block unchanged
- **WHEN** `ontrack instructions --json` and `ontrack instructions` run on the same repository
- **THEN** `block` equals the standard output of the second

#### Scenario: Decided ADR with instructions
- **WHEN** `engineering/ADR-0002-localization` is decided with the instruction `Write in French from the first draft.`
- **THEN** its entry has `"instructions": ["Write in French from the first draft."]`

#### Scenario: Instructions without traits
- **WHEN** `local/ADR-0003-c` is `accepted` with the instruction `Do it.` and no `traits:` line
- **THEN** its entry has `"traits": ""` and `"instructions": ["Do it."]`

### Requirement: The review document
`review --json` SHALL print the keys `kind`, `adrs` and `prompt`. `kind` SHALL name the prompt: `import`, `sequence`, `review`, `revision`, `revisions`, `reread` or `supersession`. For `reread`, each ADR SHALL carry `revision`, and `supersededBy`, the decisions to re-read. `prompt` SHALL be the text the text form prints. When there is nothing to review, the document SHALL hold `"kind": "none"`, `"adrs": []` and `"prompt": null`, with exit code `0`.

#### Scenario: A named proposed ADR
- **WHEN** `ontrack review ADR-0002-b --json` names a `proposed` ADR
- **THEN** `kind` is `review`, `adrs` holds that ADR, `prompt` is what `ontrack review ADR-0002-b` prints, and the exit code is `2`

#### Scenario: Revised ADRs
- **WHEN** no ADR is new or proposed and one accepted ADR is revised from 1 to 2
- **THEN** `kind` is `revisions` and the ADR carries `"revision": { "from": 1, "to": 2 }`

#### Scenario: Nothing to review
- **WHEN** every ADR is ruled and the tracks are read
- **THEN** the document has `"kind": "none"`, standard error is empty, and the exit code is `0`

#### Scenario: A decision to re-read
- **WHEN** the only revised ADR is superseded by `local/ADR-0001-deliver-by-hand`
- **THEN** `kind` is `reread`, and the ADR carries its `revision` and that decision under `supersededBy`

### Requirement: The error document
With `--json`, a failure SHALL leave standard output empty and write to standard error one JSON document `{ "error": { "code", "message", "docs" } }`. `code` SHALL be the code of the error (see `cli`, *Error codes*) and `docs` the address of its row on the documentation's page on error messages. Both SHALL be `null` for a failure the command did not foresee. A refused command line SHALL carry `E001`.

#### Scenario: A known failure
- **WHEN** `ontrack plan --json` runs in a directory without a `package.json`
- **THEN** the error has `"code": "E101"` and a `docs` address ending with `#e101`, and the exit code is `1`

#### Scenario: A refused command line
- **WHEN** the user runs `ontrack plann --json`
- **THEN** the error has `"code": "E001"` and a message naming `plann`

#### Scenario: An unforeseen failure
- **WHEN** a subcommand throws an error that has no code, under `--json`
- **THEN** the error has `"code": null` and `"docs": null`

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

### Requirement: Schemas derived from their model
Each published schema file MUST be the one derived from the model the command's document is typed by; a published file that differs from the derived one SHALL make the test suite fail.

#### Scenario: A file out of date
- **WHEN** a key is added to the model of a document and `schema/` is not regenerated
- **THEN** the test suite fails, and says to run `npm run schema`

### Requirement: A document names its schema
Every document of `--json`, the error document included, SHALL start with the key `$schema`, whose value is the address of its own published schema: `https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/<name>.schema.json`. That address SHALL be the `$id` of the schema. Each published schema SHALL require the key and fix its value to its own address.

#### Scenario: The plan document
- **WHEN** `ontrack plan --json` runs
- **THEN** the first key of the document is `$schema`, and its value ends with `schema/plan.schema.json`

#### Scenario: The error document
- **WHEN** `ontrack plann --json` runs
- **THEN** the document on standard error carries `$schema`, and its value ends with `schema/error.schema.json`

#### Scenario: The wrong schema
- **WHEN** the output of `ontrack plan --json` is validated against `schema/check.schema.json`
- **THEN** it is invalid on `$schema`

### Requirement: The suggest document
`suggest --json` SHALL print the keys `adrs`, `new` and `prompt`. `adrs` SHALL hold the ADRs the repository holds, as the other documents describe an ADR. `new` SHALL hold the ADRs to import, each as `{ path, title }`. `prompt` SHALL be the text the text form prints. The exit code SHALL be `2`.

#### Scenario: A repository with one ADR
- **WHEN** `ontrack suggest --json` runs where the repository holds one `accepted` ADR and the tracks cannot be read
- **THEN** `adrs` holds that ADR, `new` is `[]`, `prompt` is what `ontrack suggest` prints, and the exit code is `2`

### Requirement: The decide document
`decide --json` SHALL print the keys `adrs`, `new` and `prompt`, as the `suggest` document does: `adrs` SHALL hold the ADRs the repository holds, as the other documents describe an ADR; `new` SHALL hold the ADRs to import, each as `{ path, title }`; `prompt` SHALL be the text the text form prints. The exit code SHALL be `2`.

#### Scenario: A repository with one ADR
- **WHEN** `ontrack decide --json` runs where the repository holds one `accepted` ADR and the tracks cannot be read
- **THEN** `adrs` holds that ADR, `new` is `[]`, `prompt` is what `ontrack decide` prints, and the exit code is `2`

### Requirement: The plan shared entries
`plan --json` SHALL print the key `shared`: one `{ "key", "refs" }` per trait key `plan` reports as shared, sorted by key, `refs` sorted. It SHALL NOT change `pending`.

#### Scenario: Two tracks declare forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` both declare `forge.vendor`
- **THEN** the document has `"shared": [{ "key": "forge.vendor", "refs": ["engineering/ADR-0011-forge", "platform/ADR-0004-forge"] }]`

### Requirement: The only output contract
The `--json` documents and their published schemas SHALL be the only output of ontrack that a script may depend on across minor versions. The text form of a command and the text of a prompt are for people and coding agents: a minor version MAY change them. The commands reference SHALL say so on its JSON output page.

#### Scenario: A script reads plan
- **WHEN** a reader looks for what to parse in the output of `ontrack plan`
- **THEN** `docs/commands/json-output.md` sends them to `ontrack --json plan` and its schema
- **AND** no page of the commands reference calls the text output a contract

#### Scenario: The text form changes in a minor version
- **WHEN** a minor version changes a line of the text output of `ontrack check` and leaves `ontrack --json check` unchanged
- **THEN** the change is not breaking

### Requirement: The carried entries
In `plan --json`, a `carried` ADR SHALL carry `revision` as a `revised` one does, and `check` as `{ "from", "to" }` when its check lines differ, `null` otherwise. In `apply --json`, its action SHALL have the kind `carried`, `from` set to `null`, and it SHALL NOT count in `next.revised`.

#### Scenario: A carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, with the track's check line and instructions
- **THEN** its entry has `"category": "carried"`, `"status": "accepted"`, `"revision": { "from": 1, "to": 2 }`, `"check": null` and `"instructions": null`, and `pending` is `false`

#### Scenario: The apply action
- **WHEN** `ontrack apply --json` carries `ADR-0006-commits` over
- **THEN** `actions` holds one entry of kind `carried`, from `null` to its copy, and `next` is `{ "proposed": 0, "revised": 0, "reread": 0 }`

### Requirement: The invalid YAML entries
In `plan --json` and `apply --json`, an ADR SHALL hold `invalidYaml`: for an `accepted` `revised` ADR whose trait keys decide the category, one `{ "path", "error" }` per copy whose frontmatter is not valid YAML, as `plan` prints them; an empty list otherwise.

#### Scenario: An unquoted check line
- **WHEN** an accepted revised ADR's local copy is not valid YAML
- **THEN** its entry has `"invalidYaml": [{ "path": "docs/adr/trivoallan/ADR-0006-commits.md", "error": "Nested mappings are not allowed in compact mappings (line 4, column 8)" }]`

#### Scenario: A carried ADR
- **WHEN** an ADR is `carried`
- **THEN** its entry has `"invalidYaml": []`

### Requirement: The init document
`init --json` SHALL print the keys `dryRun`, `name`, `namespace`, `files` and `next`. `files` SHALL hold `package.json`, `adr/` and `README.md`, in that order, each as `{ path, action }`, the action being `created`, `updated` or `unchanged`. `next` SHALL be the next step the text form writes on standard error. The exit code SHALL be `0`.

#### Scenario: A dry run in an empty directory
- **WHEN** `ontrack --json init --track --dry-run` runs in an empty directory `product`
- **THEN** `name` and `namespace` are `product`, every action is `created`, `dryRun` is `true`, and standard error is empty

### Requirement: The plan reread entries
`plan --json` SHALL print the key `reread`: one `{ "ref", "supersedes" }` per decision `plan` reports as to re-read, in the same order; an empty list when there is none.

#### Scenario: A superseded ADR is revised
- **WHEN** `trivoallan/ADR-0012-delivery` is revised, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** the document has `"reread": [{ "ref": "local/ADR-0001-deliver-by-hand", "supersedes": "trivoallan/ADR-0012-delivery" }]`, and `pending` is `true`

### Requirement: The available entries
In the documents of `plan` and `apply`, an `available` ADR SHALL have `"category": "available"` and `"status": null`, whether or not `--all` is given. It SHALL NOT make `pending` true.

#### Scenario: An available ADR
- **WHEN** on-demand track `platform` ships `A.md` as `proposed`, the repository has no copy, and nothing else is pending
- **THEN** the entry of `A` in `plan --json` has `"category": "available"` and `"status": null`, and the document has `"pending": false`

### Requirement: The domains in the plan document
In the documents of `plan` and `apply`, the `domain` of an ADR SHALL be the one the track's copy declares, whatever the ADR's category, and `null` when it declares none or for a `removed` ADR. The `domains` of a track SHALL be those its ADRs declare, sorted, and its `unknownDomains` those the repository subscribes to that none declares. An entry in `unknownDomains` SHALL make `pending` true.

#### Scenario: A misspelled domain
- **WHEN** the repository subscribes to `qualty`, and the ADRs of track `platform` declare `quality` and `security`
- **THEN** the track has `"domains": ["quality", "security"]` and `"unknownDomains": ["qualty"]`, and the document has `"pending": true`

#### Scenario: An available ADR with a domain
- **WHEN** `A.md` is `available` and its track's copy holds `domain: quality`
- **THEN** its entry has `"category": "available"` and `"domain": "quality"`

### Requirement: The add document
`add --json` SHALL print the keys `adr`, `result`, `required`, `agents` and `pending`. `adr` SHALL describe the ADR as the other documents describe one under `docs/adr/`, with the status of the repository's copy. `result` SHALL be `imported`, or `held` when the repository already had a copy. `agents` SHALL hold the lines on `AGENTS.md`.

#### Scenario: An import
- **WHEN** `ontrack --json add platform ADR-0006` imports a `proposed` ADR and updates the block
- **THEN** `adr.ref` is `platform/ADR-0006-commits`, `adr.status` is `proposed`, `result` is `imported`, `agents` is `["AGENTS.md: instructions block updated"]`, and `pending` is `false`

#### Scenario: An ADR already held
- **WHEN** the repository holds that ADR as `rejected`, and the instructions block is up to date
- **THEN** `result` is `held`, `adr.status` is `rejected`, `agents` is `[]`, and the exit code is `0`

### Requirement: The requirements in the plan document
In the documents of `plan` and `apply`, an ADR SHALL hold `requires`, the ADRs its track's copy requires, each by its file name without `.md`, and `unknownRequires`, the unknown entries as written; both empty for a `removed` ADR. It SHALL hold `requiredBy`: for a `new` ADR that only a requirement selects, the file name without `.md` of the ADR that requires it, and `null` otherwise. An entry in `unknownRequires` SHALL NOT change `pending`.

#### Scenario: A requirement and an unknown entry
- **WHEN** `A.md` holds `requires: [B, ADR-0099]`, and the track ships `B.md` and no `ADR-0099`
- **THEN** the entry of `A` has `"requires": ["B"]` and `"unknownRequires": ["ADR-0099"]`

### Requirement: The plan rejectedRequired entries
`plan --json` SHALL print the key `rejectedRequired`: one `{ "ref", "requiredBy" }` per pair `plan` reports as a rejected ADR that a decision requires, in the same order; an empty list when there is none. It SHALL NOT change `pending`.

#### Scenario: Rejected, and required by an accepted ADR
- **WHEN** `platform/A` is `accepted` and requires `B`, and `platform/B` is `rejected`
- **THEN** the document has `"rejectedRequired": [{ "ref": "platform/B", "requiredBy": "platform/A" }]`

### Requirement: The required ADRs in the add document
The `required` of `add --json` SHALL hold the ADRs imported because the named one requires them (see `add`), described as `adr` is, each with `requiredBy`, the reference of the ADR that requires it. It SHALL be empty for `held`.

#### Scenario: One required ADR
- **WHEN** `ADR-0001-a` requires `ADR-0002-b`, the repository holds neither, and `ontrack --json add platform ADR-0001-a` runs
- **THEN** `required` holds one entry, whose `ref` is `platform/ADR-0002-b` and whose `requiredBy` is `platform/ADR-0001-a`

### Requirement: The changes entries
In `plan --json` and `apply --json`, an ADR of a track SHALL hold `changes`: for a `carried` ADR, one `{ "revision", "note" }` per revision line `plan` prints, `note` being the text of the track's item, or `null` when the track does not describe the revision; an empty list otherwise.

#### Scenario: A carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 3, and the track's copy holds only `- Revision 2: a new recommendation.`
- **THEN** its entry has `"changes": [{ "revision": 2, "note": "a new recommendation." }, { "revision": 3, "note": null }]`

#### Scenario: Another category
- **WHEN** an ADR is `revised`
- **THEN** its entry has `"changes": []`

#### Scenario: Once applied
- **WHEN** `ontrack apply --json` carries an ADR over
- **THEN** its action holds the entries, and the same ADR under `remaining` has `"changes": []`

### Requirement: The rule again entries
In `plan --json` and `apply --json`, an ADR of a track SHALL hold `ruleAgain`: for an `accepted` `revised` ADR, the revisions after the local one that ask for a new ruling, in order; an empty list otherwise. It SHALL hold `invalidRuleAgain`, the invalid entries of the key as text, whatever the category; they SHALL NOT themselves change `pending`.

#### Scenario: A revision that asks for a new ruling
- **WHEN** an `accepted` ADR is ruled on revision 1, and the track ships `revision: 4` and `rule_again: [2, 3]`
- **THEN** its entry has `"category": "revised"`, `"ruleAgain": [2, 3]` and `"invalidRuleAgain": []`, and `pending` is `true`

#### Scenario: An invalid entry
- **WHEN** an ADR is `unchanged` and the track's copy holds `rule_again: two`
- **THEN** its entry has `"ruleAgain": []` and `"invalidRuleAgain": ["two"]`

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
