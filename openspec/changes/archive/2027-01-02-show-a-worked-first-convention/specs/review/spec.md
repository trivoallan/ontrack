## ADDED Requirements

### Requirement: Where the recommended values are
The prompt for a `proposed` ADR and the sequence prompt SHALL say that the Decision section of an ADR gives the values its track recommends, and SHALL NOT suggest that its frontmatter holds them.

#### Scenario: One ADR or several
- **WHEN** `ontrack review` prints the prompt for one `proposed` ADR, or for several
- **THEN** it says that the Decision section gives the values the track recommends
