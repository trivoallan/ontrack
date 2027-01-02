# add Specification

## Purpose

Imports one ADR of a track, with those it requires, so that a repository can adopt a convention, pass its check, then widen.

## Requirements

### Requirement: Importing one ADR
`ontrack add <alias> <ADR>` SHALL copy the named ADR of the track installed as `<alias>` to `docs/adr/<alias>/<file>`, byte for byte, as `apply` does, then create or update the instructions block of `AGENTS.md` (see `agents-file`). It SHALL do so for an `available` ADR and for a `new` one. Apart from the ADRs it requires (see "Required ADRs"), it MUST NOT import, move, confirm, synchronize or delete any other ADR, and MUST NOT make a network call.

#### Scenario: An available ADR
- **WHEN** on-demand track `platform` ships `ADR-0006-commits` and `ADR-0007-tests` as `proposed`, the repository holds neither, and `ontrack add platform ADR-0006` runs
- **THEN** `docs/adr/platform/` holds `ADR-0006-commits.md` alone, `AGENTS.md` lists it as not yet decided, and the exit code is `0`
- **AND** `plan` then reports it as `unchanged`, and `review` offers it

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import` and three `new` ADRs, and `ontrack add platform ADR-0006` runs
- **THEN** that ADR alone is imported, and `plan` still reports the two others as `new`

### Requirement: Naming the ADR
`add` SHALL look the ADR up among those the track ships. It SHALL accept the forms `review` accepts: the identifier, the file name without `.md`, and the reference `<alias>/<file name without .md>`. A name that holds a `/` and does not start with `<alias>/` SHALL be an error.

#### Scenario: Three forms
- **WHEN** the name is `ADR-0006`, `ADR-0006-commits` or `platform/ADR-0006-commits`
- **THEN** `ontrack add platform <name>` imports `ADR-0006-commits`

#### Scenario: A reference to another track
- **WHEN** `ontrack add platform other/ADR-0006-commits` runs
- **THEN** it writes nothing, says that a reference to an ADR of `platform` starts with `platform/`, and exits with `1`

### Requirement: A name that designates no single ADR
When no ADR of the track matches, `add` SHALL stop with an error that suggests up to three ADRs of that track, chosen as `review` chooses them, or else names `plan --all`. When several match, the error SHALL list them.

#### Scenario: A close name
- **WHEN** `ontrack add platform ADR-6` runs and the track ships `ADR-0006-commits`
- **THEN** the error suggests `platform/ADR-0006-commits`, nothing is written, and the exit code is `1`

#### Scenario: Two ADRs with one identifier
- **WHEN** the track ships two ADRs whose identifier is `ADR-0006`
- **THEN** the error lists both references, and the exit code is `1`

### Requirement: Unknown alias
When no track is installed as `<alias>`, `add` SHALL stop with an error that lists the installed tracks, or says that none is installed.

#### Scenario: A typo in the alias
- **WHEN** `ontrack add plattform ADR-0006` runs where `other` and `platform` are installed
- **THEN** the error names `other, platform`, and the exit code is `1`

### Requirement: An ADR already held
When the repository already holds the ADR, whatever its status and in the flat layout too, `add` SHALL change no file, `AGENTS.md` included. It SHALL say so on standard output with the status of the copy, and exit with `0`.

#### Scenario: A rejected ADR
- **WHEN** `docs/adr/platform/ADR-0006-commits.md` is `rejected` and `ontrack add platform ADR-0006` runs
- **THEN** it prints `platform/ADR-0006-commits is already in the repository, rejected: nothing was written`, and the exit code is `0`

### Requirement: Pending folder rename
When `plan` reports a `rename:` for the track, `add` SHALL write nothing and stop with an error that says to run `apply` first.

#### Scenario: The alias has changed
- **WHEN** `docs/adr/old/` waits to become `docs/adr/platform/`, and `ontrack add platform ADR-0006` runs
- **THEN** nothing is written, the exit code is `1`, and `plan` still reports the rename

### Requirement: add output
After an import, `add` SHALL print on standard output the line of the track, the `imported` line of the ADR, those of the ADRs it requires, and the lines on `AGENTS.md`, as `apply` prints them. When the ADR arrived as `proposed`, standard error SHALL give the next step: to rule it with `review`, naming its reference.

#### Scenario: Next step
- **WHEN** `ontrack add platform ADR-0006` imports a `proposed` ADR
- **THEN** standard error gives `npx -p @trivoallan/ontrack ontrack review platform/ADR-0006-commits`, in a shell form and a prompt form

#### Scenario: An ADR shipped as accepted
- **WHEN** the imported ADR is `accepted` in the track
- **THEN** standard error is empty

### Requirement: add visibility warning
Before an import, `add` SHALL write on standard error the visibility warning `apply` writes for that track, under `--json` too. It SHALL NOT change the exit code.

#### Scenario: Private track, public repository
- **WHEN** track `platform` is private, the repository public, and `add` imports one of its ADRs
- **THEN** standard error starts with `warning: platform: private track, public repository`

### Requirement: add exit code
`add` SHALL exit with `0` when the ADR and the instructions block are in place, or the ADR was already held. What `plan` reports on other ADRs SHALL NOT count. It SHALL exit with `2`, explained as `apply` explains it, when the ADR is in place and the block was `skipped`, and with `1` on error.

#### Scenario: Other ADRs pending
- **WHEN** other ADRs of the track are `new` or `revised`, and `add` imports the named one
- **THEN** the exit code is `0`

#### Scenario: Malformed markers
- **WHEN** `AGENTS.md` holds a begin marker without an end marker
- **THEN** the ADR is imported, the output says why `AGENTS.md` was skipped, and the exit code is `2`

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

### Requirement: What apply would import
After an import, when `apply` would import other ADRs of the track that an entry under `ontrack.import` would leave out, `add` SHALL say so on standard error, before the next step. It SHALL give their number and that entry. It SHALL NOT print it under `--json`, nor change the exit code.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, ships three other ADRs as `proposed`, and `ontrack add platform ADR-0006` runs
- **THEN** standard error says that `apply` would import 3 other ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: Nothing to leave out
- **WHEN** the track is imported on demand, or the only ADRs left are shipped as `accepted` or required by a held one
- **THEN** `add` prints no such line

### Requirement: Instructions block out of date beside a held ADR
When the repository already holds the ADR and the instructions block of `AGENTS.md` is missing or out of date, `add` SHALL say so on standard error and name `apply`, which updates it. It SHALL still change no file and exit with `0`. When `apply` would also import ADRs an entry under `ontrack.import` would leave out, the lines of "What apply would import" SHALL precede it.

#### Scenario: Ruled since the last apply
- **WHEN** `platform/ADR-0006-commits` has been accepted since `AGENTS.md` was written, and `ontrack add platform ADR-0006` runs
- **THEN** standard error holds ``next: the instructions block of AGENTS.md is out of date, `npx -p @trivoallan/ontrack ontrack apply` updates it``, no file changes, and the exit code is `0`

#### Scenario: Block up to date
- **WHEN** the block is up to date and `add` names a held ADR
- **THEN** standard error is empty
