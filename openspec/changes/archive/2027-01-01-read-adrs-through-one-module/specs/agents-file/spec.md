## MODIFIED Requirements

### Requirement: A skipped block
The state SHALL be `skipped` when `AGENTS.md` holds a `begin` marker without an `end` after it, an `end` without a `begin` before it, or more than one pair, and when `ontrack instructions` would fail (two decided ADRs sharing a trait key, or traits that are not valid YAML, for instance).

#### Scenario: Two marker pairs
- **WHEN** `AGENTS.md` holds two `<!-- ontrack:begin -->` lines
- **THEN** the state is `skipped`, with a reason naming the markers

#### Scenario: Trait conflict
- **WHEN** two decided ADRs both carry the trait key `commits`
- **THEN** the state is `skipped`, with the same message `ontrack instructions` prints

#### Scenario: Traits that are not valid YAML
- **WHEN** the traits block of an ADR in force is not valid YAML
- **THEN** `plan` and `apply` leave `AGENTS.md` byte-identical, print `AGENTS.md: skipped, ` followed by the message `ontrack instructions` prints, and exit with `2`
