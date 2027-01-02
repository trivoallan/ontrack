## ADDED Requirements

### Requirement: Required ADRs
`add` SHALL also import the ADRs the named one requires, directly or through other ADRs, that the repository does not hold, each once. The line of each SHALL end with ` (required by <name>)`, the file name without `.md` of the ADR that requires it. `add` SHALL leave a required ADR the repository holds as it is. It SHALL follow the requirements of a held ADR, unless that one is `rejected`. The line of the named ADR SHALL carry no such ending.

#### Scenario: A chain with a cycle
- **WHEN** `ADR-0001-a` requires `ADR-0002-b`, which requires `ADR-0003-c` and `ADR-0001-a`, the repository holds none, and `ontrack add platform ADR-0001-a` runs
- **THEN** it imports the three, and prints `  imported      ADR-0001-a`, `  imported      ADR-0002-b (required by ADR-0001-a)` and `  imported      ADR-0003-c (required by ADR-0002-b)`

#### Scenario: A rejected ADR on the way
- **WHEN** the repository holds `ADR-0002-b` as `rejected` in that chain
- **THEN** `add` imports `ADR-0001-a` only

### Requirement: Unknown requirement warning
Before an import, `add` SHALL write on standard error, under `--json` too, `warning: <alias>: <name> requires "<entry>", which designates no single ADR of the track: tell its author` for each unknown entry among the requirements it follows. It SHALL NOT change the exit code.

#### Scenario: The required ADR has an unknown entry
- **WHEN** `A.md` requires `B`, `B.md` requires `ADR-0099`, which the track does not ship, and `ontrack add platform A` runs
- **THEN** it imports both, warns that `B requires "ADR-0099"`, and exits with `0`

## MODIFIED Requirements

### Requirement: Importing one ADR
`ontrack add <alias> <ADR>` SHALL copy the named ADR of the track installed as `<alias>` to `docs/adr/<alias>/<file>`, byte for byte, as `apply` does, then create or update the instructions block of `AGENTS.md` (see `agents-file`). It SHALL do so for an `available` ADR and for a `new` one. Apart from the ADRs it requires (see "Required ADRs"), it MUST NOT import, move, confirm, synchronize or delete any other ADR, and MUST NOT make a network call.

#### Scenario: An available ADR
- **WHEN** on-demand track `platform` ships `ADR-0006-commits` and `ADR-0007-tests` as `proposed`, the repository holds neither, and `ontrack add platform ADR-0006` runs
- **THEN** `docs/adr/platform/` holds `ADR-0006-commits.md` alone, `AGENTS.md` lists it as not yet decided, and the exit code is `0`
- **AND** `plan` then reports it as `unchanged`, and `review` offers it

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import` and three `new` ADRs, and `ontrack add platform ADR-0006` runs
- **THEN** that ADR alone is imported, and `plan` still reports the two others as `new`

### Requirement: add output
After an import, `add` SHALL print on standard output the line of the track, the `imported` line of the ADR, those of the ADRs it requires, and the lines on `AGENTS.md`, as `apply` prints them. When the ADR arrived as `proposed`, standard error SHALL give the next step: to rule it with `review`, naming its reference.

#### Scenario: Next step
- **WHEN** `ontrack add platform ADR-0006` imports a `proposed` ADR
- **THEN** standard error gives `npx -p @trivoallan/ontrack ontrack review platform/ADR-0006-commits`, in a shell form and a prompt form

#### Scenario: An ADR shipped as accepted
- **WHEN** the imported ADR is `accepted` in the track
- **THEN** standard error is empty
