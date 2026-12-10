## ADDED Requirements

### Requirement: Format when the repository holds no ADR
When the repository holds no ADR, the prompt SHALL add a paragraph after the ADR lists that gives the file name `ADR-NNNN-<slug>.md`, links to the frontmatter keys ontrack reads, and points to a track that rules the format.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` runs in a repository that holds no ADR
- **THEN** the paragraph follows the lists, before step 1

#### Scenario: One ADR here
- **WHEN** the repository holds an ADR
- **THEN** the prompt has no such paragraph
