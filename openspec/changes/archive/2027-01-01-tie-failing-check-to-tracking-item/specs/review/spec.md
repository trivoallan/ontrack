## ADDED Requirements

### Requirement: Check expected to fail
Before the instruction to ask for the user's agreement, every prompt that proposes a ruling SHALL tell the agent to say whether the ADR's check is expected to fail once the ruling is written, and why. This applies when the ADR would be `accepted` with a `check:` command and the repository does not follow the ruling yet.

#### Scenario: Said before the agreement
- **WHEN** `ontrack review` prints a review prompt in either form, a prompt to rule again or a supersession prompt
- **THEN** the step that presents the proposal tells the agent to say whether the ADR's check is expected to fail
- **AND** that instruction comes before the one to write nothing until the user agrees

### Requirement: Check named by the tracking item
The tracking-items text SHALL tell the agent to name the ADR's `check:` command in the proposed item, when that command fails until the repository follows the ruling.

#### Scenario: Item for a ruling whose check fails
- **WHEN** `ontrack review` prints a review prompt in either form, a prompt to rule again or a supersession prompt
- **THEN** the tracking-items text tells the agent that the item names the ADR's `check:` command when it fails until the repository follows the ruling
