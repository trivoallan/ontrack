## ADDED Requirements

### Requirement: Frontmatter keys inline
The format paragraph SHALL name the frontmatter keys ontrack reads with their shape, and keep the link to their page.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` prints the format paragraph
- **THEN** it names `title`, `status`, `supersedes`, `traits`, `check` and `instructions` with their shape

### Requirement: An ADR with no check
Step 7 SHALL say that, without a check, `npx ontrack check` lists the ADR as unchecked, which is fine.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 says that an unchecked ADR is fine
