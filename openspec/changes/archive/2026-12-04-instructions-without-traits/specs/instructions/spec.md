## MODIFIED Requirements

### Requirement: Output contract
The output SHALL follow the contract in the commands reference, `docs/commands.md`, as lines, in this order:
1. the block opening (see "Block opening");
2. one section per ADR in force carrying decided traits or instructions (see "Decided ADR sections");
3. the pending ADRs (see "Not yet decided list");
4. `<!-- ontrack:end -->`.

On success the exit code SHALL be `0`.

#### Scenario: One decided, one pending
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) is `accepted` with the traits block `commits:`, `  scopes: [api, cli, docs]`, `  tool: commitlint`, and `trivoallan/ADR-0002-localization` (title `Localization`) is `proposed`
- **THEN** the output is the example of the commands reference, `docs/commands.md`, byte for byte
- **AND** the exit code is `0`

### Requirement: Decided ADR sections
For each ADR in force carrying decided traits or instructions (see "Instructions read"), sorted by reference, the output SHALL hold `### <title> (<reference>)` and an empty line. When the ADR carries decided traits, they SHALL follow: a line holding three backticks followed by `yaml`, the traits block, a line holding three backticks, then an empty line. An ADR without decided traits SHALL have no such lines. The title is read as in `adr-revision`; without one, the heading is the reference alone.

#### Scenario: Decided ADR without a title
- **WHEN** `local/ADR-0001-release` is `accepted` with decided traits, and has neither a `title:` key nor a `# ` heading
- **THEN** its section starts with `### local/ADR-0001-release`

### Requirement: Instructions in a section
When a section's ADR has instructions (see "Instructions read"), they SHALL follow its traits block, or its heading and the empty line under it when it carries no decided traits, in order, as one line `- <instruction>` each, then an empty line.

#### Scenario: Decided ADR with instructions
- **WHEN** `engineering/ADR-0002-localization` (title `Localization`) is `accepted` with the traits block `localization:`, `  language:`, `    documentation: french`, and two instructions `Write documentation in French from the first draft.` and `Restate the idea, do not follow the source sentence.`
- **THEN** its section is `### Localization (engineering/ADR-0002-localization)`, an empty line, the fenced traits block, an empty line, `- Write documentation in French from the first draft.`, `- Restate the idea, do not follow the source sentence.`, then an empty line

#### Scenario: Instructions without decided traits
- **WHEN** `local/ADR-0030-dev-dependencies` (title `Dev dependencies`) is `accepted`, holds the instruction `Keep ontrack in devDependencies.` and no `traits:` line
- **THEN** its section is `### Dev dependencies (local/ADR-0030-dev-dependencies)`, an empty line, `- Keep ontrack in devDependencies.`, then an empty line, with no fenced block
- **AND** it takes no part in trait conflicts
