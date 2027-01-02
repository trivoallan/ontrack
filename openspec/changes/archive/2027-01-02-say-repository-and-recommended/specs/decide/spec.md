## MODIFIED Requirements

### Requirement: Read-only and offline
`ontrack decide` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the ADRs to import, the tracks `plan` reads. It does not read the repository's code, configuration or history (`local/ADR-0029`). It needs no `package.json` and no `node_modules`: when the tracks cannot be read, it finds no ADR to import and reports no error.

#### Scenario: Tree unchanged
- **WHEN** `ontrack decide` runs on a repository with ADRs under `docs/adr/`
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

#### Scenario: No package.json
- **WHEN** `ontrack decide` runs in a directory with no `package.json` and no `docs/adr/`
- **THEN** it prints the prompt, standard error is empty, and the exit code is `2`

### Requirement: Exit codes
`ontrack decide` SHALL exit with `2` when it prints its prompt, as `suggest` does: it always prints a prompt to follow. It SHALL exit with `1` when `docs/adr/` cannot be read, with the error `instructions` gives for the same files.

#### Scenario: Prompt printed
- **WHEN** `ontrack decide` runs on any repository whose ADRs can be read
- **THEN** the exit code is `2`

#### Scenario: Unreadable ADRs
- **WHEN** `docs/adr/ADR-0001.md` and `docs/adr/local/ADR-0001.md` both exist
- **THEN** standard error carries the code `E201` and the exit code is `1`
