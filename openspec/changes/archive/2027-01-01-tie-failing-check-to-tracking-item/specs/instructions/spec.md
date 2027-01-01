## MODIFIED Requirements

### Requirement: Block opening
The output SHALL open with `<!-- ontrack:begin -->`, then `## Project instructions (ontrack)`, an empty line, one line that says when to run `review`, `decide`, `suggest` and `check`, then an empty line. Each command in that line SHALL be written `npx -p @trivoallan/ontrack ontrack <command>`, or `npx ontrack <command>` in the repository of `@trivoallan/ontrack` itself.

#### Scenario: Opening lines
- **WHEN** `ontrack instructions` runs on a project with one decided ADR
- **THEN** the output starts with `<!-- ontrack:begin -->`, `## Project instructions (ontrack)`, an empty line, the line naming `review`, `decide`, `suggest` and `check`, then an empty line

#### Scenario: The line that names the commands
- **WHEN** `ontrack instructions` runs outside the repository of `@trivoallan/ontrack`
- **THEN** that line is ``When asked to review, rule on or supersede an ADR, run `npx -p @trivoallan/ontrack ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx -p @trivoallan/ontrack ontrack decide` and follow its output. When asked which decisions were never recorded, run `npx -p @trivoallan/ontrack ontrack suggest` and follow its output. Before pushing, run `npx -p @trivoallan/ontrack ontrack check` and fix what it reports, except a failure your change did not cause and that an open tracking item, labelled `ontrack`, already covers: cite that item and leave the fix to it.``

#### Scenario: A failure an open tracking item covers
- **WHEN** `ontrack instructions` runs on a project with one decided ADR
- **THEN** that line tells the agent to fix what `check` reports, except a failure its change did not cause and that an open tracking item labelled `ontrack` already covers
- **AND** it tells the agent to cite that item and leave the fix to it
