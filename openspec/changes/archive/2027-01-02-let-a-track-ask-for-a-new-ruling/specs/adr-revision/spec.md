## ADDED Requirements

### Requirement: Reading the revisions that ask for a new ruling
The revisions that ask for a new ruling SHALL be the entries of the `rule_again:` key of the recognized frontmatter of the track's copy, read as YAML: a flow list, `- ` lines below, or a lone number. An absent or empty key asks for nothing. The key in the repository's copy MUST NOT count, nor the text of the ADR.

#### Scenario: A list
- **WHEN** the track's copy has `revision: 4` and holds `rule_again: [2, 4]`
- **THEN** the revisions 2 and 4 ask for a new ruling

#### Scenario: A list over several lines
- **WHEN** the track's copy has `revision: 3` and holds `rule_again: [2,` followed by the indented line `3]`
- **THEN** the revisions 2 and 3 ask for a new ruling

### Requirement: Invalid entries of rule_again
An entry SHALL be invalid when it is not an integer above `1` and at most the ADR's `revision:`, and a value that is not valid YAML SHALL be one invalid entry, as SHALL each further line that holds the key.

#### Scenario: Invalid entries
- **WHEN** the track's copy has `revision: 3` and holds `rule_again: [1, 2, 4, two]`
- **THEN** the revision 2 asks for a new ruling, and `1`, `4` and `two` are invalid

#### Scenario: The key written twice
- **WHEN** the track's copy has `revision: 3`, and holds `rule_again: [2]` then `rule_again: [3]`
- **THEN** the revision 2 asks for a new ruling, and `rule_again: [3]` is invalid
