## MODIFIED Requirements

### Requirement: Confirming an undetermined ADR
`--confirm <name>` (repeatable) SHALL set, in the named `undetermined` ADR's frontmatter, a column-zero `revision:` line to the upstream revision, when that revision is above `0`. It SHALL replace an existing line or insert it right after the `status:` line (or as the first frontmatter line when there is no `status:`). Nothing else in the file SHALL change.

#### Scenario: Confirm one ADR
- **WHEN** `docs/adr/platform/SDR-0003.md` holds `revision: 0`, the track ships `revision: 2`, and `apply --confirm SDR-0003` runs
- **THEN** the file holds `revision: 2` and every other line is unchanged

### Requirement: Confirming all undetermined ADRs
`--confirm all` SHALL do the same for every `undetermined` ADR whose upstream copy has a revision above `0`, and MUST NOT write to the others.

#### Scenario: Confirm all
- **WHEN** `docs/adr/platform/A.md` and `docs/adr/platform/B.md` both hold `revision: 0`, the track ships `A.md` with `revision: 2` and `B.md` with no revision, and `apply --confirm all` runs
- **THEN** `A.md` holds `revision: 2` and `B.md` is unchanged

#### Scenario: Confirm all with an upstream revision of 0
- **WHEN** `docs/adr/platform/A.md` and `docs/adr/platform/B.md` hold no `revision:`, the track ships `A.md` with `revision: 2` and `B.md` with `revision: 0`, and `apply --confirm all` runs
- **THEN** `apply` prints `platform: 1 confirmed`, `A.md` holds `revision: 2`, and `B.md` is byte-identical

### Requirement: Name that cannot be confirmed
A name that is not an `undetermined` ADR with an upstream revision above `0` SHALL make `apply` fail with `E205` and code `1` before writing anything.

#### Scenario: Confirm a name that is not undetermined
- **WHEN** `apply --confirm SDR-0006` runs and `SDR-0006` is `revised`
- **THEN** `apply` exits with `1`, names `SDR-0006`, and no file was written

#### Scenario: Confirm a name whose upstream revision is 0
- **WHEN** the track ships `B.md` with `revision: 0`, the repository's copy has no `revision:`, and `apply --confirm B` runs
- **THEN** `apply` exits with `1`, prints `E205`, and no file was written
