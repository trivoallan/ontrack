## ADDED Requirements

### Requirement: Settled state with no track
When `plan` would print only `no track found`, it SHALL add `local: N ADR(s) of this repository, nothing to change` when the repository holds ADRs, and `AGENTS.md: instructions block up to date` when the block is current.

#### Scenario: One ADR recorded and applied
- **WHEN** `ontrack plan` runs with no track, one ADR and an AGENTS.md block in sync
- **THEN** it prints `no track found`, `local: 1 ADR of this repository, nothing to change` and `AGENTS.md: instructions block up to date`, and exits with `0`
