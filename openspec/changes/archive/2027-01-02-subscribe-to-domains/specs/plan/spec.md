## ADDED Requirements

### Requirement: Domain of an available ADR
With `--all`, the line of an `available` ADR whose track's copy declares a domain SHALL end with ` (domain: <domain>)`. No other ADR line SHALL carry one.

#### Scenario: One ADR with a domain, one without
- **WHEN** on-demand track `platform` ships `ADR-0001-a.md` with `domain: quality` and `ADR-0002-b.md` with none, both `available`, and `ontrack plan --all` runs
- **THEN** the output holds `  available     -           ADR-0001-a (domain: quality)`, then `  available     -           ADR-0002-b`

### Requirement: Subscribed domain no ADR declares
For each domain the repository subscribes to that no ADR of the track declares, step 6 SHALL be one line: `  domain: no ADR of the track declares "<domain>"; use one of <domains>, or remove it`, the track's domains sorted and separated by `, `. When the track's ADRs declare no domain, the line SHALL end with `it declares no domain, remove it` instead. Names SHALL be compared as written, case included. Such a domain SHALL make `plan` exit with `2`.

#### Scenario: A misspelled domain
- **WHEN** the repository subscribes to `qualty`, and the ADRs of track `platform` declare `quality` and `security`
- **THEN** the track's lines hold `  domain: no ADR of the track declares "qualty"; use one of quality, security, or remove it`
- **AND** the exit code is `2`

#### Scenario: A track without domains
- **WHEN** the repository subscribes to `quality`, and no ADR of the track declares a domain
- **THEN** the line ends with `it declares no domain, remove it`

## MODIFIED Requirements

### Requirement: ADRs not selected
An ADR of an on-demand track (see `tracks`) SHALL be `available` when it has no local copy and the track's copy does not have `status: accepted`, nor a domain the repository subscribes to (see `adr-revision`, "Reading the domain").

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
6. the lines of subscribed domains no ADR declares, when there are any (see "Subscribed domain no ADR declares");
7. the visibility line, when there is one (see "Visibility line").

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

#### Scenario: The published example
- **WHEN** track `platform` has ADR-0006 and ADR-0010 revised, ADR-0015 new and three unchanged, and five files to migrate
- **THEN** the output is `test/fixtures/plan/output.txt`, byte for byte

### Requirement: Visibility line
When a track's visibility is `private`, step 7 SHALL be one line: `  visibility: private track, public repository` when the repository's visibility is `public`, and `  visibility: private track; declare this repository's visibility in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no visibility line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, every one of its 14 ADRs is up to date, and the repository's `package.json` declares `"visibility": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  visibility: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares no visibility
- **THEN** the track's lines end with `  visibility: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares `"visibility": "private"`
- **THEN** no visibility line is printed
