## ADDED Requirements

### Requirement: A check line written as valid YAML
Step 5 SHALL say to write the `check:` value as valid YAML on one line: when the command holds `: ` or starts with a quote, wrap it in the quotes it does not contain, or move it into a script.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 says to quote a `check:` value that holds `: `
