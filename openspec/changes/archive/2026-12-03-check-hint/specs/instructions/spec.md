## MODIFIED Requirements

### Requirement: Block opening
The output SHALL open with `<!-- ontrack:begin -->`, then `## Project instructions (ontrack)`, then an empty line, then the line `When asked to review, rule on or supersede an ADR, run `npx ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx ontrack decide` and follow its output. Before pushing, run `npx ontrack check` and fix what it reports.`, then an empty line.

#### Scenario: Opening lines
- **WHEN** `ontrack instructions` runs on a project with one decided ADR
- **THEN** the output starts with `<!-- ontrack:begin -->`, `## Project instructions (ontrack)`, an empty line, the line naming `review`, `decide` and `check`, then an empty line
