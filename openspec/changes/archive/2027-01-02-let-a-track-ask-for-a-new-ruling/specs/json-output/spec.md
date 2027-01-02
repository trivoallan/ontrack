## MODIFIED Requirements

### Requirement: The invalid YAML entries
In `plan --json` and `apply --json`, an ADR SHALL hold `invalidYaml`: for an `accepted` `revised` ADR whose trait keys decide the category, one `{ "path", "error" }` per copy whose frontmatter is not valid YAML, as `plan` prints them; an empty list otherwise.

#### Scenario: An unquoted check line
- **WHEN** an accepted revised ADR's local copy is not valid YAML
- **THEN** its entry has `"invalidYaml": [{ "path": "docs/adr/trivoallan/ADR-0006-commits.md", "error": "Nested mappings are not allowed in compact mappings (line 4, column 8)" }]`

#### Scenario: A carried ADR
- **WHEN** an ADR is `carried`
- **THEN** its entry has `"invalidYaml": []`

## ADDED Requirements

### Requirement: The rule again entries
In `plan --json` and `apply --json`, an ADR of a track SHALL hold `ruleAgain`: for an `accepted` `revised` ADR, the revisions after the local one that ask for a new ruling, in order; an empty list otherwise. It SHALL hold `invalidRuleAgain`, the invalid entries of the key as text, whatever the category; they SHALL NOT themselves change `pending`.

#### Scenario: A revision that asks for a new ruling
- **WHEN** an `accepted` ADR is ruled on revision 1, and the track ships `revision: 4` and `rule_again: [2, 3]`
- **THEN** its entry has `"category": "revised"`, `"ruleAgain": [2, 3]` and `"invalidRuleAgain": []`, and `pending` is `true`

#### Scenario: An invalid entry
- **WHEN** an ADR is `unchanged` and the track's copy holds `rule_again: two`
- **THEN** its entry has `"ruleAgain": []` and `"invalidRuleAgain": ["two"]`
