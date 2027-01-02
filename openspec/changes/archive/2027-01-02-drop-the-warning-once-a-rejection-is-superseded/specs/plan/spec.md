## MODIFIED Requirements

### Requirement: Rejected ADR that a decision requires
After the last track, `plan` SHALL report each `rejected` ADR that a decision in force directly requires, as the track's copy of that decision says: `requires: <n> rejected ADR(s) that an accepted one requires, rule on one of them again`, then one line per pair: two spaces, `rejected` in the 12-character column, two spaces, the reference of the rejected ADR, ` required by `, and the reference of the decision. It SHALL leave out a rejected ADR that a decision of the repository supersedes.

#### Scenario: Rejected, and required by an accepted ADR
- **WHEN** `platform/A` is `accepted` and requires `B`, `platform/B` is `rejected`, and nothing else is pending
- **THEN** the output ends with `requires: 1 rejected ADR that an accepted one requires, rule on one of them again`, then `  rejected      platform/B required by platform/A`, and the exit code is `0`

#### Scenario: The requiring ADR is not a decision
- **WHEN** `platform/A` is `proposed`, or a decision of the repository supersedes it
- **THEN** `plan` prints no such line

#### Scenario: The rejected ADR is superseded
- **WHEN** `platform/A` is `accepted` and requires `B`, `platform/B` is `rejected`, and the `accepted` ADR `local/mine` has `supersedes: [platform/B]`
- **THEN** `plan` prints no such line, and `rejectedRequired` is empty in `plan --json`

#### Scenario: The superseding ADR is only proposed
- **WHEN** the ADR that supersedes `platform/B` is `proposed`
- **THEN** `plan` prints the line on `platform/B`
