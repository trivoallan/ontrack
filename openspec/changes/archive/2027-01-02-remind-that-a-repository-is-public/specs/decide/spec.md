## ADDED Requirements

### Requirement: Reminder in a public repository
When the repository's package.json declares `"visibility": "public"` under its `ontrack` key, the prompt SHALL hold, after its steps, the reminder of the `review` prompts, with the same text. When the repository declares `private`, no visibility or an unknown value, the prompt SHALL hold no reminder.

#### Scenario: Public repository
- **WHEN** the repository declares `public` and `ontrack decide` prints its prompt
- **THEN** the prompt holds the same reminder as `ontrack review`, before the line on the exit code

#### Scenario: Private, undeclared or unknown
- **WHEN** the repository declares `private`, nothing, or `internal`
- **THEN** the prompt is the same in the three cases, and holds no reminder

## MODIFIED Requirements

### Requirement: Fixed decision text
The prompt MUST NOT name a convention, a tool or a value specific to a repository: it is fixed text plus paths, titles and statuses. The reminder for a public repository is fixed text too.

#### Scenario: Same text apart from the lists
- **WHEN** the prompts `ontrack decide` prints for two repositories that declare the same visibility are compared, with their lists of ADRs removed
- **THEN** they are identical
