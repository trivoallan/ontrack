## MODIFIED Requirements

### Requirement: Read-only and offline
`ontrack review` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the revised ADRs, the tracks `plan` reads. It needs no `package.json` and no `node_modules` to print a prompt for the ADRs under `docs/adr/`: when the tracks cannot be read, it finds no new and no revised ADR. When it then has no prompt to print, it MUST NOT report that nothing is left to review: it SHALL fail with the error `plan` gives, and exit with `1`.

#### Scenario: Tree unchanged
- **WHEN** `ontrack review` runs on a repository with pending ADRs
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

#### Scenario: Nothing to print, tracks unreadable
- **WHEN** `ontrack review` runs where every ADR is ruled and there is no `package.json`
- **THEN** it prints nothing on standard output, the error on stderr names the expected `package.json`, and the exit code is `1`

### Requirement: New ADRs found
A new ADR is one the `plan` capability reports as `new`: its track ships it and the repository holds no copy of it. `ontrack review` SHALL find the new ADRs by reading the tracks, as `plan` does: when the tracks cannot be read, it finds no new ADR and reports no error.

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a repository without `package.json`, with one `proposed` ADR
- **THEN** it prints the sequence prompt for that ADR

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
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

### Requirement: ADRs to import listed
Under the first step, the import prompt SHALL list every new ADR, one per line, in reference order: the path its copy will have, `docs/adr/<namespace>/<file name>`, relative to the repository root, with `/` separators, and its title when it has one.

#### Scenario: The ADRs to import are listed
- **WHEN** the track installed as `platform` ships the new ADRs `SDR-0015-observability.md`, titled `Observability`, and `SDR-0002-localization.md`, titled `Localization`
- **THEN** standard output lists `docs/adr/platform/SDR-0002-localization.md` (Localization), then `docs/adr/platform/SDR-0015-observability.md` (Observability)

### Requirement: Prompt output
The prompt SHALL be printed to standard output. Its text for the tested cases is `test/fixtures/review/sequence.txt`, or `test/fixtures/review/one-adr.txt` for a named ADR. It names each selected ADR by its path relative to the repository root, with `/` separators, and by its title when it has one. For a named ADR, it names that ADR alone; without an argument, it lists the selected ADRs in order, one per line. It SHALL say that an ADR's own instructions on how to rule prevail over the prompt.

#### Scenario: One ADR named
- **WHEN** `ontrack review ADR-0006` selects `trivoallan/ADR-0006-commits`, titled `Commits`
- **THEN** standard output contains `docs/adr/trivoallan/ADR-0006-commits.md` and `Commits`
- **AND** it contains the path of no other ADR

#### Scenario: Own ADR
- **WHEN** `ontrack review ADR-0020-release` selects `local/ADR-0020-release`
- **THEN** standard output contains `docs/adr/ADR-0020-release.md`

### Requirement: Repository with no practice to read
A repository has no practice of its own to read when its files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote. On such a repository, the prompt SHALL tell the agent, at step 2, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose.

#### Scenario: Repository with no practice to read
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 2 describes a repository with no practice of its own to read as one whose files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote
- **AND** it tells the agent, on such a repository, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose

### Requirement: Proposed values and their marks
Step 4 SHALL tell the agent to propose, with its evidence, a value for every trait key the ADR leaves to the repository, and mark it `observed` when the repository does it today, `absent` when it does not and the ruling would make it do so, or `recommended` when the repository has no practice to read and the value is the one the ADR recommends. Where the ADR recommends no value, the agent asks the user for it.

#### Scenario: Observed or absent
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 4 tells the agent to mark every proposed value `observed`, `absent` or `recommended`, and says what each means
- **AND** step 6 tells it to present each trait line with its mark

#### Scenario: No value recommended by the ADR
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 4 says that nothing can be marked `recommended` where the ADR recommends no value, and tells the agent to ask the user for that value

#### Scenario: A recommended value the repository does not follow
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 4 says that, in a repository with a practice to read, a value it does not follow stays `absent`, even when the ADR recommends it

### Requirement: Writing the ruling
Step 7 SHALL tell the agent, once the user agrees, to fill the traits or remove the block when rejected, set the status, write in the ADR the reason for every departure from the recommendation and, when values are marked `recommended`, that they come from the track's recommendation, with no practice to observe, and run `npx ontrack apply`.

#### Scenario: Recommended values recorded
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 7 tells the agent to write in the ADR that the values marked `recommended` come from the track's recommendation, with no practice to observe

### Requirement: Supersession prompt output
For a named `accepted` ADR that is not superseded, the prompt SHALL be the supersession prompt, printed to standard output. Its text for the tested case is `test/fixtures/review/supersession.txt`. It names the ADR by its path relative to the repository root, with `/` separators, by its title when it has one, and by its reference. It names no other ADR.

#### Scenario: Names the ADR and its reference
- **WHEN** `ontrack review ADR-0006` selects the `accepted` ADR `trivoallan/ADR-0006-commits`, titled `Commits`
- **THEN** standard output contains `docs/adr/trivoallan/ADR-0006-commits.md`, `Commits` and `supersedes: [trivoallan/ADR-0006-commits]`
- **AND** it contains the path of no other ADR

#### Scenario: Own ADR
- **WHEN** `ontrack review ADR-0020-release` selects the `accepted` ADR `local/ADR-0020-release`
- **THEN** standard output contains `docs/adr/local/ADR-0020-release.md` and `supersedes: [local/ADR-0020-release]`

#### Scenario: Tree unchanged
- **WHEN** `ontrack review ADR-0001` prints a supersession prompt
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

### Requirement: Revised ADRs
A revised ADR is one the `plan` capability reports as `revised` and whose copy under `docs/adr/` has a status other than `proposed`. Without an argument, when no ADR is new and none is pending, `ontrack review` SHALL select every revised ADR that is not superseded, in reference order. While an ADR is pending, it SHALL select the pending ADRs only. A `proposed` ADR that `plan` reports as `revised` is pending, not revised.

#### Scenario: Revised ADRs once nothing is pending
- **WHEN** `trivoallan/ADR-0001-record-architecture-decisions` is `accepted` at revision `1` and its track ships revision `3`, `trivoallan/ADR-0012-delivery` is `rejected` at revision `1` and its track ships revision `2`, and no ADR is `proposed`
- **THEN** `ontrack review` prints the prompt to rule again, listing both ADRs in that order, and exits with `2`

#### Scenario: Pending ADRs first
- **WHEN** one ADR is revised and another is `proposed`
- **THEN** `ontrack review` prints the sequence prompt for the `proposed` ADR, and does not name the revised one

#### Scenario: A named revised ADR
- **WHEN** the user runs `ontrack review ADR-0012-delivery`, and that ADR is `rejected` and revised
- **THEN** the prompt to rule again is printed for it, and the exit code is `2`

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a repository without `package.json`, whose ADRs are all `accepted`
- **THEN** standard output is empty and the exit code is `0`

### Requirement: Rule-again prompt output
For revised ADRs, the prompt SHALL be printed to standard output. Its text for the tested cases is `test/fixtures/review/revision.txt` for one ADR and `test/fixtures/review/revisions.txt` for several. It names each ADR by its path relative to the repository root, with `/` separators, and by its title when it has one; next to it, the path of the track's copy, relative to the same root, the revision the repository ruled on and the revision the track asks. For a named ADR, the prompt names that ADR alone. Without an argument, it lists every revised ADR and gives the steps once.

#### Scenario: One revised ADR
- **WHEN** `ontrack review ADR-0012-delivery` selects the revised ADR `trivoallan/ADR-0012-delivery`, titled `Delivery`, ruled on revision `1`, whose track asks revision `2` in `node_modules/trivoallan/adr/ADR-0012-delivery.md`
- **THEN** the prompt names `docs/adr/trivoallan/ADR-0012-delivery.md` (Delivery), that track path and both revisions, gives seven steps, and names no other ADR

### Requirement: Exit codes
`ontrack review` SHALL exit with `2` when it prints a prompt, because a ruling is pending. When no ADR is new, none is pending, none is revised and no argument is given, it SHALL exit with `0`, leave standard output empty, and say on standard error that no ADR is `proposed` or revised. Errors exit with `1`.

#### Scenario: Prompt printed
- **WHEN** `ontrack review` runs on a repository with one `proposed` ADR
- **THEN** the exit code is `2`

#### Scenario: Import prompt printed
- **WHEN** `ontrack review` runs on a repository whose only pending work is one new ADR
- **THEN** the exit code is `2`

#### Scenario: Nothing to review
- **WHEN** `ontrack review` runs on a repository whose ADRs are all `accepted` or `rejected`, none is revised and none is new
- **THEN** standard output is empty, standard error says no ADR is `proposed` or revised, and the exit code is `0`

#### Scenario: No ADR directory
- **WHEN** `ontrack review` runs in a directory without `docs/adr/`
- **THEN** standard output is empty and the exit code is `0`
