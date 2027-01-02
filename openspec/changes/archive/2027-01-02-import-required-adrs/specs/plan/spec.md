## ADDED Requirements

### Requirement: ADRs selected by a requirement
An ADR of an on-demand track that has no local copy SHALL be `new` when a selected ADR of the track requires it, directly or through other ADRs, in the track's copies (see `adr-revision`, "Reading the requirements"). An ADR is selected when it is `new`, or when the repository holds a copy that is not `rejected`. A `rejected` copy SHALL select nothing. ADRs that require each other SHALL be classified as any other.

#### Scenario: Across domains
- **WHEN** the repository subscribes to domain `quality`, whose `A.md` requires `B` of domain `security`, which requires `C` of no domain, and holds none of them
- **THEN** the three ADRs are `new`

#### Scenario: A cycle
- **WHEN** `A.md` and `B.md` require each other, and the repository subscribes to the domain of `A.md` only
- **THEN** both are `new`

#### Scenario: Required by a held ADR
- **WHEN** the repository holds `A.md` as `accepted`, and a later release of the track makes it require `B`, which the repository does not hold
- **THEN** `B` is `new`

#### Scenario: Required by a rejected ADR
- **WHEN** the repository holds `A.md` as `rejected`, and `A.md` alone requires `B`, which the repository does not hold
- **THEN** `B` is `available`

### Requirement: Requiring ADR of a new ADR
The line of a `new` ADR that only a requirement selects SHALL end with ` (required by <name>)`, the file name without `.md` of an ADR that requires it. No other line of step 2 SHALL carry one.

#### Scenario: Two requirements, one in the subscribed domain
- **WHEN** `ADR-0001-a` requires `ADR-0002-b` and `ADR-0003-c`, and the repository subscribes to the domain of `ADR-0001-a` and `ADR-0003-c`
- **THEN** the lines are `  new           ADR-0001-a`, `  new           ADR-0002-b (required by ADR-0001-a)` and `  new           ADR-0003-c`

### Requirement: Unknown requirement
For each unknown entry of a `requires:` key in the track's copies, step 7 SHALL be one line: `  requires: <name> requires "<entry>", which designates no single ADR of the track: tell its author`, whether or not the ADR that holds it is selected. Such a line SHALL NOT change the exit code.

#### Scenario: An ADR the track does not ship
- **WHEN** `A.md` of track `platform` holds `requires: [ADR-0099]`, no ADR of the track has that name, and nothing else is pending
- **THEN** the track's lines hold `  requires: A requires "ADR-0099", which designates no single ADR of the track: tell its author`
- **AND** the exit code is `0`

### Requirement: Rejected ADR that a decision requires
After the last track, `plan` SHALL report each `rejected` ADR that a decision in force directly requires, as the track's copy of that decision says: `requires: <n> rejected ADR(s) that an accepted one requires, rule on one of them again`, then one line per pair: two spaces, `rejected` in the 12-character column, two spaces, the reference of the rejected ADR, ` required by `, and the reference of the decision.

#### Scenario: Rejected, and required by an accepted ADR
- **WHEN** `platform/A` is `accepted` and requires `B`, `platform/B` is `rejected`, and nothing else is pending
- **THEN** the output ends with `requires: 1 rejected ADR that an accepted one requires, rule on one of them again`, then `  rejected      platform/B required by platform/A`, and the exit code is `0`

#### Scenario: The requiring ADR is not a decision
- **WHEN** `platform/A` is `proposed`, or a decision of the repository supersedes it
- **THEN** `plan` prints no such line

### Requirement: Rejected ADR that a decision requires and the exit code
The lines on rejected ADRs that a decision requires SHALL NOT change the exit code. When the ADRs of the repository cannot be read, `plan` SHALL print none.

#### Scenario: Nothing else pending
- **WHEN** such a line is the only finding
- **THEN** `plan` prints it and exits with `0`

## MODIFIED Requirements

### Requirement: ADRs not selected
An ADR of an on-demand track (see `tracks`) SHALL be `available` when it has no local copy and the track's copy does not have `status: accepted`, nor a domain the repository subscribes to (see `adr-revision`, "Reading the domain"), and no selected ADR requires it (see "ADRs selected by a requirement").

#### Scenario: Not selected in an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0006.md` as `proposed`, and the repository has no copy
- **THEN** the ADR is `available`

#### Scenario: Shipped accepted by an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0001.md` as `accepted`, and the repository has no copy
- **THEN** the ADR is `new`

#### Scenario: Held in an on-demand track
- **WHEN** track `platform` is on-demand and ships `revision: 2` of an ADR whose local copy, accepted or not, has `revision: 1` and other trait keys
- **THEN** the ADR is `revised`

#### Scenario: In a subscribed domain
- **WHEN** the repository subscribes to domain `quality` of on-demand track `platform`, which ships `SDR-0006.md` as `proposed` with `domain: quality`, and the repository has no copy
- **THEN** the ADR is `new`

#### Scenario: Added to a subscribed domain by a later release
- **WHEN** the repository holds every ADR of its subscribed domain `quality`, and a later release of the track ships one more
- **THEN** that ADR is `new`

#### Scenario: In another domain, or in none
- **WHEN** the repository subscribes to domain `quality` only, and has no copy of an ADR shipped as `proposed` with `domain: security`, nor of one with no domain
- **THEN** both are `available`

### Requirement: Output steps
The output SHALL hold, per track, tracks sorted by alias, these steps in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after an ADR's line, when it has some;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the lines of "Subscribed domain no ADR declares", if any;
7. the lines of "Unknown requirement", if any;
8. the line of "Visibility line", if any.

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

#### Scenario: The published example
- **WHEN** track `platform` has ADR-0006 and ADR-0010 revised, ADR-0015 new and three unchanged, and five files to migrate
- **THEN** the output is `test/fixtures/plan/output.txt`, byte for byte

### Requirement: Visibility line
When a track's visibility is `private`, step 8 SHALL be one line: `  visibility: private track, public repository` when the repository's visibility is `public`, and `  visibility: private track; declare this repository's visibility in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no visibility line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, every one of its 14 ADRs is up to date, and the repository's `package.json` declares `"visibility": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  visibility: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares no visibility
- **THEN** the track's lines end with `  visibility: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares `"visibility": "private"`
- **THEN** no visibility line is printed
