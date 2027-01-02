## MODIFIED Requirements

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

### Requirement: Empty block
With no decided and no pending ADR, the block SHALL still be printed, reduced to the block opening and `<!-- ontrack:end -->`.

#### Scenario: Nothing decided, nothing pending
- **WHEN** the repository has no `docs/adr/` directory
- **THEN** the output is exactly `<!-- ontrack:begin -->`, `## Repository instructions (ontrack)`, an empty line, the line naming `review` and `decide`, an empty line and `<!-- ontrack:end -->`
- **AND** the exit code is `0`
