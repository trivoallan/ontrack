## MODIFIED Requirements

### Requirement: Import prompt output
The import prompt SHALL be printed to standard output. Its text for the tested case is `test/fixtures/review/import.txt`. It SHALL tell the agent, in this order, to:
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

### Requirement: Prompt output
The prompt SHALL be printed to standard output. Its text for the tested cases is `test/fixtures/review/sequence.txt`, or `test/fixtures/review/one-adr.txt` for a named ADR. It names each selected ADR by its path relative to the project root, with `/` separators, and by its title when it has one. For a named ADR, it names that ADR alone; without an argument, it lists the selected ADRs in order, one per line. It SHALL say that an ADR's own instructions on how to rule prevail over the prompt.

#### Scenario: One ADR named
- **WHEN** `ontrack review ADR-0006` selects `trivoallan/ADR-0006-commits`, titled `Commits`
- **THEN** standard output contains `docs/adr/trivoallan/ADR-0006-commits.md` and `Commits`
- **AND** it contains the path of no other ADR

#### Scenario: Own ADR
- **WHEN** `ontrack review ADR-0020-release` selects `local/ADR-0020-release`
- **THEN** standard output contains `docs/adr/ADR-0020-release.md`

### Requirement: Supersession prompt output
For a named `accepted` ADR that is not superseded, the prompt SHALL be the supersession prompt, printed to standard output. Its text for the tested case is `test/fixtures/review/supersession.txt`. It names the ADR by its path relative to the project root, with `/` separators, by its title when it has one, and by its reference. It names no other ADR.

#### Scenario: Names the ADR and its reference
- **WHEN** `ontrack review ADR-0006` selects the `accepted` ADR `trivoallan/ADR-0006-commits`, titled `Commits`
- **THEN** standard output contains `docs/adr/trivoallan/ADR-0006-commits.md`, `Commits` and `supersedes: [trivoallan/ADR-0006-commits]`
- **AND** it contains the path of no other ADR

#### Scenario: Own ADR
- **WHEN** `ontrack review ADR-0020-release` selects the `accepted` ADR `local/ADR-0020-release`
- **THEN** standard output contains `docs/adr/local/ADR-0020-release.md` and `supersedes: [local/ADR-0020-release]`

#### Scenario: Tree unchanged
- **WHEN** `ontrack review ADR-0001` prints a supersession prompt
- **THEN** every file under the project is byte-identical before and after, and no file was added or removed

### Requirement: Rule-again prompt output
For revised ADRs, the prompt SHALL be printed to standard output. Its text for the tested cases is `test/fixtures/review/revision.txt` for one ADR and `test/fixtures/review/revisions.txt` for several. It names each ADR by its path relative to the project root, with `/` separators, and by its title when it has one; next to it, the path of the track's copy, relative to the project root, the revision the repository ruled on and the revision the track asks. For a named ADR, the prompt names that ADR alone. Without an argument, it lists every revised ADR and gives the steps once.

#### Scenario: One revised ADR
- **WHEN** `ontrack review ADR-0012-delivery` selects the revised ADR `trivoallan/ADR-0012-delivery`, titled `Delivery`, ruled on revision `1`, whose track asks revision `2` in `node_modules/trivoallan/adr/ADR-0012-delivery.md`
- **THEN** the prompt names `docs/adr/trivoallan/ADR-0012-delivery.md` (Delivery), that track path and both revisions, gives seven steps, and names no other ADR

## ADDED Requirements

### Requirement: The prompts match their fixtures
For each fixture under `test/fixtures/review/`, the prompt `ontrack review` prints for the case that fixture names SHALL be that fixture, byte for byte.

#### Scenario: The sequence prompt
- **WHEN** the tests build the two-ADR tree of the sequence case and call `ontrack review`
- **THEN** the output is `test/fixtures/review/sequence.txt`, byte for byte
