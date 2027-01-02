## ADDED Requirements

### Requirement: What apply would import
After an import, when `apply` would import other ADRs of the track that an entry under `ontrack.import` would leave out, `add` SHALL say so on standard error, before the next step. It SHALL give their number and that entry. It SHALL NOT print it under `--json`, nor change the exit code.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, ships three other ADRs as `proposed`, and `ontrack add platform ADR-0006` runs
- **THEN** standard error says that `apply` would import 3 other ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: Nothing to leave out
- **WHEN** the track is imported on demand, or the only ADRs left are shipped as `accepted` or required by a held one
- **THEN** `add` prints no such line
