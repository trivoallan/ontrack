## ADDED Requirements

### Requirement: The invalid YAML entries
In `plan --json` and `apply --json`, an ADR SHALL hold `invalidYaml`: for an `accepted` `revised` ADR, one `{ "path", "error" }` per copy whose frontmatter is not valid YAML, as `plan` prints them; an empty list otherwise.

#### Scenario: An unquoted check line
- **WHEN** an accepted revised ADR's local copy is not valid YAML
- **THEN** its entry has `"invalidYaml": [{ "path": "docs/adr/trivoallan/ADR-0006-commits.md", "error": "Nested mappings are not allowed in compact mappings (line 4, column 8)" }]`

#### Scenario: A carried ADR
- **WHEN** an ADR is `carried`
- **THEN** its entry has `"invalidYaml": []`
