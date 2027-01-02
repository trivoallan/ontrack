## ADDED Requirements

### Requirement: Reading the requirements
The requirements of an ADR SHALL be the entries of the `requires:` key of its recognized frontmatter, written as those of `supersedes:` are: a flow list, or `- ` lines below. A lone name on the line SHALL be one entry, and a comment line between two items SHALL be skipped. An ADR SHALL require nothing when its frontmatter is unreadable, or when the key is absent or empty. An entry designates the ADR of the same track whose identifier, or file name without `.md`, it is. It SHALL be unknown when it designates no ADR of the track, or several.

#### Scenario: Two forms
- **WHEN** the track ships `ADR-0006-commits.md` with `adr: ADR-0006`, and another ADR holds `requires: [ADR-0006]` or `requires: [ADR-0006-commits]`
- **THEN** that ADR requires `ADR-0006-commits`

#### Scenario: A reference
- **WHEN** an ADR of the track installed as `platform` holds `requires: [platform/ADR-0006-commits]`
- **THEN** the entry is unknown
