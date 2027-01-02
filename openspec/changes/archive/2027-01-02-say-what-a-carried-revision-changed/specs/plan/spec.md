## ADDED Requirements

### Requirement: Revision lines after a carried ADR line
Step 3 SHALL end, after a `carried` ADR's line, with one line per revision after the repository's, up to the track's, in order: four spaces, `revision <N>: ` and the text of the track's `Revision <N>:` item, or `the track does not describe it` when its copy has no such item. The items are read as in the prompt `review` prints to rule the ADR again. No other category has these lines, and they MUST NOT change the exit code.

#### Scenario: Revisions described and not
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 4, and the track's copy has an item for the revisions 1, 2, 4 and 5
- **THEN** the output is `test/fixtures/plan/carried.txt`, byte for byte, and the exit code is `0`

#### Scenario: Check line first
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, the track adds `check: exit 1` and describes no revision
- **THEN** its ADR line is followed by `    + check: exit 1`, then `    revision 2: the track does not describe it`

#### Scenario: Revised ADR
- **WHEN** an ADR is `revised` and the track's copy has an item for its new revision
- **THEN** `plan` does not print the item
