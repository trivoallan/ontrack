## MODIFIED Requirements

### Requirement: New ADRs found
A new ADR is one the `plan` capability reports as `new`: its track ships it and the repository holds no copy of it. An `available` ADR is not one. `ontrack review` SHALL find the new ADRs by reading the tracks, as `plan` does: when the tracks cannot be read, it finds no new ADR and reports no error.

#### Scenario: Only available ADRs
- **WHEN** `ontrack review` runs on a repository whose only track is on-demand, with `available` ADRs and no copy
- **THEN** it prints no prompt, says on standard error that nothing is to review, and exits with `0`

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a repository without `package.json`, with one `proposed` ADR
- **THEN** it prints the sequence prompt for that ADR
