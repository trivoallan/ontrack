## MODIFIED Requirements

### Requirement: New ADRs found
A new ADR is one the `plan` capability reports as `new`: its track ships it and the repository holds no copy of it. An `available` ADR is not one. `ontrack review` SHALL find the new ADRs by reading the tracks, as `plan` does: when the tracks cannot be read, it finds no new ADR and reports no error.

#### Scenario: Only available ADRs
- **WHEN** `ontrack review` runs on a repository whose only track is on-demand, with `available` ADRs and no copy
- **THEN** it prints no prompt, says on standard error that nothing is to review, and exits with `0`

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a repository without `package.json`, with one `proposed` ADR
- **THEN** it prints the sequence prompt for that ADR

### Requirement: Import prompt output
The import prompt SHALL be printed to standard output. Its text for the tested case is `test/fixtures/review/import.txt`. It SHALL tell the agent, in this order, to:
1. run `npx ontrack apply`, which imports the new ADRs as their track ships them;
2. run `npx ontrack review` and follow the prompt it prints.

It SHALL contain none of the seven steps of the review prompt. The output SHALL be the same for the same files, whatever the order the file system lists them in.

#### Scenario: Apply, then review
- **WHEN** `ontrack review` prints the import prompt
- **THEN** the instruction to run `npx ontrack apply` comes before the instruction to run `npx ontrack review`
- **AND** the prompt does not tell the agent to set a status

#### Scenario: Nothing written
- **WHEN** `ontrack review` prints the import prompt
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed
