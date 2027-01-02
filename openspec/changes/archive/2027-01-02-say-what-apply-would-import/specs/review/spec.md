## ADDED Requirements

### Requirement: Reminder of what apply would import
Every `review` prompt except the import prompt SHALL hold, after its steps, a reminder when `apply` would import ADRs that an entry under `ontrack.import` would leave out. The reminder SHALL give their number for each track and that entry, and have the agent tell the user and ask before it runs `apply`. Otherwise the prompt SHALL hold no such reminder.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, the repository holds `ADR-0006` only, two others are `proposed` in the track, and `ontrack review ADR-0006` runs
- **THEN** the prompt says that `apply` would also import 2 ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: A track imported on demand
- **WHEN** `platform` has an entry under `ontrack.import`
- **THEN** the prompt holds no such reminder
