## REMOVED Requirements

### Requirement: Classifying an imported ADR
**Reason**: At 521 characters it stated the order of the classification and what it compares in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the classification does not change.

## ADDED Requirements

### Requirement: Classification order
The system SHALL classify an imported ADR against its upstream copy, in this order:
1. `unreadable` when the imported ADR's frontmatter is unreadable;
2. `undetermined` when the imported ADR has no revision or a revision of `0`, or when the upstream copy has no revision;
3. `stale` when the imported revision is lower than the upstream revision;
4. `up-to-date` otherwise.

#### Scenario: Upstream moved the convention
- **WHEN** the imported ADR has `revision: 1` and the upstream copy has `revision: 2`
- **THEN** the ADR is `stale`

#### Scenario: Revision zero is a flag, not a number
- **WHEN** the imported ADR has `revision: 0` and the upstream copy has `revision: 0`
- **THEN** the ADR is `undetermined`

#### Scenario: No imported revision
- **WHEN** the imported ADR's frontmatter has no `revision:`
- **THEN** the ADR is `undetermined`

#### Scenario: Upstream without revision
- **WHEN** the imported ADR has `revision: 1` and the upstream copy has no `revision:`
- **THEN** the ADR is `undetermined`

#### Scenario: Imported revision ahead of upstream
- **WHEN** the imported ADR has `revision: 3` and the upstream copy has `revision: 2`
- **THEN** the ADR is `up-to-date`

#### Scenario: Unreadable imported ADR
- **WHEN** the imported ADR has no recognizable frontmatter
- **THEN** the ADR is `unreadable`, whatever the upstream copy holds

### Requirement: Only the revision is compared
Only `revision:` SHALL be compared. The files' bytes, the ADR's status, its filled-in fields and its local ruling MUST NOT influence the result.

#### Scenario: Only the local ruling changed
- **WHEN** both copies have `revision: 2`, and the imported one has `status: accepted` and filled-in fields that the upstream copy lacks
- **THEN** the ADR is `up-to-date`
