## MODIFIED Requirements

### Requirement: The plan instructions entry
`instructions` SHALL be `{ "from", "to" }` when the instructions lines differ for a `check`, `instructions`, `revised` or `carried` ADR, each the list of that copy's instructions (empty when it has none), and `null` otherwise.

#### Scenario: Instructions changed upstream
- **WHEN** `ADR-0002-localization` is `instructions`, with the local instruction `A.` and the track's instructions `B.` and `C.`
- **THEN** its entry has `"category": "instructions"`, `"check": null` and `"instructions": { "from": ["A."], "to": ["B.", "C."] }`

#### Scenario: Instructions of a revised ADR
- **WHEN** `ADR-0006-commits` is `revised` from revision 1 to 2, with no local instruction and the track's instruction `B.`
- **THEN** its entry has `"category": "revised"`, `"check": null` and `"instructions": { "from": [], "to": ["B."] }`

## ADDED Requirements

### Requirement: The carried entries
In `plan --json`, a `carried` ADR SHALL carry `revision` as a `revised` one does, and `check` as `{ "from", "to" }` when its check lines differ, `null` otherwise. In `apply --json`, its action SHALL have the kind `carried`, `from` set to `null`, and it SHALL NOT count in `next.revised`.

#### Scenario: A carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, with the track's check line and instructions
- **THEN** its entry has `"category": "carried"`, `"status": "accepted"`, `"revision": { "from": 1, "to": 2 }`, `"check": null` and `"instructions": null`, and `pending` is `false`

#### Scenario: The apply action
- **WHEN** `ontrack apply --json` carries `ADR-0006-commits` over
- **THEN** `actions` holds one entry of kind `carried`, from `null` to its copy, and `next` is `{ "proposed": 0, "revised": 0 }`
