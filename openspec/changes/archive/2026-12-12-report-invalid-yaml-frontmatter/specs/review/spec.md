## ADDED Requirements

### Requirement: Invalid YAML in the prompts to rule again
The prompt to rule one revised ADR again, and the prompt for every revised ADR, SHALL name each copy `plan` reports as not valid YAML, with the parser's message, and ask to fix the repository's copy when it is at fault, often a `check:` value to quote, and to run `npx ontrack review` again before ruling, since the ruling may then carry over. They SHALL say that a track's copy at fault is the track's to fix.

#### Scenario: One revised ADR
- **WHEN** `ontrack review ADR-0007-tests` prints the prompt to rule it again and its local copy is not valid YAML
- **THEN** the prompt names that copy and the parser's message, and asks to fix it and run `npx ontrack review` again

#### Scenario: No invalid copy
- **WHEN** every copy of the revised ADRs is valid YAML
- **THEN** the prompts do not mention YAML
