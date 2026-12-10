## ADDED Requirements

### Requirement: Title of the new ADR
Step 7 SHALL ask for the new ADR's title under the frontmatter `title:` key, and say that AGENTS.md and `check` show it as written.

#### Scenario: Title under title:
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 7 holds `its title under \`title:\`, which AGENTS.md and \`check\` show as written`
