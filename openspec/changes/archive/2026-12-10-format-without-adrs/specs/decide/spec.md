## ADDED Requirements

### Requirement: Format when the repository holds no ADR
When the repository holds no ADR, the prompt SHALL add the paragraph of the `suggest` prompt on the format, with the same text.

#### Scenario: No ADR here
- **WHEN** `ontrack decide` runs in a repository that holds no ADR
- **THEN** the paragraph follows the lists, before step 1
