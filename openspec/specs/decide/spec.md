# decide Specification

## Purpose
`ontrack decide` prints a prompt that asks a coding agent to record, with the user, one new decision the user's request states: check that no ADR already decides it, propose it with its evidence and traits, and write it as an accepted ADR in `docs/adr/local/` only once the user agrees.

## Requirements

### Requirement: Read-only and offline
`ontrack decide` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the ADRs to import, the tracks `plan` reads. It does not read the repository's code, configuration or history (`local/ADR-0029`). It needs no `package.json` and no `node_modules`: when the tracks cannot be read, it finds no ADR to import and reports no error.

#### Scenario: Tree unchanged
- **WHEN** `ontrack decide` runs on a repository with ADRs under `docs/adr/`
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

#### Scenario: No package.json
- **WHEN** `ontrack decide` runs in a directory with no `package.json` and no `docs/adr/`
- **THEN** it prints the prompt, standard error is empty, and the exit code is `2`

### Requirement: ADRs already here
The prompt SHALL list the ADRs the repository holds and the ADRs its tracks would import, as the `suggest` prompt lists them, with the same text: paths, titles and statuses in reference order, and one line saying there is none when a list has no entry.

#### Scenario: Same lists as suggest
- **WHEN** `ontrack decide` and `ontrack suggest` run on the same repository
- **THEN** both prompts hold the same list of ADRs held and the same list of ADRs to import

### Requirement: Decision steps
The prompt SHALL ask a coding agent to record, with the user, one new decision of the repository: the one the user's request states. It SHALL state seven steps, in this order:
1. read the rules on recording decisions;
2. establish the decision;
3. stop when an ADR already decides it;
4. start from what the repository does today;
5. propose the traits and the check;
6. present the proposal and wait for agreement;
7. write the new ADR and run `npx ontrack apply`.

#### Scenario: Agreement before writing
- **WHEN** `ontrack decide` prints its prompt
- **THEN** the instruction to write nothing until the user agrees comes before the instruction to write the new ADR
- **AND** it names `AskUserQuestion` as an example of a question tool
- **AND** the instruction to run `npx ontrack apply` comes after the instruction to write the new ADR

### Requirement: Fixed decision text
The prompt MUST NOT name a convention, a tool or a value specific to a repository: it is fixed text plus paths, titles and statuses. The reminder for a public repository is fixed text too.

#### Scenario: Same text apart from the lists
- **WHEN** the prompts `ontrack decide` prints for two repositories that declare the same visibility are compared, with their lists of ADRs removed
- **THEN** they are identical

### Requirement: Rules read before deciding
Step 1 SHALL tell the agent to read the rules of the repository on recording decisions, in AGENTS.md and in the ADR they come from, and to write nothing yet.

#### Scenario: Nothing written at step 1
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 1 tells the agent to read the rules on recording decisions, in AGENTS.md and in the ADR they come from, and to write nothing yet

### Requirement: Decision established
Step 2 SHALL tell the agent to establish the decision from the user's request, asking the user what is decided when the request does not say, and to name the alternative it rules out. When no credible alternative exists, the agent says that a fact with no alternative is not a decision, and stops.

#### Scenario: No alternative, no decision
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 2 tells the agent to name the alternative the decision rules out, and, when none is credible, to say that a fact with no alternative is not a decision and stop

### Requirement: Decision already taken
Step 3 SHALL tell the agent, when an `accepted` ADR in force already decides it, to stop, name that ADR, and propose `npx ontrack review <its reference>` to supersede it; when the ADR that decides it is `proposed`, or among the ADRs to import, to stop and say that `npx ontrack review` rules it.

#### Scenario: An existing decision is superseded, not duplicated
- **WHEN** `ontrack decide` prints its prompt
- **THEN** the instruction to look for an ADR that already decides the same thing comes before the instruction to propose traits
- **AND** it names `npx ontrack review`

### Requirement: Practice of the repository
Step 4 SHALL tell the agent to start from what the repository does today on the subject, to cite the evidence as a file and line, a commit, or a review comment, and to say so where it does nothing.

#### Scenario: Evidence cited
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 4 tells the agent to start from what the repository does today, to cite each piece of evidence as a file and line, a commit, or a review comment, and to say so where it does nothing

### Requirement: Decision traits
Step 5 SHALL tell the agent to propose the traits that state the decision, under a top-level key that no ADR in force uses, or to say that it has none, since an ADR with neither traits nor `instructions:` does not reach AGENTS.md; and to propose a check command when one can verify it.

#### Scenario: Traits so the decision reaches AGENTS.md
- **WHEN** `ontrack decide` prints its prompt
- **THEN** it asks for traits under a top-level key that no ADR in force uses, and says that an ADR with neither traits nor `instructions:` does not reach AGENTS.md

### Requirement: Decision proposal
Step 6 SHALL tell the agent to present the proposal: a title, the decision in one sentence, the alternative it rules out, the traits, the check, the evidence, and the file name the new ADR would take, with the numbering text the supersession prompt and the `suggest` prompt share; then to stop, ask the user for agreement with a question tool such as `AskUserQuestion` when the agent has one, and write nothing until the user agrees.

#### Scenario: Deleted numbers are not reused
- **WHEN** `ontrack decide` prints its prompt
- **THEN** it holds the numbering text of the supersession prompt, which numbers a new ADR after the highest number ever used in `docs/adr/local/`, deleted files included

### Requirement: Recording the decision
Step 7 SHALL tell the agent, once the user agrees, to write the new ADR in `docs/adr/local/`, in the format the repository's rules prescribe, with `status: accepted`, `supersedes: []`, its traits under `traits:` and its check under `check:` when it has one, its context drawn from the evidence; then to run `npx ontrack apply`.

#### Scenario: Nothing superseded
- **WHEN** `ontrack decide` prints its prompt
- **THEN** it contains `supersedes: []`

### Requirement: No argument
`ontrack decide` SHALL take no positional argument: the decision is in the user's request, which the agent holds. An argument SHALL be refused with the code `E001`.

#### Scenario: An argument
- **WHEN** the user runs `ontrack decide "Use pnpm"`
- **THEN** standard error carries `E001` and the exit code is `1`

### Requirement: Exit codes
`ontrack decide` SHALL exit with `2` when it prints its prompt, as `suggest` does: it always prints a prompt to follow. It SHALL exit with `1` when `docs/adr/` cannot be read, with the error `instructions` gives for the same files.

#### Scenario: Prompt printed
- **WHEN** `ontrack decide` runs on any repository whose ADRs can be read
- **THEN** the exit code is `2`

#### Scenario: Unreadable ADRs
- **WHEN** `docs/adr/ADR-0001.md` and `docs/adr/local/ADR-0001.md` both exist
- **THEN** standard error carries the code `E201` and the exit code is `1`

### Requirement: Contract documented
`docs/commands/decide.md` SHALL be the page `ontrack decide`, and state what the command prints, its exit code, and the steps of its prompt.

#### Scenario: Section present
- **WHEN** `docs/commands/decide.md` is read
- **THEN** it has the title `ontrack decide`, with the exit code and the seven steps

### Requirement: Title of the new ADR
Step 7 SHALL ask for the new ADR's title under the frontmatter `title:` key, and say that AGENTS.md and `check` show it as written.

#### Scenario: Title under title:
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 7 holds `its title under \`title:\`, which AGENTS.md and \`check\` show as written`

### Requirement: Format when the repository holds no ADR
When the repository holds no ADR, the prompt SHALL add the paragraph of the `suggest` prompt on the format, with the same text.

#### Scenario: No ADR here
- **WHEN** `ontrack decide` runs in a repository that holds no ADR
- **THEN** the paragraph follows the lists, before step 1

### Requirement: Exit code explained in the prompt
The prompt SHALL end with a line saying that ontrack exits with `2` after printing it because there is a prompt to follow, not because it failed, in the text form and in the `prompt` of `--json`.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints a prompt
- **THEN** its last line says that the exit code `2` means a prompt to follow, not an error

### Requirement: Steps without rules
When the repository holds no ADR, step 1 SHALL ask to read AGENTS.md when there is one and the format above, and step 7 SHALL ask for the new ADR in the format above, without naming the repository's rules.

#### Scenario: No ADR here
- **WHEN** `ontrack decide` runs in a repository that holds no ADR
- **THEN** steps 1 and 7 refer to the format above, and the prompt names no rules of the repository

#### Scenario: One ADR here
- **WHEN** the repository holds an ADR
- **THEN** steps 1 and 7 name the repository's rules, as before

### Requirement: Body and slug of the format
The format paragraph SHALL say that `<slug>` is the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens, and that the body gives the context, the decision and the alternative it rules out, and its consequences.

#### Scenario: A title with accents
- **WHEN** `ontrack decide` prints the format paragraph
- **THEN** it says how to write `<slug>` for accented letters and what the body gives

### Requirement: Frontmatter keys inline
The format paragraph SHALL name the frontmatter keys ontrack reads with their shape, and keep the link to their page.

#### Scenario: No ADR here
- **WHEN** `ontrack decide` prints the format paragraph
- **THEN** it names `title`, `status`, `supersedes`, `traits`, `check` and `instructions` with their shape

### Requirement: An ADR with no check
Step 7 SHALL say that, without a check, `npx ontrack check` lists the ADR as unchecked, which is fine.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 7 says that an unchecked ADR is fine

### Requirement: Language of the new ADR
Step 7 SHALL tell the agent to write the new ADR in the language the rules in force give the documentation, or else in the language of the user's request.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 7 names the language of the documentation, and else the language of the request

### Requirement: Keys of a track the user names
Step 5 SHALL tell the agent that, when the user names a track that decides the subject, the traits take the keys that track uses for it.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 5 asks for the keys of a track the user names that decides the subject

### Requirement: A check against existing history
Step 5 SHALL say that a check verifies the decision from now on: when files or history the repository already holds would fail it, the agent says so with the proposal and lets the user choose to fix them, narrow the check, or record none, and never pins a commit hash in it.

#### Scenario: The repository already fails the check
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 5 says that a check verifies the decision from now on, that what fails it goes to the user to fix, narrow the check, or record none, and that a check never pins a commit hash

### Requirement: A check reads the decided traits
Step 5 SHALL say that a check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 5 names `ONTRACK_TRAITS` as what a check reads

### Requirement: A check line written as valid YAML
Step 5 SHALL say to write the `check:` value as valid YAML on one line: when the command holds `: ` or starts with a quote, wrap it in the quotes it does not contain, or move it into a script.

#### Scenario: A prompt is printed
- **WHEN** `ontrack decide` prints its prompt
- **THEN** step 5 says to quote a `check:` value that holds `: `

### Requirement: Reminder in a public repository
When the repository's package.json declares `"visibility": "public"` under its `ontrack` key, the prompt SHALL hold, after its steps, the reminder of the `review` prompts, with the same text. When the repository declares `private`, no visibility or an unknown value, the prompt SHALL hold no reminder.

#### Scenario: Public repository
- **WHEN** the repository declares `public` and `ontrack decide` prints its prompt
- **THEN** the prompt holds the same reminder as `ontrack review`, before the line on the exit code

#### Scenario: Private, undeclared or unknown
- **WHEN** the repository declares `private`, nothing, or `internal`
- **THEN** the prompt is the same in the three cases, and holds no reminder

### Requirement: Reminder of what apply would import
The `decide` prompt SHALL hold, after its steps, a reminder when `apply` would import ADRs that an entry under `ontrack.import` would leave out. The reminder SHALL give their number for each track and that entry, and have the agent tell the user and ask before it runs `apply`. Otherwise the prompt SHALL hold no such reminder.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, the repository holds `ADR-0006` only, two others are `proposed` in the track, and `ontrack decide` runs
- **THEN** the prompt says that `apply` would also import 2 ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: A track imported on demand
- **WHEN** `platform` has an entry under `ontrack.import`
- **THEN** the prompt holds no such reminder
