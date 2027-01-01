## MODIFIED Requirements

### Requirement: Next step for revised ADRs
When no ADR is `proposed` and at least one is revised (see the `review` capability), `apply` SHALL write to stderr the count of the revised ADRs to rule again, then the same two `ontrack review` lines. When every revised ADR is superseded, the first line SHALL instead be `next: <n> revised ADR(s) superseded by a decision, to re-read against the revision`.

#### Scenario: Next step for revised ADRs
- **WHEN** no ADR is `proposed` after the run and one `accepted` ADR is `revised`
- **THEN** stderr starts with `next: 1 revised ADR to rule again`, followed by the two `ontrack review` lines, and contains no `check runs` line

#### Scenario: No next step
- **WHEN** no ADR under `docs/adr/` is `proposed` or revised after the run
- **THEN** `apply` writes nothing to stderr

#### Scenario: Next step for a superseded ADR
- **WHEN** no ADR is `proposed` after the run, and the only revised ADR is superseded
- **THEN** stderr starts with `next: 1 revised ADR superseded by a decision, to re-read against the revision`, followed by the two `ontrack review` lines
