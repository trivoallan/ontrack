## REMOVED Requirements

### Requirement: Import prompt
**Reason**: It stated the import prompt's two steps, the list of ADRs to import and the warnings to the agent in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the import prompt does not change.

## ADDED Requirements

### Requirement: Import prompt output
The import prompt SHALL be printed to standard output and follow the contract in the commands reference, `docs/commands.md`. It SHALL tell the agent, in this order, to:
1. run `npx ontrack apply`, which imports the new ADRs as `proposed`;
2. run `npx ontrack review` and follow the prompt it prints.

It SHALL contain none of the seven steps of the review prompt. The output SHALL be the same for the same files, whatever the order the file system lists them in.

#### Scenario: Apply, then review
- **WHEN** `ontrack review` prints the import prompt
- **THEN** the instruction to run `npx ontrack apply` comes before the instruction to run `npx ontrack review`
- **AND** the prompt does not tell the agent to set a status

#### Scenario: Nothing written
- **WHEN** `ontrack review` prints the import prompt
- **THEN** every file under the project is byte-identical before and after, and no file was added or removed

### Requirement: ADRs to import listed
Under the first step, the import prompt SHALL list every new ADR, one per line, in reference order: the path its copy will have, `docs/adr/<namespace>/<file name>`, relative to the project root, with `/` separators, and its title when it has one.

#### Scenario: The ADRs to import are listed
- **WHEN** the track installed as `platform` ships the new ADRs `SDR-0015-observability.md`, titled `Observability`, and `SDR-0002-localization.md`, titled `Localization`
- **THEN** standard output lists `docs/adr/platform/SDR-0002-localization.md` (Localization), then `docs/adr/platform/SDR-0015-observability.md` (Observability)

### Requirement: Import warnings
The import prompt SHALL say that `apply` writes nothing to an ADR the repository has ruled, that `review` exits with `2` when it prints a prompt and that this is not an error, and that the agent stops and reports the error when `apply` fails.

#### Scenario: Exit code 2 is not an error
- **WHEN** `ontrack review` prints the import prompt
- **THEN** it says that `apply` writes nothing to an ADR the repository has ruled, that the agent stops and reports the error when `apply` fails, and that `review` exits with `2` when it prints a prompt, which is not an error
