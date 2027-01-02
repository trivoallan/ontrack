## MODIFIED Requirements

### Requirement: Track ADR categories
Each track ADR SHALL be classified as:
- `new` when it has no local copy, unless `available`;
- `revised` when its local copy is `stale` against it (see `adr-revision`), unless `carried`;
- `carried` when its local copy is `stale` against it, has `status: accepted`, holds the same trait keys (see `adr-revision`), and the track asks for no new ruling;
- `undetermined` or `unreadable` when the comparison says so;
- one of the categories of an up-to-date copy when the local copy is `up-to-date`.

#### Scenario: Revised upstream
- **WHEN** the local copy has `revision: 1` and the track ships `revision: 2`
- **THEN** the ADR is `revised`

#### Scenario: Revised wins over check
- **WHEN** the local copy has `revision: 1` and no `check:` line, and the track ships `revision: 2` and `check: exit 0`
- **THEN** the ADR is `revised`, not `check`

#### Scenario: Revised wins over instructions
- **WHEN** the local copy has `revision: 1` and no instructions, and the track ships `revision: 2` with instructions
- **THEN** the ADR is `revised`, not `instructions`

#### Scenario: Revision that keeps the trait keys
- **WHEN** the local copy has `status: accepted`, `revision: 1` and `commits.tool: commitlint`, and the track ships `revision: 2` with `commits.tool` empty
- **THEN** the ADR is `carried`

#### Scenario: Revision that adds a trait key
- **WHEN** the local copy has `status: accepted`, `revision: 1` and `commits.tool: commitlint`, and the track ships `revision: 2` with `commits.tool` and `commits.scopes`
- **THEN** the ADR is `revised`

#### Scenario: A rejected copy is not carried
- **WHEN** the local copy has `status: rejected` and `revision: 1`, and the track ships `revision: 2` with trait keys
- **THEN** the ADR is `revised`

### Requirement: Output steps
The output SHALL hold, per track, tracks sorted by alias, these steps in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after an ADR's line, when it has some;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the lines of "Subscribed domain no ADR declares", if any;
7. the lines of "Unknown requirement", if any;
8. the lines of "Invalid rule_again entry", if any;
9. the line of "Visibility line", if any.

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

#### Scenario: The published example
- **WHEN** track `platform` has ADR-0006 and ADR-0010 revised, ADR-0015 new and three unchanged, and five files to migrate
- **THEN** the output is `test/fixtures/plan/output.txt`, byte for byte

### Requirement: Invalid YAML lines after a revised ADR line
Step 3 SHALL then hold, after a `revised` ADR's line whose local copy is `accepted` and whose trait keys decide the category, one line per copy, the local one first, whose frontmatter cannot be parsed as YAML: four spaces, `! `, the copy's path from the repository root, `: not valid YAML, trait keys not compared: `, and the parser's message with ` (line <n>, column <m>)`, the line counted in the file. These lines SHALL NOT change the category or the exit code.

#### Scenario: An unquoted check line
- **WHEN** `ADR-0006-commits` is revised from 1 to 2, accepted, and its local copy holds `check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'` on line 4
- **THEN** its ADR line is followed by `    ! docs/adr/trivoallan/ADR-0006-commits.md: not valid YAML, trait keys not compared: Nested mappings are not allowed in compact mappings (line 4, column 8)`

#### Scenario: The same check, quoted
- **WHEN** both copies hold that check line wrapped in double quotes, and the revision changes no trait key
- **THEN** the ADR is `carried` and no `! ` line is printed

#### Scenario: A revision that asks for a new ruling
- **WHEN** a copy is not valid YAML, and a revision after the local one asks for a new ruling
- **THEN** no `! ` line is printed, since correcting the copy would not carry the ruling over

## ADDED Requirements

### Requirement: New ruling asked by the track
The track SHALL be said to ask for a new ruling when a revision after the local one is among those that ask for it (see `adr-revision`, "Reading the revisions that ask for a new ruling"), or when its copy holds an invalid entry of that key.

#### Scenario: A revision that asks for a new ruling
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 2` and `rule_again: [2]`
- **THEN** the ADR is `revised`

#### Scenario: Several revisions at once
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 5` and `rule_again: [3]`
- **THEN** the ADR is `revised`

#### Scenario: Already ruled on that revision
- **WHEN** the local copy has `status: accepted` and `revision: 3`, and the track ships the same trait keys with `revision: 4` and `rule_again: [3]`
- **THEN** the ADR is `carried`

#### Scenario: An invalid entry
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 2` and `rule_again: two`
- **THEN** the ADR is `revised`

### Requirement: New ruling lines after a revised ADR line
Step 3 SHALL hold, after a `revised` ADR's line whose local copy is `accepted`, its `- ` and `+ ` lines first, one line per revision after the local one that asks for a new ruling, in order: four spaces, then `revision <N>: the track asks for a new ruling`.

#### Scenario: Two revisions ask
- **WHEN** `ADR-0006-commits` is ruled on revision 1, and the track ships `revision: 4` and `rule_again: [2, 3]`
- **THEN** its line `  revised       ADR-0006-commits (revision 1 → 4)` is followed by `    revision 2: the track asks for a new ruling`, then `    revision 3: the track asks for a new ruling`
- **AND** the exit code is `2`

### Requirement: Invalid rule_again entry
For each invalid entry of a `rule_again:` key in the track's copies, step 8 SHALL be one line: `  rule_again: <name> lists "<entry>", which is none of its revisions after the first: tell its author`, whatever the category of the ADR. Such a line SHALL NOT itself change the exit code.

#### Scenario: Nothing else pending
- **WHEN** `ADR-0006-commits` is up to date, and the track's copy holds `rule_again: two`
- **THEN** the track's lines hold `  rule_again: ADR-0006-commits lists "two", which is none of its revisions after the first: tell its author`
- **AND** the exit code is `0`
