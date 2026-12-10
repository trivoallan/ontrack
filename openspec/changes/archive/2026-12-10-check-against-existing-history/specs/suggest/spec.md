## ADDED Requirements

### Requirement: A check against existing history
Step 5 SHALL say that a check verifies the decision from now on: when files or history the repository already holds would fail it, the agent says so with the proposal and lets the user choose to fix them, narrow the check, or record none, and never pins a commit hash in it.

#### Scenario: The repository already fails the check
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 says that a check verifies the decision from now on, that what fails it goes to the user to fix, narrow the check, or record none, and that a check never pins a commit hash
