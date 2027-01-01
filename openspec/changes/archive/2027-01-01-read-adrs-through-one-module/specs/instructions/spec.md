## MODIFIED Requirements

### Requirement: Supersedes entries
An ADR's identifier SHALL be its frontmatter `adr:` value, or its file name without `.md` when it has none. The entries of `supersedes:` SHALL be written as a flow list (`[A, B]`) or as `- A` lines below, blank lines allowed, with a trailing `# comment` removed from each. A plain name matches ADRs in the superseding ADR's own directory by identifier; `<namespace>/<name>` matches in `docs/adr/<namespace>/`, and `local/<name>` in `docs/adr/`.

#### Scenario: Superseded across namespaces
- **WHEN** `local/ADR-0012-commits` is `accepted` with `supersedes: [trivoallan/ADR-0006]`, and `docs/adr/trivoallan/ADR-0006-commits.md` has `adr: ADR-0006` and is `accepted`
- **THEN** only `local/ADR-0012-commits` contributes its traits

#### Scenario: An item with a comment
- **WHEN** an `accepted` ADR holds `supersedes:` and, below, `  - ADR-0006 # the old rule`
- **THEN** it supersedes the ADR of its directory identified by `ADR-0006`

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

## ADDED Requirements

### Requirement: Traits that are not valid YAML
When the traits block of an ADR in force is not a valid YAML mapping, the command MUST fail with code `E210`, exit code `1` and an empty standard output. The message SHALL name the ADR's file and give the parser's reason, with the line in the file, or the first line of the block when the parser gives none. A block that holds comments only declares no key and SHALL NOT fail.

#### Scenario: A broken block
- **WHEN** an `accepted` ADR's traits block holds `commits: [api`
- **THEN** the exit code is `1`, and standard error holds `E210`, the ADR's file and the line

#### Scenario: A superseded ADR
- **WHEN** the ADR whose traits block is broken is superseded
- **THEN** the command does not fail because of it
