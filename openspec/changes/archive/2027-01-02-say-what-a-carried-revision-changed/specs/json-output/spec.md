## ADDED Requirements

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
