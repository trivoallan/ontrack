## MODIFIED Requirements

### Requirement: The plan instructions entry
`instructions` SHALL be `{ "from", "to" }` when the instructions lines differ for a `check`, `instructions` or `revised` ADR, each the list of that copy's instructions (empty when it has none), and `null` otherwise.

#### Scenario: Instructions changed upstream
- **WHEN** `ADR-0002-localization` is `instructions`, with the local instruction `A.` and the track's instructions `B.` and `C.`
- **THEN** its entry has `"category": "instructions"`, `"check": null` and `"instructions": { "from": ["A."], "to": ["B.", "C."] }`

#### Scenario: Instructions of a revised ADR
- **WHEN** `ADR-0006-commits` is `revised` from revision 1 to 2, with no local instruction and the track's instruction `B.`
- **THEN** its entry has `"category": "revised"`, `"check": null` and `"instructions": { "from": [], "to": ["B."] }`
