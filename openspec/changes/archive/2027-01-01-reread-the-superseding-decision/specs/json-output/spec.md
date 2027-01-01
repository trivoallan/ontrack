## MODIFIED Requirements

### Requirement: The apply document
`apply --json` SHALL print the keys `dryRun`, `actions`, `links`, `supersedes`, `agents`, `remaining`, `next` and `pending`, whether or not there was anything to apply. An action SHALL hold `kind`, `track`, `adr`, `from` and `to`. `remaining` SHALL be what `plan --json` gives under `tracks` once the actions are done, and `next` the numbers of ADRs left to rule (`proposed`), to rule again (`revised`), and revised but superseded, whose decision is to re-read (`reread`).

#### Scenario: An import
- **WHEN** `ontrack apply --json` imports `B.md` of track `platform`
- **THEN** `actions` holds one entry of kind `imported`, from `node_modules/platform/adr/B.md` to `docs/adr/platform/B.md`, and `next.proposed` is `1`

#### Scenario: Dry run
- **WHEN** `ontrack apply --dry-run --json` runs on the same project
- **THEN** `dryRun` is `true`, `actions` holds the same entry, and no file is written

#### Scenario: Nothing to apply
- **WHEN** every ADR is up to date
- **THEN** `actions` is empty and `remaining` holds the tracks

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

### Requirement: The carried entries
In `plan --json`, a `carried` ADR SHALL carry `revision` as a `revised` one does, and `check` as `{ "from", "to" }` when its check lines differ, `null` otherwise. In `apply --json`, its action SHALL have the kind `carried`, `from` set to `null`, and it SHALL NOT count in `next.revised`.

#### Scenario: A carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, with the track's check line and instructions
- **THEN** its entry has `"category": "carried"`, `"status": "accepted"`, `"revision": { "from": 1, "to": 2 }`, `"check": null` and `"instructions": null`, and `pending` is `false`

#### Scenario: The apply action
- **WHEN** `ontrack apply --json` carries `ADR-0006-commits` over
- **THEN** `actions` holds one entry of kind `carried`, from `null` to its copy, and `next` is `{ "proposed": 0, "revised": 0, "reread": 0 }`

## ADDED Requirements

### Requirement: The plan reread entries
`plan --json` SHALL print the key `reread`: one `{ "ref", "supersedes" }` per decision `plan` reports as to re-read, in the same order; an empty list when there is none.

#### Scenario: A superseded ADR is revised
- **WHEN** `trivoallan/ADR-0012-delivery` is revised, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** the document has `"reread": [{ "ref": "local/ADR-0001-deliver-by-hand", "supersedes": "trivoallan/ADR-0012-delivery" }]`, and `pending` is `true`
