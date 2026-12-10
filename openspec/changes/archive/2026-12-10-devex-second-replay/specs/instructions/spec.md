## ADDED Requirements

### Requirement: Short form explained in the block
Where the instructions block names the package, its first paragraph SHALL end with a sentence saying that the prompts ontrack prints, where the project installs it, say `npx ontrack`, which runs the same command.

#### Scenario: A repository other than ontrack
- **WHEN** `ontrack instructions` prints the block outside the ontrack repository
- **THEN** every command names the package, and the first paragraph ends with that sentence
