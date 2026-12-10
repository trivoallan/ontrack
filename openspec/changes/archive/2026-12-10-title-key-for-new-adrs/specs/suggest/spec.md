## ADDED Requirements

### Requirement: Title of a recorded candidate
Step 7 SHALL ask for each new ADR's title under the frontmatter `title:` key, and say that AGENTS.md and `check` show it as written, with the text of the `decide` prompt.

#### Scenario: Title under title:
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 holds `its title under \`title:\`, which AGENTS.md and \`check\` show as written`
