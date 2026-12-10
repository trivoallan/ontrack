## ADDED Requirements

### Requirement: Shared trait keys reported
After the last track, `plan` SHALL report each trait key that ADRs of more than one track declare in their track's copy, a leaf of one being a key path of the other as for `E203`: `traits: <n> key(s) declared by more than one track, rule on them together`, then one line per key, sorted: two spaces, `shared` in the 12-character column, two spaces, the key, ` in `, and the references of the ADRs, sorted and separated by `, `.

#### Scenario: Two tracks declare forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` are `proposed` and both declare `forge.vendor`
- **THEN** the output ends with `traits: 1 key declared by more than one track, rule on them together`, then `  shared        forge.vendor in engineering/ADR-0011-forge, platform/ADR-0004-forge`

#### Scenario: A key of one track
- **WHEN** two ADRs of track `engineering` declare `ci.tool`, and no other track does
- **THEN** no line names `ci.tool`

#### Scenario: A leaf against a parent key
- **WHEN** an ADR of `engineering` declares `forge` as a leaf and an ADR of `platform` declares `forge.vendor`
- **THEN** the line names `forge`

### Requirement: Which shared keys are reported
An ADR whose copy the repository `rejected` SHALL be left out. A key SHALL be left out when every ADR that declares it is `accepted` in the repository. A `new` ADR counts.

#### Scenario: One copy rejected
- **WHEN** both declare `forge.vendor`, and the repository rejected one of them
- **THEN** no line names `forge.vendor`

#### Scenario: Both accepted
- **WHEN** both declare `forge.vendor` and the repository accepted both
- **THEN** no line names `forge.vendor`

### Requirement: Shared trait keys and the exit code
The shared keys lines SHALL NOT change the exit code.

#### Scenario: Only a shared key
- **WHEN** every ADR is unchanged and one key is shared
- **THEN** `plan` prints the shared key lines and exits with `0`
