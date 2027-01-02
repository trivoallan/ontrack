## MODIFIED Requirements

### Requirement: Read-only and offline
`ontrack suggest` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the ADRs its tracks would import, the tracks `plan` reads. It needs no `package.json` and no `node_modules`: when the tracks cannot be read, it lists no ADR to import and reports no error. It SHALL always print a prompt and exit with `2`.

#### Scenario: Tree unchanged
- **WHEN** `ontrack suggest` runs on a repository with ADRs under `docs/adr/`
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed, and the exit code is `2`

#### Scenario: No package.json
- **WHEN** `ontrack suggest` runs in a directory with no `package.json` and no `docs/adr/`
- **THEN** it prints the prompt, standard error is empty, and the exit code is `2`
