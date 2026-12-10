## ADDED Requirements

### Requirement: Steps without rules
When the repository holds no ADR, step 1 SHALL ask to read AGENTS.md when there is one and the format above, and step 7 SHALL ask for the new ADR in the format above, without naming the repository's rules.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` runs in a repository that holds no ADR
- **THEN** steps 1 and 7 refer to the format above, and the prompt names no rules of the repository

#### Scenario: One ADR here
- **WHEN** the repository holds an ADR
- **THEN** steps 1 and 7 name the repository's rules, as before

### Requirement: Body and slug of the format
The format paragraph SHALL say that `<slug>` is the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens, and that the body gives the context, the decision and the alternative it rules out, and its consequences.

#### Scenario: A title with accents
- **WHEN** `ontrack suggest` prints the format paragraph
- **THEN** it says how to write `<slug>` for accented letters and what the body gives
