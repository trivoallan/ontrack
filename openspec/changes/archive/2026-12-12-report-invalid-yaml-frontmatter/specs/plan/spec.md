## ADDED Requirements

### Requirement: Invalid YAML lines after a revised ADR line
Step 3 SHALL then hold, after a `revised` ADR's line whose local copy is `accepted`, one line per copy, the local one first, whose frontmatter cannot be parsed as YAML: four spaces, `! `, the copy's path from the project root, `: not valid YAML, trait keys not compared: `, and the parser's message with ` (line <n>, column <m>)`, the line counted in the file. These lines SHALL NOT change the category or the exit code.

#### Scenario: An unquoted check line
- **WHEN** `ADR-0006-commits` is revised from 1 to 2, accepted, and its local copy holds `check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'` on line 4
- **THEN** its ADR line is followed by `    ! docs/adr/trivoallan/ADR-0006-commits.md: not valid YAML, trait keys not compared: Nested mappings are not allowed in compact mappings (line 4, column 8)`

#### Scenario: The same check, quoted
- **WHEN** both copies hold that check line wrapped in double quotes, and the revision changes no trait key
- **THEN** the ADR is `carried` and no `! ` line is printed
