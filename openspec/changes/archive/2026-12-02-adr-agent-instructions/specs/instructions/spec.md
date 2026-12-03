## ADDED Requirements

### Requirement: Agent instructions
An ADR's instructions SHALL be read from its recognized frontmatter (see `adr-revision`), and only when the ADR is `accepted`. They SHALL come from a line starting with `instructions:` at column zero.
- When nothing follows the colon but whitespace, the instructions SHALL be the `- ` items on the lines below, at column zero or indented, up to the first non-blank line that is not such an item.
- Each instruction SHALL be the text after `- `, with surrounding whitespace removed, and then with one pair of matching surrounding quotes removed. An empty instruction SHALL be skipped.
- `instructions: []` and an absent key both mean no instruction.
- Any other value on the `instructions:` line MUST be an error with code `E208`, exit code `1`, and a message that names the ADR's file.

Instructions are text for coding agents. They SHALL be copied as written: never templated, never interpreted, and never checked against the traits they mention.

#### Scenario: Instructions of a ruled ADR
- **WHEN** `docs/adr/engineering/ADR-0002-localization.md` is `accepted` with decided traits and the frontmatter lines `instructions:`, `  - Write documentation in the language set by localization.language.documentation from the first draft.`
- **THEN** its instructions are the single sentence `Write documentation in the language set by localization.language.documentation from the first draft.`

#### Scenario: Quoted item
- **WHEN** an instruction line is `  - "Write the glossary's term, never one from its avoid column."`
- **THEN** the instruction is `Write the glossary's term, never one from its avoid column.`

#### Scenario: Proposed ADR
- **WHEN** an ADR is `proposed` and its frontmatter holds instructions
- **THEN** no instruction of it appears in the output

#### Scenario: Inline value
- **WHEN** an `accepted` ADR's frontmatter holds `instructions: Write in French`
- **THEN** the command fails with exit code `1` and an error with code `E208` that names the ADR's file

## MODIFIED Requirements

### Requirement: Output format
The output SHALL follow the contract in the commands reference, `docs/commands.md`, as lines:
1. `<!-- ontrack:begin -->`, then `## Project instructions (ontrack)`, then an empty line, then the line `When asked to review, rule on or supersede an ADR, run `npx ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx ontrack decide` and follow its output.`, then an empty line;
2. for each ADR carrying decided traits, sorted by reference: `### <title> (<reference>)`, an empty line, a line holding three backticks followed by `yaml`, the traits block, a line holding three backticks, then an empty line. The title is read as in `adr-revision`; without one, the heading is the reference alone. When the ADR has instructions (see "Agent instructions"), they SHALL follow, in order, as one line `- <instruction>` each, then an empty line;
3. when at least one ADR is pending: `### Not yet decided`, an empty line, one line `- <title> (<reference>)` per pending ADR sorted by reference, then an empty line;
4. `<!-- ontrack:end -->`.

The output SHALL be the same for the same files, whatever the order the file system lists them in. With no decided and no pending ADR, the block SHALL still be printed, reduced to items 1 and 4. On success the exit code SHALL be `0`.

#### Scenario: One decided, one pending
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) is `accepted` with the traits block `commits:`, `  scopes: [api, cli, docs]`, `  tool: commitlint`, and `trivoallan/ADR-0002-localization` (title `Localization`) is `proposed`
- **THEN** the output is the example of the commands reference, `docs/commands.md`, byte for byte
- **AND** the exit code is `0`

#### Scenario: Nothing decided, nothing pending
- **WHEN** the project has no `docs/adr/` directory
- **THEN** the output is exactly `<!-- ontrack:begin -->`, `## Project instructions (ontrack)`, an empty line, the line naming `review` and `decide`, an empty line and `<!-- ontrack:end -->`
- **AND** the exit code is `0`

#### Scenario: Decided ADR with instructions
- **WHEN** `engineering/ADR-0002-localization` (title `Localization`) is `accepted` with the traits block `localization:`, `  language:`, `    documentation: french`, and two instructions `Write documentation in French from the first draft.` and `Restate the idea, do not follow the source sentence.`
- **THEN** its section is `### Localization (engineering/ADR-0002-localization)`, an empty line, the fenced traits block, an empty line, `- Write documentation in French from the first draft.`, `- Restate the idea, do not follow the source sentence.`, then an empty line

#### Scenario: Instructions without decided traits
- **WHEN** an `accepted` ADR holds instructions and no `traits:` line
- **THEN** it does not appear in the output
