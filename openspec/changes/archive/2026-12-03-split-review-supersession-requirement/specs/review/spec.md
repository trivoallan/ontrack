## REMOVED Requirements

### Requirement: Supersession prompt
**Reason**: At 2,501 characters it stated the supersession prompt's output, its six steps, the numbering of the new ADR, the marking of the superseded ADR and the shared tracking items in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the supersession prompt does not change.

## ADDED Requirements

### Requirement: Supersession prompt output
For a named `accepted` ADR that is not superseded, the prompt SHALL be the supersession prompt, printed to standard output and following the contract in the commands reference, `docs/commands.md`. It names the ADR by its path relative to the project root, with `/` separators, by its title when it has one, and by its reference. It names no other ADR.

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

### Requirement: Frozen decision
The supersession prompt SHALL say that the ADR is `accepted`, that its text is frozen, and that changing the decision takes a new ADR that supersedes it. It SHALL say that the repository's own rules on recording decisions prevail over the prompt.

#### Scenario: A new ADR changes the decision
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it says that the ADR is `accepted` and its text frozen, that changing the decision takes a new ADR that supersedes it, and that the repository's rules on recording decisions prevail over the prompt

### Requirement: Supersession steps
The supersession prompt SHALL tell the agent to take the ADR through six steps, in this order:
1. read the ADR and the repository's rules;
2. establish what changes;
3. carry over every trait key;
4. keep, change or drop the check;
5. present the proposal and wait for agreement;
6. write the new ADR and run `npx ontrack apply`.

#### Scenario: Agreement before writing
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** the instruction to write nothing until the user agrees comes before the instruction to write the new ADR
- **AND** it names `AskUserQuestion` as an example of a question tool
- **AND** the instruction to run `npx ontrack apply` comes after the instruction to write the new ADR

### Requirement: Read before superseding
Step 1 SHALL tell the agent to read the ADR's file in full, and the repository's rules on recording decisions.

#### Scenario: Rules read first
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** step 1 tells the agent to read the ADR's file in full and the repository's rules on recording decisions

### Requirement: What changes
Step 2 SHALL tell the agent to establish what changes in the decision, asking the user when they have not said, and to cite the evidence that supports the change, whether the repository moved since the decision was taken or the decision never matched it, or to say in one line that there is none.

#### Scenario: Evidence for the change
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** step 2 tells the agent to ask the user what changes when they have not said, to cite what moved in the repository or what the decision never matched, and to say so in one line when it finds nothing

### Requirement: Every trait key carried over
Step 3 SHALL tell the agent to list every key under the ADR's `traits:` and propose, for each, the value it keeps or the value it takes, with the evidence for every change, leaving no key out, because a key the new ADR omits is no longer decided.

#### Scenario: Every trait key carried over
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it tells the agent to leave no trait key out, and says that an omitted key is no longer decided

### Requirement: Check carried over
Step 4 SHALL tell the agent, when the ADR has a `check:` command, to propose to keep it, change it or drop it, with the reason.

#### Scenario: Check kept, changed or dropped
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** step 4 tells the agent, when the ADR has a `check:` command, to propose to keep it, change it or drop it, and say why

### Requirement: Supersession proposal
Step 5 SHALL tell the agent to present the proposal: the new ADR's file name, its title, one line per trait key, the check, and the reason for the change; then to stop, ask for the user's agreement with a question tool such as `AskUserQuestion` when the agent has one, and write nothing until the user agrees.

#### Scenario: Proposal before agreement
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** step 5 lists the new ADR's file name, its title, one line per trait key, the check and the reason for the change, and tells the agent to write nothing until the user agrees

### Requirement: New ADR number
The new ADR's file name SHALL be in `docs/adr/local/` and numbered after the highest number ever used in that directory, by a file there or one the git history shows deleted, and after the own ADRs still placed directly in `docs/adr/`, from 0001 when there is none.

#### Scenario: Where the new ADR is written
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it names `docs/adr/local/` as the directory of the new ADR

#### Scenario: Deleted numbers are not reused
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it numbers the new ADR after the highest number ever used in `docs/adr/local/`, deleted files included

### Requirement: Writing the superseding ADR
Step 6 SHALL tell the agent, once the user agrees, to write the new ADR in `docs/adr/local/` with `status: accepted`, the superseded ADR's reference in `supersedes:`, and the traits, in the format the repository's rules prescribe, referring to the superseded ADR for context instead of restating it; then to run `npx ontrack apply`.

#### Scenario: The new ADR refers to the old one
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** step 6 tells the agent to write the new ADR with `status: accepted` and the superseded ADR's reference in `supersedes:`, and to refer to the superseded ADR for context instead of restating it

### Requirement: Marking the superseded ADR
Step 6 SHALL tell the agent to mark the superseded ADR only as the repository's rules spell out, and to leave its file untouched when they do not say what to write in it. The supersession prompt MUST NOT name a status value for the superseded ADR.

#### Scenario: Marking is left to the repository's rules
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it tells the agent to mark the superseded ADR only as the repository's rules spell out, and to leave its file untouched when they do not say what to write in it
- **AND** it does not contain `status: superseded`

### Requirement: Stable supersession text
After the six steps the supersession prompt SHALL hold the tracking-items text of the review prompt, unchanged. Apart from the ADR's path, title and reference, the supersession prompt SHALL be the same text for every ADR.

#### Scenario: Tracking items
- **WHEN** the supersession prompt and the review prompt for a named ADR are compared
- **THEN** both end with the same tracking-items text

#### Scenario: Same text for every ADR
- **WHEN** the supersession prompts for two `accepted` ADRs are compared, with each ADR's path, title and reference removed
- **THEN** they are identical
