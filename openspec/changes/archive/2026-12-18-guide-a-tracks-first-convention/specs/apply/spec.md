## ADDED Requirements

### Requirement: Confirm command in the next step
When the plan left after the run has an `undetermined` ADR whose track copy has a revision above `0`, `apply` SHALL write on standard error the confirm lines `plan` writes.

#### Scenario: An undetermined ADR left
- **WHEN** `ontrack apply` leaves `A` undetermined, and the track's copy has `revision: 2`
- **THEN** standard error holds `  npx -p @trivoallan/ontrack ontrack apply --confirm A`
