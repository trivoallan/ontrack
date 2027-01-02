# instructions Specification

## Purpose

`ontrack instructions` gathers the traits a repository has decided in its ADRs into a single block for coding agents, ready to paste into `AGENTS.md`, and lists the ADRs still waiting for a ruling.

## Requirements

### Requirement: Read-only and offline
`ontrack instructions` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` only. It needs no `package.json` and no `node_modules`.

#### Scenario: Tree unchanged
- **WHEN** `ontrack instructions` runs on a repository with decided and pending ADRs
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

### Requirement: ADR files read
The ADRs SHALL be the `*.md` files placed directly in each subdirectory `docs/adr/<namespace>/`, referred to as `<namespace>/<file name without .md>`. The repository's own ADRs are those of `docs/adr/local/`. Deeper files are ignored. Without a `docs/adr/` directory, there is no ADR. An ADR whose frontmatter is unreadable (see `adr-revision`) is ignored.

#### Scenario: Imported and own ADRs
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` and `docs/adr/local/ADR-0010-release.md` exist
- **THEN** they are referred to as `trivoallan/ADR-0006-commits` and `local/ADR-0010-release`

#### Scenario: Shipped ADRs are not read
- **WHEN** track `trivoallan` ships `ADR-0006-commits.md` in `node_modules` and the repository has no copy of it
- **THEN** that ADR appears nowhere in the output

### Requirement: Own ADRs in the historical layout
The `*.md` files placed directly in `docs/adr/` are own ADRs in a historical layout: they SHALL still be read, and referred to as `local/<file name without .md>`.

#### Scenario: Own ADR in the historical layout
- **WHEN** `docs/adr/ADR-0010-release.md` exists and `docs/adr/local/` does not
- **THEN** it is referred to as `local/ADR-0010-release`

### Requirement: An own ADR in both layouts
When the same file name exists both directly in `docs/adr/` and in `docs/adr/local/`, the command SHALL fail with an error on standard error that names both paths, and exit with code `1`.

#### Scenario: Same file name in both places
- **WHEN** `docs/adr/ADR-0010-release.md` and `docs/adr/local/ADR-0010-release.md` both exist
- **THEN** standard error names both paths and the exit code is `1`

### Requirement: ADR status
An ADR's status SHALL be the value of its frontmatter `status:` key, with a trailing `# comment` removed.

#### Scenario: Status with a comment
- **WHEN** an ADR's frontmatter holds `status: accepted # ruled in review` and a `traits:` block
- **THEN** the ADR is `accepted`, and its traits are printed

### Requirement: Supersedes entries
An ADR's identifier SHALL be its frontmatter `adr:` value, or its file name without `.md` when it has none. The entries of `supersedes:` SHALL be written as a flow list (`[A, B]`) or as `- A` lines below, blank lines allowed, with a trailing `# comment` removed from each. A plain name matches ADRs in the superseding ADR's own directory by identifier; `<namespace>/<name>` matches in `docs/adr/<namespace>/`, and `local/<name>` in `docs/adr/`.

#### Scenario: Superseded across namespaces
- **WHEN** `local/ADR-0012-commits` is `accepted` with `supersedes: [trivoallan/ADR-0006]`, and `docs/adr/trivoallan/ADR-0006-commits.md` has `adr: ADR-0006` and is `accepted`
- **THEN** only `local/ADR-0012-commits` contributes its traits

#### Scenario: An item with a comment
- **WHEN** an `accepted` ADR holds `supersedes:` and, below, `  - ADR-0006 # the old rule`
- **THEN** it supersedes the ADR of its directory identified by `ADR-0006`

### Requirement: Superseded ADRs
An `accepted` ADR SHALL supersede every ADR named in its `supersedes:` key. A superseded ADR carries no decision.

#### Scenario: A proposed ADR supersedes nothing
- **WHEN** `local/ADR-0012-commits` is `proposed` with `supersedes: [trivoallan/ADR-0006]`
- **THEN** `trivoallan/ADR-0006-commits` still contributes its traits

### Requirement: ADRs carrying decided traits
An ADR SHALL carry decided traits when it is `accepted`, is not superseded, and its frontmatter has a `traits:` line at column zero followed by at least one indented, non-blank line. `traits: {}` declares no trait.

#### Scenario: Accepted without traits
- **WHEN** an `accepted` ADR has no `traits:` line
- **THEN** it does not appear in the output

#### Scenario: Rejected ADR
- **WHEN** an ADR is `rejected`
- **THEN** it does not appear in the output, whatever its frontmatter holds

### Requirement: The traits block
The traits block SHALL be the indented lines that follow the `traits:` line, up to the first non-blank line that is not indented, with trailing blank lines removed and the first line's indentation removed from every line. The values are copied as written and never interpreted.

#### Scenario: Ruled governance ADR
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` is `accepted` with `traits:`, `  commits:`, `    scopes: [api, cli, docs]`, `    tool: commitlint`
- **THEN** its traits block is `commits:`, `  scopes: [api, cli, docs]`, `  tool: commitlint`

### Requirement: A value on the traits line
Any value on the `traits:` line itself other than `{}` MUST be an error, with exit code `1`, that names the ADR's file.

#### Scenario: Inline traits
- **WHEN** an `accepted` ADR's frontmatter holds `traits: {commits: {tool: commitlint}}`
- **THEN** the command fails with exit code `1` and an error that names the ADR's file

### Requirement: Pending decisions
An ADR whose status is `proposed` SHALL be listed as not yet decided, whatever its `traits:` block holds. ADRs with any other status SHALL be ignored.

#### Scenario: Shipped and not ruled yet
- **WHEN** `docs/adr/trivoallan/ADR-0002-localization.md` is `proposed` with empty trait keys
- **THEN** it is listed under "Not yet decided", and its traits are not printed

### Requirement: Trait key paths
A trait key SHALL be identified by its path: the keys of the mappings a YAML parser reads in the traits block, each joined with `.` to the keys it is nested under (for example `architecture.pattern`). A key that holds a `.` SHALL be written between double quotes in the path. Keys inside a list or a text are not trait keys. A leaf is a path with no key nested under it.

#### Scenario: A nested path
- **WHEN** two decided ADRs both hold the traits block `localization:`, `  language:`, `    documentation: french`
- **THEN** standard error names `localization.language.documentation`

#### Scenario: A quoted key
- **WHEN** one decided ADR declares `"commits": one` and another declares `commits: two`
- **THEN** the command fails with exit code `1`, and standard error names `commits`

#### Scenario: A text that looks like a key
- **WHEN** one decided ADR gives the key `a` a block text that holds the line `tool: see below`, and another declares `a.scope`
- **THEN** the command fails with exit code `1`, and standard error names `a`

#### Scenario: A flow mapping
- **WHEN** one decided ADR declares `commits: { tool: commitlint }` and another declares `commits.scopes`
- **THEN** there is no conflict, and both ADRs are printed

### Requirement: Two ADRs deciding one key
Two ADRs carrying decided traits SHALL conflict when a leaf of one is a path of the other: both decide the same key, or one gives a value to a key under which the other nests keys. Sharing a parent key alone is not a conflict.

#### Scenario: One parent key, different subkeys
- **WHEN** one decided ADR declares `architecture.pattern` and another declares `architecture.document`
- **THEN** there is no conflict, and both ADRs are printed

#### Scenario: A value where the other nests keys
- **WHEN** one decided ADR declares `architecture: hexagonal` and another declares `architecture.document`
- **THEN** the command fails with exit code `1`, and standard error names `architecture`

### Requirement: A trait conflict fails
On a conflict, `ontrack instructions` MUST fail with exit code `1`. Standard error names the conflicting path and both ADRs, and says that superseding one of them settles the conflict. Standard output stays empty.

#### Scenario: Two decided ADRs, one key
- **WHEN** `trivoallan/ADR-0006-commits` and `local/ADR-0012-commits` are both `accepted`, not superseded, and both declare `commits.tool`
- **THEN** standard error names `commits.tool`, `local/ADR-0012-commits`, `trivoallan/ADR-0006-commits` and `supersedes`
- **AND** standard output is empty and the exit code is `1`

### Requirement: Output contract
The output SHALL be lines, in this order:
1. the block opening (see "Block opening");
2. one section per ADR in force carrying decided traits or instructions (see "Decided ADR sections");
3. the pending ADRs (see "Not yet decided list");
4. `<!-- ontrack:end -->`.

On success the exit code SHALL be `0`.

#### Scenario: One decided, one pending
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) is `accepted` with the traits block `commits:`, `  scopes: [api, cli, docs]`, `  tool: commitlint`, and `trivoallan/ADR-0002-localization` (title `Localization`) is `proposed`
- **THEN** the output is `test/fixtures/instructions/output.txt`, byte for byte
- **AND** the exit code is `0`

### Requirement: Block opening
The output SHALL open with `<!-- ontrack:begin -->`, then `## Repository instructions (ontrack)`, an empty line, one line that says when to run `review`, `decide`, `suggest` and `check`, then an empty line. Each command in that line SHALL be written `npx -p @trivoallan/ontrack ontrack <command>`, or `npx ontrack <command>` in the repository of `@trivoallan/ontrack` itself.

#### Scenario: Opening lines
- **WHEN** `ontrack instructions` runs on a repository with one decided ADR
- **THEN** the output starts with `<!-- ontrack:begin -->`, `## Repository instructions (ontrack)`, an empty line, the line naming `review`, `decide`, `suggest` and `check`, then an empty line

#### Scenario: The line that names the commands
- **WHEN** `ontrack instructions` runs outside the repository of `@trivoallan/ontrack`
- **THEN** that line is ``When asked to review, rule on or supersede an ADR, run `npx -p @trivoallan/ontrack ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx -p @trivoallan/ontrack ontrack decide` and follow its output. When asked which decisions were never recorded, run `npx -p @trivoallan/ontrack ontrack suggest` and follow its output. Before pushing, run `npx -p @trivoallan/ontrack ontrack check` and fix what it reports, except a failure your change did not cause and that an open tracking item, labelled `ontrack`, already covers: cite that item and leave the fix to it.``

#### Scenario: A failure an open tracking item covers
- **WHEN** `ontrack instructions` runs on a repository with one decided ADR
- **THEN** that line tells the agent to fix what `check` reports, except a failure its change did not cause and that an open tracking item labelled `ontrack` already covers
- **AND** it tells the agent to cite that item and leave the fix to it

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

### Requirement: Not yet decided list
When at least one ADR is pending, the output SHALL hold `### Not yet decided`, an empty line, one line `- <title> (<reference>)` per pending ADR sorted by reference, then an empty line.

#### Scenario: One pending ADR
- **WHEN** `trivoallan/ADR-0002-localization` (title `Localization`) is `proposed`
- **THEN** the output holds `### Not yet decided`, an empty line, `- Localization (trivoallan/ADR-0002-localization)`, then an empty line

### Requirement: Output independent of listing order
The output SHALL be the same for the same files, whatever the order the file system lists them in.

#### Scenario: Files listed in another order
- **WHEN** `ontrack instructions` runs twice on the same ADRs, listed by the file system in two different orders
- **THEN** both outputs are byte-identical, the sections sorted by reference

### Requirement: Empty block
With no decided and no pending ADR, the block SHALL still be printed, reduced to the block opening and `<!-- ontrack:end -->`.

#### Scenario: Nothing decided, nothing pending
- **WHEN** the repository has no `docs/adr/` directory
- **THEN** the output is exactly `<!-- ontrack:begin -->`, `## Repository instructions (ontrack)`, an empty line, the line naming `review` and `decide`, an empty line and `<!-- ontrack:end -->`
- **AND** the exit code is `0`

### Requirement: Instructions read
An ADR's instructions SHALL be read from its recognized frontmatter (see `adr-revision`), and only when the ADR is `accepted`. They SHALL come from a line starting with `instructions:` at column zero.

#### Scenario: Proposed ADR
- **WHEN** an ADR is `proposed` and its frontmatter holds instructions
- **THEN** no instruction of it appears in the output

### Requirement: Instruction items
When nothing follows the colon of `instructions:` but whitespace, the instructions SHALL be the `- ` items on the lines below, at column zero or indented, up to the first non-blank line that is not such an item. Each instruction SHALL be the text after `- `, with surrounding whitespace removed, and then with one pair of matching surrounding quotes removed. An empty instruction SHALL be skipped.

#### Scenario: Quoted item
- **WHEN** an instruction line is `  - "Write the glossary's term, never one from its avoid column."`
- **THEN** the instruction is `Write the glossary's term, never one from its avoid column.`

### Requirement: No instruction
`instructions: []` and an absent key SHALL both mean no instruction.

#### Scenario: Empty list
- **WHEN** an `accepted` ADR with decided traits holds `instructions: []`
- **THEN** its section ends after its fenced traits block and the empty line that follows it, with no `- ` line

### Requirement: A value on the instructions line
Any value on the `instructions:` line other than whitespace or `[]` MUST be an error with code `E208`, exit code `1`, and a message that names the ADR's file.

#### Scenario: Inline value
- **WHEN** an `accepted` ADR's frontmatter holds `instructions: Write in French`
- **THEN** the command fails with exit code `1` and an error with code `E208` that names the ADR's file

### Requirement: Instructions copied as written
Instructions are text for coding agents. They SHALL be copied as written: never templated, never interpreted, and never checked against the traits they mention.

#### Scenario: Instructions of a ruled ADR
- **WHEN** `docs/adr/engineering/ADR-0002-localization.md` is `accepted` with decided traits and the frontmatter lines `instructions:`, `  - Write documentation in the language set by localization.language.documentation from the first draft.`
- **THEN** its instructions are the single sentence `Write documentation in the language set by localization.language.documentation from the first draft.`

### Requirement: Traits that are not valid YAML
When the traits block of an ADR in force is not a valid YAML mapping, the command MUST fail with code `E210`, exit code `1` and an empty standard output. The message SHALL name the ADR's file and give the parser's reason, with the line in the file, or the first line of the block when the parser gives none. A block that holds comments only declares no key and SHALL NOT fail.

#### Scenario: A broken block
- **WHEN** an `accepted` ADR's traits block holds `commits: [api`
- **THEN** the exit code is `1`, and standard error holds `E210`, the ADR's file and the line

#### Scenario: A superseded ADR
- **WHEN** the ADR whose traits block is broken is superseded
- **THEN** the command does not fail because of it
