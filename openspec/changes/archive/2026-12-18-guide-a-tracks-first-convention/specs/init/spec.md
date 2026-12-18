## ADDED Requirements

### Requirement: Format of a first convention
The next step SHALL start with the frontmatter of a first convention, `adr/ADR-0001-<slug>.md`, with `adr`, `title`, `status: proposed`, `revision: 1`, `supersedes` and `traits` keys. It SHALL follow with one line per key: `status` is always `proposed`, `revision` is required, `traits` takes one top key per domain with empty values, and `check` is an optional command that reads the ruling from `ONTRACK_TRAITS`.

#### Scenario: Right after init --track
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error shows `status: proposed` and `revision: 1` in a frontmatter
- **AND** it says that a check reads `ONTRACK_TRAITS`, and that `plan` warns when two tracks declare the same trait key
