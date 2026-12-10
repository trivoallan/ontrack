## ADDED Requirements

### Requirement: Exit code explained in the prompt
The prompt SHALL end with a line saying that ontrack exits with `2` after printing it because there is a prompt to follow, not because it failed, in the text form and in the `prompt` of `--json`.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints a prompt
- **THEN** its last line says that the exit code `2` means a prompt to follow, not an error
