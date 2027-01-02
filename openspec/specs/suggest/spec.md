# suggest Specification

## Purpose
`ontrack suggest` prints a prompt that asks a coding agent to audit the repository once, when it adopts ontrack, for the decisions it holds and never recorded: propose at most five, each with its evidence, and record as ADRs only those the user agrees to.

## Requirements

### Requirement: Read-only and offline
`ontrack suggest` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the ADRs its tracks would import, the tracks `plan` reads. It needs no `package.json` and no `node_modules`: when the tracks cannot be read, it lists no ADR to import and reports no error. It SHALL always print a prompt and exit with `2`.

#### Scenario: Tree unchanged
- **WHEN** `ontrack suggest` runs on a repository with ADRs under `docs/adr/`
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed, and the exit code is `2`

#### Scenario: No package.json
- **WHEN** `ontrack suggest` runs in a directory with no `package.json` and no `docs/adr/`
- **THEN** it prints the prompt, standard error is empty, and the exit code is `2`

### Requirement: ADRs already here
The prompt SHALL list every ADR the repository holds, as the `instructions` capability reads them, in reference order: its path, its title and its status. It SHALL then list the ADRs the `plan` capability reports as `new`, at the path `apply` would write them, with their titles. A list with no entry SHALL be replaced by one line saying there is none. The line saying that a decision one of them covers must not be recorded again SHALL follow the lists, unless both have no entry.

#### Scenario: Held and new ADRs
- **WHEN** the repository holds `docs/adr/local/ADR-0001-a.md`, `accepted`, and the track installed as `platform` ships `ADR-0002-b.md`, of which the repository holds no copy
- **THEN** the prompt lists `docs/adr/local/ADR-0001-a.md` with its title and `accepted`, and lists `docs/adr/platform/ADR-0002-b.md` among the ADRs to import

#### Scenario: Nothing held
- **WHEN** there is no `docs/adr/` and the tracks cannot be read
- **THEN** the prompt says that the repository holds no ADR and that no ADR is to import, and holds no line on decisions already covered

#### Scenario: Nothing to import
- **WHEN** the repository holds `docs/adr/local/ADR-0001-a.md` and its tracks would import no ADR
- **THEN** the line on decisions already covered follows the lists

### Requirement: Audit steps
The prompt SHALL ask a coding agent to audit the repository once, for the decisions it holds and has not recorded, and SHALL state seven steps, in this order:
1. read the rules on recording decisions;
2. look for decisions;
3. keep the candidates with a credible alternative;
4. drop the candidates an ADR covers;
5. propose at most five candidates;
6. present them and wait for agreement;
7. record the candidates the user agrees to.

#### Scenario: Agreement before writing
- **WHEN** a coding agent follows the prompt
- **THEN** the prompt tells it to write nothing until the user agrees

### Requirement: Fixed audit text
The prompt MUST NOT name a convention, a tool or a value specific to a repository: it is fixed text plus paths, titles and statuses, and the aliases of the tracks the visibility paragraph names.

#### Scenario: Same text for every repository
- **WHEN** the prompts `ontrack suggest` prints for two repositories that need no visibility paragraph are compared, with their lists of ADRs removed
- **THEN** they are identical

### Requirement: Rules read first
Step 1 SHALL tell the agent to read the rules of the repository on recording decisions, in AGENTS.md and in the ADR they come from.

#### Scenario: Rules on recording decisions
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 1 tells the agent to read the rules of the repository on recording decisions, in AGENTS.md and in the ADR they come from

### Requirement: Where decisions are found
Step 2 SHALL tell the agent to look for decisions in the repository, in this order of weight: review comments a maintainer repeats on pull requests, reversals in the git history (a dependency, tool or pattern replaced by another), rules written by hand in AGENTS.md or CLAUDE.md that no ADR backs, design notes and change proposals, archived ones included, where a choice was argued, then configuration and dependencies.

#### Scenario: Review comments weigh most
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 2 names review comments a maintainer repeats first and configuration and dependencies last

### Requirement: Forge that cannot be read
Step 2 SHALL tell the agent, when the forge cannot be read, or holds no review comment, to say so in one line and go on with the other sources.

#### Scenario: No review comment
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 2 tells the agent, when the forge cannot be read or holds no review comment, to say so in one line and go on with the other sources

### Requirement: A credible alternative
Step 3 SHALL tell the agent to keep a candidate only when a credible alternative exists, one that an agent or a newcomer could take instead: a fact with no alternative is not a decision.

#### Scenario: A fact is not a decision
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 3 says that a fact with no alternative is not a decision

### Requirement: Candidates already covered
Step 4 SHALL tell the agent to drop a candidate that an `accepted` ADR in force already covers. When the ADR that covers it is `proposed`, or among the ADRs to import, the agent drops it and says that `npx ontrack review` rules it. An ADR that only mentions a fact in passing does not cover it.

#### Scenario: Covered by a track
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt tells the agent to drop a candidate an ADR already covers, and to point to `npx ontrack review` when that ADR is `proposed` or to import

### Requirement: At most five candidates
Step 5 SHALL tell the agent to merge into one the candidates a single decision explains, and to propose at most five candidates, the weightiest first. When none is left, the agent says so and stops.

#### Scenario: At most five
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt limits the candidates to five, each with its evidence and the alternative it rules out

### Requirement: What a candidate holds
Step 5 SHALL give each candidate a title, the decision in one sentence, the alternative it rules out, the traits that state it (keys under a top-level key that no ADR in force uses), a check command when one can verify it, and its evidence, each piece cited as a file and line, a commit, or a review comment.

#### Scenario: Evidence cited
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 asks for each candidate's evidence, each piece cited as a file and line, a commit, or a review comment

### Requirement: Audit agreement
Step 6 SHALL tell the agent to present the candidates, with their traits and checks and the file name each new ADR would take, then to stop and ask the user which ones to record, with a question tool such as `AskUserQuestion` when it has one, and to write nothing until the user agrees.

#### Scenario: Question tool
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt names `AskUserQuestion` as an example of a question tool

### Requirement: Audit numbering
The file name each new ADR would take SHALL be in `docs/adr/local/` and numbered after the highest number ever used in that directory, by a file there or one the git history shows deleted, and after the repository's own ADRs still placed directly in `docs/adr/`, from 0001 when there is none.

#### Scenario: Deleted numbers are not reused
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt numbers a new ADR after the highest number ever used in `docs/adr/local/`, deleted files included

### Requirement: Recording the candidates
Step 7 SHALL tell the agent, for each candidate the user agrees to, to write the new ADR in `docs/adr/local/`, in the format the repository's rules prescribe, with `status: accepted`, `supersedes: []`, its traits under `traits:` and its check under `check:` when it has one, its context drawn from the evidence; then to run `npx ontrack apply` to update AGENTS.md, which an ADR with neither traits nor `instructions:` does not reach.

#### Scenario: Traits so the decision reaches AGENTS.md
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt asks for traits under a top-level key that no ADR in force uses, and says that an ADR with neither traits nor `instructions:` does not reach AGENTS.md

#### Scenario: Apply after writing
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt ends the writing step with `npx ontrack apply`

### Requirement: Contract documented
`docs/commands/suggest.md` SHALL be the page `ontrack suggest`, and state what the command prints, its exit code, and the steps of its prompt.

#### Scenario: Section present
- **WHEN** the documentation is built
- **THEN** `docs/commands/suggest.md` has the title `ontrack suggest`

### Requirement: Visibility to declare
When at least one track `plan` reads declares `visibility: private`, and the repository's package.json declares no visibility under its `ontrack` key, the prompt SHALL hold one paragraph between the line that follows the lists of ADRs and step 1. It names those tracks by alias, in alias order, and says that until the repository declares its visibility, `npx ontrack plan` cannot tell whether their ADRs become public here. Otherwise the prompt SHALL hold no such paragraph.

#### Scenario: Private track, undeclared repository
- **WHEN** the track installed as `platform` declares `visibility: private` and the repository's package.json has no `ontrack` key
- **THEN** the prompt holds, before step 1, a paragraph that starts with "The track `platform` declares itself private", and the tree is unchanged

#### Scenario: Several private tracks
- **WHEN** the tracks installed as `platform` and `b` both declare `visibility: private` and the repository declares no visibility
- **THEN** the paragraph starts with "The tracks `b`, `platform` declare themselves private"

#### Scenario: Nothing to declare
- **WHEN** the repository declares `public` or `private`, or no track declares `visibility: private`
- **THEN** the prompt holds no visibility paragraph

### Requirement: The agent proposes the visibility
The visibility paragraph SHALL ask the agent to find out who can read the repository, from the forge for instance, and to propose to the user, apart from the candidates and even when none is left, to declare it under the `ontrack` key of its package.json, `"visibility": "public"` or `"visibility": "private"`, with its evidence. It SHALL tell the agent to write it only when the user agrees, then to run `npx ontrack plan`. ontrack MUST NOT infer the repository's visibility itself.

#### Scenario: Agreement before writing the key
- **WHEN** the prompt holds the visibility paragraph
- **THEN** the paragraph names both values and tells the agent to write the key only when the user agrees

### Requirement: Title of a recorded candidate
Step 7 SHALL ask for each new ADR's title under the frontmatter `title:` key, and say that AGENTS.md and `check` show it as written, with the text of the `decide` prompt.

#### Scenario: Title under title:
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 holds `its title under \`title:\`, which AGENTS.md and \`check\` show as written`

### Requirement: Format when the repository holds no ADR
When the repository holds no ADR, the prompt SHALL add a paragraph after the ADR lists that gives the file name `ADR-NNNN-<slug>.md`, links to the frontmatter keys ontrack reads, and points to a track that rules the format.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` runs in a repository that holds no ADR
- **THEN** the paragraph follows the lists, before step 1

#### Scenario: One ADR here
- **WHEN** the repository holds an ADR
- **THEN** the prompt has no such paragraph

### Requirement: Exit code explained in the prompt
The prompt SHALL end with a line saying that ontrack exits with `2` after printing it because there is a prompt to follow, not because it failed, in the text form and in the `prompt` of `--json`.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints a prompt
- **THEN** its last line says that the exit code `2` means a prompt to follow, not an error

### Requirement: Steps without rules
When the repository holds no ADR, step 1 SHALL ask to read AGENTS.md when there is one and the format above, and step 7 SHALL ask for the new ADR in the format above, without naming the repository's rules.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` runs in a repository that holds no ADR
- **THEN** steps 1 and 7 refer to the format above, and the prompt names no rules of the repository

#### Scenario: One ADR here
- **WHEN** the repository holds an ADR
- **THEN** steps 1 and 7 name the repository's rules, as before

### Requirement: Body and slug of the format
The format paragraph SHALL say that `<slug>` is the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens, and that the body gives the context, the decision and the alternative it rules out, and its consequences.

#### Scenario: A title with accents
- **WHEN** `ontrack suggest` prints the format paragraph
- **THEN** it says how to write `<slug>` for accented letters and what the body gives

### Requirement: Frontmatter keys inline
The format paragraph SHALL name the frontmatter keys ontrack reads with their shape, and keep the link to their page.

#### Scenario: No ADR here
- **WHEN** `ontrack suggest` prints the format paragraph
- **THEN** it names `title`, `status`, `supersedes`, `traits`, `check` and `instructions` with their shape

### Requirement: An ADR with no check
Step 7 SHALL say that, without a check, `npx ontrack check` lists the ADR as unchecked, which is fine.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 says that an unchecked ADR is fine

### Requirement: Language of the new ADR
Step 7 SHALL tell the agent to write the new ADR in the language the rules in force give the documentation, or else in the language of the user's request.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 names the language of the documentation, and else the language of the request

### Requirement: Keys of a track the user names
Step 5 SHALL tell the agent that, when the user names a track that decides the subject, the traits take the keys that track uses for it.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 asks for the keys of a track the user names that decides the subject

### Requirement: A check against existing history
Step 5 SHALL say that a check verifies the decision from now on: when files or history the repository already holds would fail it, the agent says so with the proposal and lets the user choose to fix them, narrow the check, or record none, and never pins a commit hash in it.

#### Scenario: The repository already fails the check
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 says that a check verifies the decision from now on, that what fails it goes to the user to fix, narrow the check, or record none, and that a check never pins a commit hash

### Requirement: A check reads the decided traits
Step 5 SHALL say that a check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 names `ONTRACK_TRAITS` as what a check reads

### Requirement: A check line written as valid YAML
Step 5 SHALL say to write the `check:` value as valid YAML on one line: when the command holds `: ` or starts with a quote, wrap it in the quotes it does not contain, or move it into a script.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 says to quote a `check:` value that holds `: `

### Requirement: Reminder of what apply would import
The `suggest` prompt SHALL hold, after its steps, a reminder when `apply` would import ADRs that an entry under `ontrack.import` would leave out. The reminder SHALL give their number for each track and that entry, and have the agent tell the user and ask before it runs `apply`. Otherwise the prompt SHALL hold no such reminder.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, the repository holds `ADR-0006` only, two others are `proposed` in the track, and `ontrack suggest` runs
- **THEN** the prompt says that `apply` would also import 2 ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: A track imported on demand
- **WHEN** `platform` has an entry under `ontrack.import`
- **THEN** the prompt holds no such reminder
