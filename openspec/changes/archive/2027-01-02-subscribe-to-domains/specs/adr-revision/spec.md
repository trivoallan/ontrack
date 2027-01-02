## ADDED Requirements

### Requirement: Reading the domain
The domain of an ADR SHALL be the value of the first top-level `domain:` line of its recognized frontmatter, read as `status:` is, without surrounding quotes. It is free text, with a single value. An ADR SHALL have no domain when its frontmatter is unreadable, or when the key is absent or empty.

#### Scenario: A domain of several words
- **WHEN** the frontmatter holds `domain: "Ways of working" # as in the README`
- **THEN** the domain read is `Ways of working`

#### Scenario: An empty domain
- **WHEN** the frontmatter holds `domain:` with no value
- **THEN** the ADR has no domain
