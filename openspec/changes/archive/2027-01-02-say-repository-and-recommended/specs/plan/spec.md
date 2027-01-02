## MODIFIED Requirements

### Requirement: Read-only and offline
`ontrack plan` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads the repository's `package.json`, `node_modules`, `docs/adr/`, and the root `AGENTS.md`, `CLAUDE.md` and `CLAUDE.local.md` only.

#### Scenario: Tree unchanged
- **WHEN** `ontrack plan` runs on a repository with revised, new and flat-layout ADRs
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

### Requirement: Own ADRs are not classified
The `*.md` files of `docs/adr/local/` are the repository's own ADRs and SHALL be ignored.

#### Scenario: The repository's own ADR
- **WHEN** `docs/adr/local/0001-use-postgres.md` exists
- **THEN** it appears nowhere in the output

### Requirement: ADR lines
Step 2 SHALL be one line per ADR that is not `unchanged`, sorted by name: two spaces, the category left-aligned in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title when it has one and the file name carries no slug after its number, as `ADR-0006-commits` does (see `adr-revision`); for `revised` and `carried`, followed by ` (revision <local> → <upstream>)`.

#### Scenario: New ADR with its title
- **WHEN** track `trivoallan` ships `ADR-0001.md` whose first heading is `# ADR-0001: Record significant decisions as ADRs`, and the repository has no copy
- **THEN** the ADR line is `  new           ADR-0001  Record significant decisions as ADRs`

#### Scenario: Revised ADR with its title
- **WHEN** track `platform` ships `SDR-0006.md` with `title: Commits` and `revision: 2`, and the local copy has `revision: 1`
- **THEN** the ADR line is `  revised       SDR-0006  Commits (revision 1 → 2)`

#### Scenario: ADR without a title
- **WHEN** a new ADR has neither a `title:` key nor a `# ` heading
- **THEN** its line ends with its name, with no trailing spaces

#### Scenario: Name with a slug
- **WHEN** a new ADR's file is `ADR-0006-commits.md` and it has `title: Commits`
- **THEN** its line ends with `ADR-0006-commits`, without the title

#### Scenario: Carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2
- **THEN** the ADR line is `  carried       ADR-0006-commits (revision 1 → 2)`

### Requirement: Output without a track
When the repository has no track, `plan` SHALL print `no track found`, and SHALL write to stderr `next: install a track, for instance the public engineering track`, then `  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`; standard output and the exit code are what they are without it.

#### Scenario: No track
- **WHEN** the repository has no dependency carrying an `ontrack` key
- **THEN** the output starts with `no track found`
- **AND** stderr reads `next: install a track, for instance the public engineering track`, then `  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`
- **AND** the exit code is `0` when the repository has no ADR of its own

### Requirement: Migration of own ADRs
When at least one `*.md` file directly under `docs/adr/` matches no track ADR, `plan` SHALL report a migration of the repository's own ADRs: after the lines of every track, the line `migration: <n> file(s) docs/adr/ → docs/adr/local/`, then one line per file laid out like the lines of a track's migration, sorted by name.

#### Scenario: Own ADRs to move
- **WHEN** `docs/adr/ADR-0001-cache.md` and `docs/adr/ADR-0002-queue.md` match no track ADR
- **THEN** the output ends with `migration: 2 files docs/adr/ → docs/adr/local/`, then `  move          ADR-0001-cache.md` and `  move          ADR-0002-queue.md`

#### Scenario: Own ADRs already in place
- **WHEN** every own ADR is in `docs/adr/local/`
- **THEN** the output holds no migration to `docs/adr/local/`

### Requirement: Migration of own ADRs without a track
The migration of the repository's own ADRs SHALL be reported when the repository has no track too, after the line that says so.

#### Scenario: No track
- **WHEN** the repository has no track and `docs/adr/ADR-0001-cache.md` exists
- **THEN** the output holds `migration: 1 file docs/adr/ → docs/adr/local/` and `  move          ADR-0001-cache.md`

### Requirement: Migration of own ADRs and the exit code
The migration of the repository's own ADRs SHALL count toward the exit code as a track's flat-layout migration does.

#### Scenario: Own ADRs to move only
- **WHEN** the only finding is `docs/adr/ADR-0001-cache.md`, which matches no track ADR
- **THEN** the exit code is `2`

### Requirement: Migration of own ADRs in the full listing
`plan --all` SHALL report the migration of the repository's own ADRs the same way as `plan`.

#### Scenario: Own ADRs to move with the option
- **WHEN** `docs/adr/ADR-0001-cache.md` matches no track ADR and `ontrack plan --all` runs
- **THEN** the output holds `migration: 1 file docs/adr/ → docs/adr/local/`, then `  move          ADR-0001-cache.md`

### Requirement: Visibility line
When a track's visibility is `private`, step 6 SHALL be one line: `  visibility: private track, public repository` when the repository's visibility is `public`, and `  visibility: private track; declare this repository's visibility in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no visibility line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, every one of its 14 ADRs is up to date, and the repository's `package.json` declares `"visibility": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  visibility: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares no visibility
- **THEN** the track's lines end with `  visibility: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares `"visibility": "private"`
- **THEN** no visibility line is printed

### Requirement: Invalid YAML lines after a revised ADR line
Step 3 SHALL then hold, after a `revised` ADR's line whose local copy is `accepted`, one line per copy, the local one first, whose frontmatter cannot be parsed as YAML: four spaces, `! `, the copy's path from the repository root, `: not valid YAML, trait keys not compared: `, and the parser's message with ` (line <n>, column <m>)`, the line counted in the file. These lines SHALL NOT change the category or the exit code.

#### Scenario: An unquoted check line
- **WHEN** `ADR-0006-commits` is revised from 1 to 2, accepted, and its local copy holds `check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'` on line 4
- **THEN** its ADR line is followed by `    ! docs/adr/trivoallan/ADR-0006-commits.md: not valid YAML, trait keys not compared: Nested mappings are not allowed in compact mappings (line 4, column 8)`

#### Scenario: The same check, quoted
- **WHEN** both copies hold that check line wrapped in double quotes, and the revision changes no trait key
- **THEN** the ADR is `carried` and no `! ` line is printed

### Requirement: Run in a track's own directory
When the repository has no track and its `package.json` has a `name` and an `ontrack` key with `adr`, `plan` SHALL write on standard error, in place of the track offer, `this directory is the track <name>: plan and apply run in a repository that installs it, for instance one next to it`, then the `npm i -D <namespace>@file:../<directory>` and `npx ontrack plan` lines that `init --track` prints. `<namespace>` SHALL be the declared `ontrack.namespace`, or the package name without its scope.

#### Scenario: Right after init --track
- **WHEN** `ontrack plan` runs in the directory `init --track` created for `@acme/platform-track`
- **THEN** standard output is `no track found`
- **AND** standard error names the track and holds `npm i -D platform-track@file:../<directory>`
