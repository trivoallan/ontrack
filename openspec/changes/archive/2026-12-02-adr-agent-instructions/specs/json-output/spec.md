## MODIFIED Requirements

### Requirement: The plan document
`plan --json` SHALL print the keys `tracks`, `unresolved`, `agents` and `pending`. A track SHALL hold `namespace`, `adrs`, `rename` and `migration`; an ADR SHALL hold `name`, `title`, `category`, `status`, `revision`, `check` and `instructions`. `instructions` SHALL be `{ "from", "to" }` when the instructions lines differ for a `check` or `instructions` ADR, each the list of that copy's instructions (empty when it has none), and `null` otherwise. `adrs` SHALL hold every ADR of the track, the unchanged ones too, whether or not `--all` is given. `unresolved` SHALL hold one `{ "ref", "name" }` per `supersedes:` entry that designates no ADR (see `plan`). `pending` SHALL be `true` when the exit code is `2`.

#### Scenario: A revised ADR
- **WHEN** the track ships `A.md` at revision 2 and the repository accepted it at revision 1
- **THEN** its entry has `"category": "revised"`, `"status": "accepted"` and `"revision": { "from": 1, "to": 2 }`

#### Scenario: A rename
- **WHEN** a rename from `docs/adr/old/` is pending for track `engineering`
- **THEN** the track has `"rename": { "from": "docs/adr/old/", "to": "docs/adr/engineering/" }`

#### Scenario: An unresolved supersedes entry
- **WHEN** `local/ADR-0002-new` is accepted with `supersedes: [ADR-0001-old]`, which designates no ADR
- **THEN** `unresolved` is `[{ "ref": "local/ADR-0002-new", "name": "ADR-0001-old" }]`

#### Scenario: Instructions changed upstream
- **WHEN** `ADR-0002-localization` is `instructions`, with the local instruction `A.` and the track's instructions `B.` and `C.`
- **THEN** its entry has `"category": "instructions"`, `"check": null` and `"instructions": { "from": ["A."], "to": ["B.", "C."] }`

### Requirement: The instructions document
`instructions --json` SHALL print the keys `hint`, `decided`, `pending` and `block`. A decided ADR SHALL hold `ref`, `title`, `status`, `path`, `traits`, its YAML as one text, and `instructions`, the list of its instructions (empty when it has none). `block` SHALL be the text `ontrack instructions` prints.

#### Scenario: Block unchanged
- **WHEN** `ontrack instructions --json` and `ontrack instructions` run on the same repository
- **THEN** `block` equals the standard output of the second

#### Scenario: Decided ADR with instructions
- **WHEN** `engineering/ADR-0002-localization` is decided with the instruction `Write in French from the first draft.`
- **THEN** its entry has `"instructions": ["Write in French from the first draft."]`
