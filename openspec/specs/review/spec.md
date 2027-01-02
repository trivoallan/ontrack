# review Specification

## Purpose
`ontrack review` prints a prompt that asks a coding agent to review the `proposed` ADRs of the repository, every one in sequence or a single named one: propose a ruling from the ADR's recommendation and the repository's evidence, and write it only once the user agrees.

## Requirements

### Requirement: Read-only and offline
`ontrack review` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads `docs/adr/` and, to find the revised ADRs, the tracks `plan` reads. It needs no `package.json` and no `node_modules` to print a prompt for the ADRs under `docs/adr/`: when the tracks cannot be read, it finds no new and no revised ADR. When it then has no prompt to print, it MUST NOT report that nothing is left to review: it SHALL fail with the error `plan` gives, and exit with `1`.

#### Scenario: Tree unchanged
- **WHEN** `ontrack review` runs on a repository with pending ADRs
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

#### Scenario: Nothing to print, tracks unreadable
- **WHEN** `ontrack review` runs where every ADR is ruled and there is no `package.json`
- **THEN** it prints nothing on standard output, the error on stderr names the expected `package.json`, and the exit code is `1`

### Requirement: Pending ADRs
The ADRs read, their references, identifiers, statuses and titles SHALL be those of the `instructions` capability. A pending ADR is one whose status is `proposed`. A conflict between the traits of decided ADRs MUST NOT prevent `ontrack review` from printing a prompt.

#### Scenario: Conflict elsewhere
- **WHEN** two `accepted` ADRs share the top-level trait key `commits`, and `trivoallan/ADR-0002-localization` is `proposed`
- **THEN** `ontrack review` prints a prompt that lists `trivoallan/ADR-0002-localization`

### Requirement: New ADRs found
A new ADR is one the `plan` capability reports as `new`: its track ships it and the repository holds no copy of it. An `available` ADR is not one. `ontrack review` SHALL find the new ADRs by reading the tracks, as `plan` does: when the tracks cannot be read, it finds no new ADR and reports no error.

#### Scenario: Only available ADRs
- **WHEN** `ontrack review` runs on a repository whose only track is on-demand, with `available` ADRs and no copy
- **THEN** it prints no prompt, says on standard error that nothing is to review, and exits with `0`

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a repository without `package.json`, with one `proposed` ADR
- **THEN** it prints the sequence prompt for that ADR

### Requirement: New ADRs imported first
Without an argument, when at least one ADR is new, `ontrack review` SHALL print the import prompt, whether or not other ADRs are pending or revised, and SHALL name no pending and no revised ADR.

#### Scenario: New ADRs and nothing else
- **WHEN** the track installed as `platform` ships `SDR-0015-observability.md`, the repository holds no copy of it, and no ADR is `proposed` or revised
- **THEN** `ontrack review` prints the import prompt, and exits with `2`

#### Scenario: New ADRs before pending ones
- **WHEN** one ADR is new and another is `proposed`
- **THEN** `ontrack review` prints the import prompt, and standard output does not contain the path of the `proposed` ADR

#### Scenario: New ADRs before revised ones
- **WHEN** one ADR is new, another is `accepted` and revised, and no ADR is `proposed`
- **THEN** `ontrack review` prints the import prompt, and not the prompt to rule again

### Requirement: New ADRs not named
With an argument, `ontrack review` SHALL NOT consider new ADRs.

#### Scenario: A named ADR that is not imported
- **WHEN** the user runs `ontrack review SDR-0015`, and the only ADR with that identifier is new
- **THEN** standard error names `SDR-0015`, standard output is empty and the exit code is `1`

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

### Requirement: ADRs to import listed
Under the first step, the import prompt SHALL list every new ADR, one per line, in reference order: the path its copy will have, `docs/adr/<namespace>/<file name>`, relative to the repository root, with `/` separators, and its title when it has one.

#### Scenario: The ADRs to import are listed
- **WHEN** the track installed as `platform` ships the new ADRs `SDR-0015-observability.md`, titled `Observability`, and `SDR-0002-localization.md`, titled `Localization`
- **THEN** standard output lists `docs/adr/platform/SDR-0002-localization.md` (Localization), then `docs/adr/platform/SDR-0015-observability.md` (Observability)

### Requirement: Import warnings
The import prompt SHALL say that `apply` writes nothing to an ADR the repository has ruled, that `review` exits with `2` when it prints a prompt and that this is not an error, and that the agent stops and reports the error when `apply` fails.

#### Scenario: Exit code 2 is not an error
- **WHEN** `ontrack review` prints the import prompt
- **THEN** it says that `apply` writes nothing to an ADR the repository has ruled, that the agent stops and reports the error when `apply` fails, and that `review` exits with `2` when it prints a prompt, which is not an error

### Requirement: Every pending ADR
Without an argument, when no ADR is new (see New ADRs), `ontrack review` SHALL select every pending ADR, in reference order, the order `instructions` lists them in.

#### Scenario: Reference order
- **WHEN** `local/ADR-0020-release`, `trivoallan/ADR-0002-localization` and `trivoallan/ADR-0006-commits` are `proposed`
- **THEN** the prompt lists `docs/adr/ADR-0020-release.md`, `docs/adr/trivoallan/ADR-0002-localization.md` and `docs/adr/trivoallan/ADR-0006-commits.md`, in that order

#### Scenario: Decided ADRs are skipped
- **WHEN** `trivoallan/ADR-0001-record-architecture-decisions` is `accepted` and `trivoallan/ADR-0002-localization` is `proposed`
- **THEN** the prompt lists `docs/adr/trivoallan/ADR-0002-localization.md` and not `docs/adr/trivoallan/ADR-0001-record-architecture-decisions.md`

#### Scenario: A single pending ADR
- **WHEN** only `trivoallan/ADR-0002-localization` is `proposed`
- **THEN** the prompt is the sequence prompt, with a list of one ADR

### Requirement: ADR named by the argument
With an argument, `ontrack review` SHALL select the ADR it names. An argument holding a `/` names an ADR by its reference. Any other argument names every ADR, in any directory, whose file name without `.md` or whose identifier equals it.

#### Scenario: By reference
- **WHEN** the user runs `ontrack review trivoallan/ADR-0006-commits` and that ADR is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

#### Scenario: By identifier
- **WHEN** the user runs `ontrack review ADR-0006`, and `docs/adr/trivoallan/ADR-0006-commits.md` has `adr: ADR-0006` and is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

#### Scenario: By file name
- **WHEN** the user runs `ontrack review ADR-0006-commits` and `docs/adr/trivoallan/ADR-0006-commits.md` is `proposed`
- **THEN** the prompt is for `trivoallan/ADR-0006-commits`

### Requirement: Exactly one ADR named
The argument MUST name exactly one ADR. Otherwise the command fails with exit code `1`, standard output stays empty, and standard error names the argument and says why: no such ADR, or several ADRs, listing their references.

#### Scenario: Unknown
- **WHEN** the user runs `ontrack review ADR-0099` and no ADR has that file name or identifier
- **THEN** standard error names `ADR-0099`, standard output is empty and the exit code is `1`

#### Scenario: Ambiguous
- **WHEN** the user runs `ontrack review ADR-0006`, and both `local/ADR-0006-release` and `trivoallan/ADR-0006-commits` have that identifier
- **THEN** standard error names both references, standard output is empty and the exit code is `1`

### Requirement: ADRs that can be named
The named ADR MUST be either revised (see Revised ADRs), pending, or `accepted` and not superseded; supersession is that of the `instructions` capability: an ADR is superseded when another `accepted` ADR names it in `supersedes:`. Otherwise the command fails with exit code `1`, standard output stays empty, and standard error names the argument and says why: the ADR's status, or the reference of the ADR that supersedes it.

#### Scenario: Already superseded
- **WHEN** the user runs `ontrack review ADR-0006`, `trivoallan/ADR-0006-commits` is `accepted`, and the `accepted` ADR `local/ADR-0001-commits` has `supersedes: [trivoallan/ADR-0006-commits]`
- **THEN** standard error names `trivoallan/ADR-0006-commits` and `local/ADR-0001-commits`, standard output is empty and the exit code is `1`

#### Scenario: Superseded by a proposed ADR
- **WHEN** the user runs `ontrack review ADR-0006`, `trivoallan/ADR-0006-commits` is `accepted`, and the only ADR naming it in `supersedes:` is `proposed`
- **THEN** standard output holds the supersession prompt for `trivoallan/ADR-0006-commits`

#### Scenario: Rejected
- **WHEN** the user runs `ontrack review ADR-0013` and that ADR is `rejected`
- **THEN** standard error names `trivoallan/ADR-0013-frontend` and `rejected`, standard output is empty and the exit code is `1`

### Requirement: Prompt for a named ADR
A revised ADR SHALL yield the prompt to rule again, whatever its status, or the re-read prompt when it is superseded. A pending ADR SHALL yield the review prompt. An `accepted` ADR that is neither revised nor superseded SHALL yield the supersession prompt.

#### Scenario: Already ruled
- **WHEN** the user runs `ontrack review ADR-0001`, that ADR is `accepted`, and no `accepted` ADR names it in `supersedes:`
- **THEN** standard output holds the supersession prompt for `trivoallan/ADR-0001-record-architecture-decisions`, and the exit code is `2`

#### Scenario: Conflict elsewhere does not stop a supersession
- **WHEN** two `accepted` ADRs share the trait key `commits.tool`, and the user runs `ontrack review` naming one of them
- **THEN** standard output holds the supersession prompt for the named ADR

#### Scenario: Revised and superseded
- **WHEN** the user runs `ontrack review ADR-0012-delivery`, that ADR is revised, and the `accepted` ADR `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** standard output holds the re-read prompt, which names both, and the exit code is `2`

### Requirement: Prompt output
The prompt SHALL be printed to standard output. Its text for the tested cases is `test/fixtures/review/sequence.txt`, or `test/fixtures/review/one-adr.txt` for a named ADR. It names each selected ADR by its path relative to the repository root, with `/` separators, and by its title when it has one. For a named ADR, it names that ADR alone; without an argument, it lists the selected ADRs in order, one per line. It SHALL say that an ADR's own instructions on how to rule prevail over the prompt.

#### Scenario: One ADR named
- **WHEN** `ontrack review ADR-0006` selects `trivoallan/ADR-0006-commits`, titled `Commits`
- **THEN** standard output contains `docs/adr/trivoallan/ADR-0006-commits.md` and `Commits`
- **AND** it contains the path of no other ADR

#### Scenario: Own ADR
- **WHEN** `ontrack review ADR-0020-release` selects `local/ADR-0020-release`
- **THEN** standard output contains `docs/adr/ADR-0020-release.md`

### Requirement: Stable prompt text
The ruling steps and the tracking-items text SHALL be the same text in both forms of the prompt. Apart from the ADR's path and title, the prompt for a named pending ADR SHALL be the same text for every ADR. The output SHALL be the same for the same files, whatever the order the file system lists them in.

#### Scenario: Same text for every ADR
- **WHEN** the prompts for two named pending ADRs are compared, with each ADR's path and title removed
- **THEN** they are identical

### Requirement: Sequence prompt
Without an argument, the prompt SHALL tell the agent:
- that none of the listed ADRs has to be ruled now: the repository works with them open, and `npx ontrack check` runs only the decided ADRs; the user rules as many as they choose;
- then to rule them one at a time, in the agreed order, except those adopted from the list of recommendations, and not to start an ADR before the previous one is ruled or skipped.

#### Scenario: Sequence
- **WHEN** `ontrack review` runs with two pending ADRs
- **THEN** standard output lists both paths, tells the agent to order them by dependency or survey them, then to rule them one at a time in the agreed order, and holds the seven steps once

#### Scenario: Agreement after each ADR
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** the instruction to take the next ADR comes after the instruction to run `npx ontrack apply`

#### Scenario: Rulings are optional
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** it says that the repository works with the listed ADRs open and that `npx ontrack check` runs only the decided ADRs

### Requirement: Skip and stop
The sequence prompt SHALL tell the agent that at step 6 the user can skip the ADR, which leaves its file untouched, or stop the review, after which the agent writes nothing more for the open ADR.

#### Scenario: Skip and stop
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** it tells the agent that the user can skip an ADR, which leaves its file untouched, or stop the review, after which it writes nothing more for the open ADR
- **AND** it tells the agent not to start an ADR before the previous one is ruled or skipped

### Requirement: Review summary
The sequence prompt SHALL tell the agent, when the list is done or the user stops, to give a summary: the ADRs ruled in the session, the ADRs still `proposed` with the group each belongs to when they were surveyed, and a sentence saying the repository works with them open. The prompt for a named ADR SHALL hold no summary instruction.

#### Scenario: Summary at the end
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** it tells the agent, when the list is done or the user stops, to list the ADRs ruled in the session and the ADRs still `proposed` with their group when they were surveyed, and to say the repository works with them open

### Requirement: Survey
When the sequence prompt lists more than one ADR, it SHALL, for a repository with a practice to read, tell the agent to survey them before the first ruling, writing nothing, and why: the conventions the repository already answers, which the user can check, come before those that need a discussion. The agent then asks the user to agree to that order or give another, with a question tool such as `AskUserQuestion` when it has one. The prompt for a named ADR SHALL hold no survey instruction.

#### Scenario: Survey before the first ruling
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction comes before the seven steps, names the two groups, tells the agent to write nothing during the survey, and to ask the user to agree to the order

#### Scenario: No survey for a single ADR
- **WHEN** `ontrack review` prints the sequence prompt for one pending ADR
- **THEN** the survey instruction says it applies only when the list holds more than one ADR

#### Scenario: Named ADR has no survey
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no survey instruction and no summary instruction

#### Scenario: Survey kept for a repository with a practice
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction comes after the order by dependency, and is for any repository other than one with no practice to read
- **AND** it tells the agent, in such a repository, to adopt nothing from a list and to rule every ADR one at a time

### Requirement: Survey groups
The survey instruction SHALL put an ADR in the first group only when every value has a citation labelled `shows the value`, and never on a `next to it` citation. Every other ADR goes to the second group, including one where a single value is held outside the repository or is inferred.

#### Scenario: Values held outside the repository
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction sends to the second group an ADR with a single value held outside the repository or inferred

### Requirement: Survey citations
The survey instruction SHALL tell the agent, for every value an ADR asks for (every key under `traits:`), to look for a citation in the repository (a file, a configuration entry or a command output), to give a count only when it comes from a command it ran and name that command.

#### Scenario: Where a citation comes from
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction tells the agent to look for a citation in the repository for every key under `traits:`, and to give a count only when it comes from a command it ran, naming that command

### Requirement: Citation labels
The survey instruction SHALL tell the agent to label each citation with exactly one of two labels, word for word: `shows the value` when it states the value itself, or `next to it` when the value would be inferred from it, with one example of each. A citation drawn from history alone is `next to it`; a value read from the file tree, such as the main language counted from the source files, shows the value.

#### Scenario: Citations that show the value itself
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction has the agent label every citation with exactly one of the words `shows the value` or `next to it`, with one example of each, say that a citation drawn from history alone is `next to it`, give a count only when it comes from a command it ran and name that command, and admit an ADR to the first group only when every value has a citation labelled `shows the value`
- **AND** it says that a value read from the file tree, such as the main language counted from the source files, also shows the value
- **AND** it tells the agent never to put an ADR in the first group on a `next to it` citation

### Requirement: Absence in the survey
The survey instruction SHALL say that an absence counts only when the thing, if it existed, would have to leave a file or a configuration in the repository and none is there. It does not count for a thing that could exist without leaving a trace there (a dependency-update app, the provenance a registry records, a convention like the language of the documentation, which agents contributors use), and an ADR resting on such an absence goes to the second group.

#### Scenario: An absence that leaves no trace
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction says that an absence counts only when the thing, if it existed, would have to leave a file or a configuration in the repository and none is there, that it does not count for a thing that could exist without leaving a trace there, and that an ADR resting on such an absence goes to the second group

### Requirement: Survey layout
The survey instruction SHALL ask the agent to present the survey with a heading per group giving its number of ADRs, one row per value in the first group (ADR, key, value, citation) and one row per value it could not show in the second, none for the values it could (ADR, key, where the value lives or "unknown", any citation with its label). It SHALL tell the agent never to leave a value it could not show without saying where it lives or that it is unknown.

#### Scenario: Survey layout
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction asks for a heading per group with its number of ADRs, one row per value in the first group (ADR, key, value, citation), and one row per value not shown in the second, none for the values shown (ADR, key, where the value lives or "unknown", any citation with its label)

#### Scenario: A value that cannot be shown
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction tells the agent never to leave a value it could not show without saying where it lives or that it is unknown

### Requirement: Ruling steps
In both forms, the prompt SHALL tell the agent to take an ADR through seven steps, in this order:
1. read the ADR;
2. describe the practice before the recommendation;
3. check conditional recommendations;
4. propose a value for every trait key, with its mark;
5. propose `rejected` only on evidence;
6. present the ruling and wait for agreement;
7. write the ruling and run `npx ontrack apply`.

#### Scenario: Agreement before writing
- **WHEN** `ontrack review` prints a prompt
- **THEN** the instruction to write nothing until the user agrees comes before the instruction to set the status
- **AND** the prompt contains `npx ontrack apply`

### Requirement: Read the ADR
Step 1 SHALL tell the agent to read the ADR's file in full, and to edit no other ADR.

#### Scenario: One ADR at a time
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 1 tells the agent to read the ADR's file in full and not to edit any other ADR

### Requirement: Practice before recommendation
Step 2 SHALL tell the agent to start from what the repository does today on the convention (its files, configuration, CI and history), say so where it does nothing, describe the repository as it is and not as the other `proposed` ADRs would make it, then compare with the recommendation the ADR makes and name every difference.

#### Scenario: Practice before recommendation
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 2 tells the agent to start from what the repository does today, and says that an absence is evidence too, except on a repository with no practice to read
- **AND** it tells the agent not to describe the repository as the other `proposed` ADRs would make it
- **AND** the comparison with the recommendation comes after the description

### Requirement: Repository with no practice to read
A repository has no practice of its own to read when its files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote. On such a repository, the prompt SHALL tell the agent, at step 2, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose.

#### Scenario: Repository with no practice to read
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 2 describes a repository with no practice of its own to read as one whose files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote
- **AND** it tells the agent, on such a repository, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose

### Requirement: Conditional recommendations
Step 3 SHALL tell the agent to check the condition of every conditional recommendation, and cite the evidence that settles it; on a repository with no practice to read, to cite the ruling already taken that settles the condition, or else ask the user about it, as a question of what they intend.

#### Scenario: Condition checked
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, for a conditional recommendation, to check the condition and cite the file or command output that settles it

#### Scenario: Condition asked on a repository with no practice
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, on a repository with no practice to read, to cite the ruling already taken that settles the condition, or else ask the user about it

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

### Requirement: Rejection on evidence
Step 5 SHALL tell the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it, or that nothing does; on a repository with no practice to read, only when the user says the convention will not apply.

#### Scenario: What stands in for a rejected convention
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 5 tells the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it, or that nothing does

#### Scenario: Rejection on a repository with no practice
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 5 tells the agent, on a repository with no practice to read, to propose `rejected` only when the user says the convention will not apply

### Requirement: Agreement before writing
Step 6 SHALL tell the agent to present the proposed ruling, each trait value with its mark, then stop, ask for the user's agreement with a question tool such as `AskUserQuestion` when the agent has one, and write nothing until the user agrees.

#### Scenario: Question tool
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** it tells the agent to ask for the user's agreement with a question tool when it has one, and names `AskUserQuestion` as an example

### Requirement: Departure reasons
Step 6 SHALL tell the agent, when the user departs from the recommendation without saying why, to ask for their reason before writing, to write that no reason was given when they give none, and never to write a reason of its own for a departure the user chose.

#### Scenario: No reason made up for a departure the user chose
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 6 tells the agent, when the user departs from the recommendation without saying why, to ask for their reason before writing, to write that no reason was given when they give none, and never to write a reason of its own for a departure the user chose

### Requirement: Writing the ruling
Step 7 SHALL tell the agent, once the user agrees, to fill the traits or remove the block when rejected, set the status, write in the ADR the reason for every departure from the recommendation and, when values are marked `recommended`, that they come from the track's recommendation, with no practice to observe, and run `npx ontrack apply`.

#### Scenario: Recommended values recorded
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 7 tells the agent to write in the ADR that the values marked `recommended` come from the track's recommendation, with no practice to observe

### Requirement: Tracking items
After the seven steps, and in the sequence form after the instruction to take the next ADR, the prompt SHALL tell the agent, once the review ends, whether every ADR is ruled or the user stops, to list the rulings the repository does not follow yet, and to create in the tracker named by the decided `tracking` trait (`tracking.tool`, in `tracking.project`) only the items the user agrees to.

#### Scenario: Tracking items for rulings ahead of the repository
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** after the instruction to run `npx ontrack apply`, and after the instruction to take the next ADR in the sequence form, it tells the agent to propose a tracking item for every ruling the repository does not follow yet
- **AND** it names `tracking.tool` and `tracking.project`, asks for the user's agreement before creating an item, and says to create nothing when `tracking.tool` is `none`

#### Scenario: Tracking items when the user stops
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the tracking-items text applies once the review ends, whether every ADR is ruled or the user stops

### Requirement: No tracker
When no `tracking` trait is decided or `tracking.tool` is `none`, the prompt SHALL tell the agent to list the rulings the repository does not follow yet in its reply and to create nothing.

#### Scenario: Tracker set to none
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the tracking-items text tells the agent to create nothing when `tracking.tool` is `none`

### Requirement: Ruling identifier
The prompt SHALL identify a ruling by its ADR's reference without the slug, in brackets, and its trait key, as in `[trivoallan/ADR-0015] secrets.guard`. Each proposed tracking item SHALL have a title that starts with the ruling's identifier, followed by `: ` and a short description, and name the ADR it serves.

#### Scenario: Ruling identifier in the title
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the tracking-items text gives `[trivoallan/ADR-0015] secrets.guard` as the form of a ruling's identifier, and tells the agent to start each proposed item's title with it

### Requirement: Tracking label
Each created tracking item SHALL carry the label `ontrack`, and the prompt SHALL tell the agent to create that label first when the tracker requires it.

#### Scenario: Label on created items
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the tracking-items text tells the agent to put the label `ontrack` on every item it creates, and to create the label first when the tracker requires it

### Requirement: Existing tracking items
Before proposing tracking items, the prompt SHALL tell the agent:
- to list the tracker's items that carry the label `ontrack`, open and closed;
- to propose nothing for a ruling whose identifier starts the title of one of those items;
- to say in one line which closed items name a ruling the repository still does not follow;
- when it cannot list the tracker's items, to propose every ruling and say that duplicates were not checked.

#### Scenario: Existing items checked first
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the instruction to list the items labelled `ontrack`, open and closed, comes before the instruction to propose a tracking item
- **AND** it tells the agent to propose nothing for a ruling whose identifier starts an existing item's title, and to report in one line the closed items whose ruling is still not followed

#### Scenario: Tracker that cannot be listed
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** the tracking-items text tells the agent, when it cannot list the tracker's items, to propose every ruling and say that duplicates were not checked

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

### Requirement: Standing ruling
The prompt to rule again SHALL say that the ruling stands until it is taken again, and that the track's copy prevails over the prompt where it says how to rule.

#### Scenario: The ruling stands
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** it says that the ruling stands until it is taken again, and that the track's copy prevails over the prompt where it says how to rule

### Requirement: Rule-again steps
The prompt to rule again SHALL tell the agent to take an ADR through seven steps, in this order:
1. read both copies;
2. list what moved in the convention;
3. keep what did not move;
4. propose a value for what moved;
5. keep the status unless what moved settles it;
6. present the ruling and wait for agreement;
7. replace the copy, write the ruling and run `npx ontrack apply`.

#### Scenario: Agreement before replacing the copy
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** the instruction to write nothing until the user agrees comes before the instruction to replace the repository's copy
- **AND** the instruction to run `npx ontrack apply` comes after it

### Requirement: Read both copies
Step 1 SHALL tell the agent to read both copies in full, and to edit neither the track's copy nor any other ADR.

#### Scenario: Both copies read
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 1 tells the agent to read the repository's copy and the track's copy in full, and to edit neither the track's copy nor any other ADR

### Requirement: What moved in the convention
Step 2 SHALL tell the agent to list what moved in the convention: trait keys added, removed or renamed, allowed values changed, recommendations changed.

#### Scenario: Moves listed
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 2 tells the agent to list every key under `traits:` added, removed or renamed, every set of allowed values that changed, and every recommendation that changed

### Requirement: Unmoved keys kept
Step 3 SHALL tell the agent to keep the ruled value of every trait key that did not move, with the reason written for a departure.

#### Scenario: Ruled value kept
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 3 tells the agent to keep, for every trait key that did not move, the value the repository ruled and the reason written for it

### Requirement: Moved keys proposed
Step 4 SHALL tell the agent, for every trait key that moved, to start from the recommendation of the track's copy and propose a value drawn from the repository, with its evidence.

#### Scenario: Recommendation first
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 4 tells the agent, for every trait key that moved, to start from the recommendation the track's copy makes and to propose a value drawn from the repository, with its evidence

### Requirement: Status kept
Step 5 SHALL tell the agent to keep the status unless what moved settles whether the convention applies, to propose `rejected` only on evidence, and to say what stands in for the convention, or that nothing does.

#### Scenario: Rejection on evidence when ruling again
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 5 tells the agent to keep the status unless what moved settles whether the convention applies, and to propose `rejected` only on evidence that it does not

### Requirement: Agreement before ruling again
Step 6 SHALL tell the agent to present the proposed ruling, each trait value marked kept or changed, then stop and ask for the user's agreement, writing nothing before it.

#### Scenario: Kept or changed
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 6 tells the agent to present each trait value marked kept or changed, to ask for the user's agreement with a question tool such as `AskUserQuestion` when it has one, and to write nothing until the user agrees

### Requirement: Departure reasons when ruling again
Step 6 SHALL tell the agent, when the user departs from the recommendation without saying why, to ask for their reason before writing, to write that no reason was given when they give none, and never to write a reason of its own for a departure the user chose.

#### Scenario: No reason made up when ruling again
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 6 holds the same instruction on departures the user chose as the review prompt

### Requirement: Copy replaced
Step 7 SHALL tell the agent, once the user agrees, to replace the repository's copy with the track's copy, write the ruling in it, and run `npx ontrack apply`.

#### Scenario: Ruling written in the track's copy
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 7 tells the agent to replace the repository's copy with the track's copy, to write the ruling in it, and then to run `npx ontrack apply`

### Requirement: Rule-again tracking items
The prompt to rule again SHALL end with the tracking paragraph of the review prompt.

#### Scenario: Same tracking text
- **WHEN** the prompt to rule a revised ADR again and the review prompt for a named ADR are compared
- **THEN** both end with the same tracking-items text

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

### Requirement: What changed at each revision
The prompt to rule one named revised ADR again SHALL hold, after its opening paragraphs and before its steps, the line `What changed in the convention, as the track's copy lists it:`, an empty line, one line `- Revision <N>: <note>` for each revision after the one the repository ruled on, up to the one the track asks, in order, then an empty line. The prompt for every revised ADR SHALL hold no such list.

#### Scenario: One revision listed
- **WHEN** the repository ruled `trivoallan/ADR-0012-delivery` on revision `1`, and its track's copy, at revision `2`, lists revision `2` as `a new key. Rule on it.`
- **THEN** `ontrack review ADR-0012-delivery` prints `- Revision 2: a new key. Rule on it.` under the line `What changed in the convention, as the track's copy lists it:`, before step 1

#### Scenario: Every revised ADR
- **WHEN** `ontrack review` runs without an argument and prints the prompt for every revised ADR
- **THEN** that prompt holds no `What changed in the convention` line

### Requirement: Revision items of a track's copy
The note of revision `<N>` SHALL be read from the first line of the track's copy that starts at column zero with `- Revision <N>:` or `* Revision <N>:`: the text after that prefix, joined with a space to each indented, non-blank line that directly follows it, each trimmed.

#### Scenario: An item on two lines
- **WHEN** the track's copy holds `- Revision 3: three,` then `  continued.`
- **THEN** the note of revision `3` is `three, continued.`

#### Scenario: Two items for one revision
- **WHEN** the track's copy holds two lines starting with `- Revision 3:`
- **THEN** the note of revision `3` comes from the first

### Requirement: A revision the track does not list
When the track's copy holds no item for a revision, its note SHALL be `the track's copy does not say; read it in full.`

#### Scenario: Revisions not listed
- **WHEN** the repository ruled `trivoallan/ADR-0001-record-architecture-decisions` on revision `1`, and its track's copy, at revision `3`, lists no revision
- **THEN** the prompt holds `- Revision 2: the track's copy does not say; read it in full.` and the same line for revision `3`

### Requirement: Shared keys in the sequence prompt
In the sequence prompt, the line of an ADR that declares a key `plan` reports as shared SHALL be followed by `; ` and `` `<key>` is also declared by `<reference>` `` for each such key, the references being the other ADRs. When any line does, the list SHALL be followed by a blank line and a paragraph asking to keep those ADRs next to each other and to rule them so that only one of them decides each key, and to adopt none of them from the list of recommendations.

#### Scenario: Two ADRs share forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` are `proposed` and both declare `forge.vendor`
- **THEN** the line of the first ends with `` ; `forge.vendor` is also declared by `platform/ADR-0004-forge` ``, and the paragraph follows the list

#### Scenario: No shared key
- **WHEN** no key is shared
- **THEN** the prompt is `test/fixtures/review/sequence.txt`

### Requirement: Shared keys in the prompt for one ADR
The prompt for one `proposed` ADR that declares a shared key SHALL hold, after its second paragraph, a paragraph naming each shared key and the other ADRs, and asking for a ruling in which only one of them decides each key.

#### Scenario: One ADR shares forge.vendor
- **WHEN** `ontrack review engineering/ADR-0011-forge` runs and `platform/ADR-0004-forge` also declares `forge.vendor`
- **THEN** the prompt holds `` It shares trait keys with ADRs of another track: `forge.vendor` is also declared by `platform/ADR-0004-forge`. `` before its steps

### Requirement: Exit code explained in the prompt
The prompt SHALL end with a line saying that ontrack exits with `2` after printing it because there is a prompt to follow, not because it failed, in the text form and in the `prompt` of `--json`.

#### Scenario: A prompt is printed
- **WHEN** `ontrack review` prints a prompt
- **THEN** its last line says that the exit code `2` means a prompt to follow, not an error

### Requirement: The prompts match their fixtures
For each fixture under `test/fixtures/review/`, the prompt `ontrack review` prints for the case that fixture names SHALL be that fixture, byte for byte.

#### Scenario: The sequence prompt
- **WHEN** the tests build the two-ADR tree of the sequence case and call `ontrack review`
- **THEN** the output is `test/fixtures/review/sequence.txt`, byte for byte

### Requirement: Carried-over ADRs
A carried-over ADR is one the `plan` capability reports as `carried`. Without an argument, `ontrack review` MUST NOT select it to rule again. Named as the argument, it SHALL be treated as a revised ADR: the prompt to rule it again is printed, or the re-read prompt when it is superseded.

#### Scenario: Not ruled again by default
- **WHEN** no ADR is new or `proposed`, `ADR-0001-record-architecture-decisions` is revised and `ADR-0007-tests` is carried over
- **THEN** the prompt to rule again lists `ADR-0001-record-architecture-decisions` only

#### Scenario: Named to rule it again
- **WHEN** the user runs `ontrack review ADR-0007-tests`, and that ADR is carried over
- **THEN** the prompt to rule it again is printed, and the exit code is `2`

### Requirement: Carried-over ADRs in the prompt to rule again
When the prompt to rule the revised ADRs again is printed and ADRs are carried over, it SHALL say, before the tracking paragraph, that their revision changes no trait key, that `npx ontrack apply` carries their ruling over, and that they are ruled again only when the user asks, with `npx ontrack review <adr>`; then list each as `- `, its path and title, and `, revision <local> → <upstream>`.

#### Scenario: Listed after the steps
- **WHEN** `ADR-0001-record-architecture-decisions` is revised and `ADR-0007-tests` (title `Tests`) is carried over from revision 1 to 2
- **THEN** the prompt holds `- \`docs/adr/trivoallan/ADR-0007-tests.md\` (Tests), revision 1 → 2` after the steps

### Requirement: Carried-over ADRs when nothing is to review
When there is nothing to review, the line on standard error SHALL be followed by `carried over: <n> revised ADR(s) whose revision changes no trait key; \`npx ontrack apply\` keeps the ruling, \`npx ontrack review <adr>\` rules one again`, then one line per carried-over ADR: two spaces, its reference and ` (revision <local> → <upstream>)`.

#### Scenario: Nothing else to review
- **WHEN** every ADR is ruled and `trivoallan/ADR-0007-tests` is carried over from revision 1 to 2
- **THEN** standard output is empty, standard error ends with `  trivoallan/ADR-0007-tests (revision 1 → 2)`, and the exit code is `0`

### Requirement: Invalid YAML in the prompts to rule again
The prompt to rule one revised ADR again, and the prompt for every revised ADR, SHALL name each copy `plan` reports as not valid YAML, with the parser's message, and ask to fix the repository's copy when it is at fault, often a `check:` value to quote, and to run `npx ontrack review` again before ruling, since the ruling may then carry over. They SHALL say that a track's copy at fault is the track's to fix.

#### Scenario: One revised ADR
- **WHEN** `ontrack review ADR-0007-tests` prints the prompt to rule it again and its local copy is not valid YAML
- **THEN** the prompt names that copy and the parser's message, and asks to fix it and run `npx ontrack review` again

#### Scenario: No invalid copy
- **WHEN** every copy of the revised ADRs is valid YAML
- **THEN** the prompts do not mention YAML

### Requirement: Decisions to re-read
A revised ADR is superseded when an `accepted` ADR names it in `supersedes:`. The decisions to re-read are those in force that supersede it: when the one that names it is itself superseded, the one at the end of the chain. Without an argument, when no ADR is new, pending or revised and not superseded, `ontrack review` SHALL print the re-read prompt for every superseded revised ADR, in reference order.

#### Scenario: Only superseded ADRs are revised
- **WHEN** the only revised ADR is `trivoallan/ADR-0012-delivery`, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** `ontrack review` prints the re-read prompt, and exits with `2`

#### Scenario: ADRs to rule again first
- **WHEN** another revised ADR is superseded by none
- **THEN** `ontrack review` prints the prompt to rule that one again, and does not name `trivoallan/ADR-0012-delivery`

#### Scenario: The decision is itself superseded
- **WHEN** `local/ADR-0002-b` is `accepted` and supersedes `local/ADR-0001-deliver-by-hand`
- **THEN** the prompt names `local/ADR-0002-b`, and not `local/ADR-0001-deliver-by-hand`

### Requirement: Re-read prompt output
The re-read prompt SHALL be printed to standard output. Its text for the tested case is `test/fixtures/review/reread.txt`. For each superseded ADR, it SHALL give the path and title of the copy, the path, title and reference of each decision to re-read, the path of the track's copy and both revisions, then the note of each revision (see "Revision items of a track's copy"). It SHALL say that the copy is no longer in force and is not ruled again, and SHALL NOT say that its ruling stands.

#### Scenario: One decision to re-read
- **WHEN** `ontrack review` prints the re-read prompt for `trivoallan/ADR-0012-delivery`, revised from `1` to `2`
- **THEN** it names both files, the track's copy and both revisions, and holds `  - Revision 2: ` with the track's note

### Requirement: Re-read steps
The re-read prompt SHALL tell the agent to take each ADR through six steps, in this order:
1. read the decision and both copies;
2. list what the revision changed;
3. compare each change with the decision;
4. present the comparison and wait for the user's answer;
5. leave the decision untouched when the user keeps it, or follow `npx ontrack review <reference>` when the user changes it;
6. set the revision of the superseded copy and run `npx ontrack apply`.

#### Scenario: Answer before writing
- **WHEN** `ontrack review` prints the re-read prompt
- **THEN** the instruction to write nothing until the user answers comes before the instruction to set the revision

### Requirement: Revision taken after a re-read
Step 6 SHALL tell the agent, once the user has answered, to set `revision:` in the superseded copy to the track's and to change nothing else in it, and to leave the copy untouched when the user does not answer.

#### Scenario: The decision is kept
- **WHEN** the user keeps the decision, the agent sets the copy's revision, and `ontrack apply` runs
- **THEN** the decision's file is unchanged, and `ontrack plan` exits with `0` when nothing else is pending

### Requirement: Local decision for what stands in
When the ruling is `rejected` and something stands in for the convention, the prompt SHALL tell the agent to present, with the ruling, a local decision to record:
- its title and the decision in one sentence;
- the traits that state it, and a check command when one can verify it;
- its evidence and the file name the new ADR would take.

#### Scenario: Something stands in
- **WHEN** `ontrack review` prints a prompt to rule or to rule again
- **THEN** the text after step 7 tells the agent to present a local decision with the ruling, with its traits, and a check command when one can verify it

### Requirement: Where the text on what stands in is held
The review prompt, in both forms, and the prompt to rule again SHALL hold the same text on what stands in for a rejected convention, after their seven steps and before the tracking-items text. The supersession prompt SHALL NOT hold it.

#### Scenario: A revised ADR that ends rejected
- **WHEN** the prompt to rule a revised ADR again and the review prompt for a named ADR are compared
- **THEN** both hold the same text on what stands in for a rejected convention

#### Scenario: Supersession
- **WHEN** `ontrack review` prints a supersession prompt
- **THEN** it does not hold that text

### Requirement: Nothing stands in
The text on what stands in SHALL tell the agent, when nothing stands in for the convention, to say so and to propose no local decision.

#### Scenario: A plain rejection
- **WHEN** `ontrack review` prints a prompt to rule or to rule again
- **THEN** it tells the agent to propose no local decision when nothing stands in for the convention

### Requirement: What stands in already decided
The text on what stands in SHALL tell the agent, when an `accepted` ADR in force already decides it, to name that ADR and propose no second one; when a `proposed` ADR would decide it, to name that one and leave it to its own ruling.

#### Scenario: An ADR in force decides it
- **WHEN** `ontrack review` prints a prompt to rule or to rule again
- **THEN** it tells the agent to name the `accepted` ADR in force that already decides what stands in, and to propose no second one

### Requirement: Rejection and local decision agreed separately
The text on what stands in SHALL tell the agent to ask about the rejection and the local decision separately, and that the user can agree to the first and decline the second: the rejected ADR then says what stands in, and the agent writes no other ADR.

#### Scenario: Local decision declined
- **WHEN** `ontrack review` prints a prompt to rule or to rule again
- **THEN** it says that the user can agree to the rejection and decline the local decision, and that no other ADR is then written

### Requirement: Writing what stands in
The text on what stands in SHALL hold the sentences of the `decide` prompt on the traits, the check, the file name and the writing of a new ADR, which end with running `npx ontrack apply`. It SHALL tell the agent that the rejected ADR refers, by its reference, to the ADR that decides what stands in, whether that ADR is new or already there.

#### Scenario: Written as decide writes it
- **WHEN** `ontrack review` prints a prompt to rule or to rule again, and `ontrack decide` prints its prompt in the same repository
- **THEN** both hold the same sentences on the traits, the check, the file name and the writing of the new ADR

#### Scenario: The rejected ADR refers to it
- **WHEN** `ontrack review` prints a prompt to rule or to rule again
- **THEN** it tells the agent that the rejected ADR refers to the ADR that decides what stands in

### Requirement: Check expected to fail
Before the instruction to ask for the user's agreement, every prompt that proposes a ruling SHALL tell the agent to say whether the ADR's check is expected to fail once the ruling is written, and why. This applies when the ADR would be `accepted` with a `check:` command and the repository does not follow the ruling yet.

#### Scenario: Said before the agreement
- **WHEN** `ontrack review` prints a review prompt in either form, a prompt to rule again or a supersession prompt
- **THEN** the step that presents the proposal tells the agent to say whether the ADR's check is expected to fail
- **AND** that instruction comes before the one to write nothing until the user agrees

### Requirement: Check named by the tracking item
The tracking-items text SHALL tell the agent to name the ADR's `check:` command in the proposed item, when that command fails until the repository follows the ruling.

#### Scenario: Item for a ruling whose check fails
- **WHEN** `ontrack review` prints a review prompt in either form, a prompt to rule again or a supersession prompt
- **THEN** the tracking-items text tells the agent that the item names the ADR's `check:` command when it fails until the repository follows the ruling

### Requirement: Order by dependency
When the sequence prompt lists more than one ADR, it SHALL tell the agent, on a repository with no practice to read, to order by dependency the ADRs left to rule once the list of recommendations is settled, in place of the survey. Every ADR comes after those it depends on, the foundations first. The agent then asks the user to agree to that order or give another, with a question tool when it has one. The prompt for a named ADR SHALL hold no such instruction.

#### Scenario: Repository with no practice to read
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when the repository has no practice of its own to read, to put every ADR after those it depends on, in place of the survey, and to write nothing meanwhile
- **AND** it tells the agent to ask the user to agree to the order or give another
- **AND** the order comes after the list of recommendations, and covers only the ADRs left to rule

#### Scenario: Named ADR has no order
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no instruction to order ADRs by dependency

### Requirement: Dependencies read in the ADRs
The sequence prompt SHALL say that an ADR depends on another when its recommendation, or a condition it states, rests on a value the other decides, and that a foundation is an ADR that others left to rule depend on and that depends on none of them. It SHALL tell the agent to read the dependencies in the ADRs themselves, and SHALL NOT name, as an example of one, any ADR or convention of a track.

#### Scenario: No convention of a track named
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the instruction to order by dependency names no ADR and no subject a track decides

#### Scenario: ADRs that depend on each other
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when ADRs depend on each other, to say so and put first the one that more of the others depend on
- **AND** it tells the agent to keep the order of the list, after the foundations, where no dependency decides

### Requirement: Order by dependency presented
The sequence prompt SHALL tell the agent to present the order by dependency as a numbered list that says, for each foundation and for an ADR put first among those that depend on each other, why it comes first and which ADRs' recommendation it settles and, for each other ADR, those it depends on, or that it depends on none.

#### Scenario: Why each foundation comes first
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent to say, for each foundation, why it comes first

### Requirement: List of recommendations
When the sequence prompt lists more than one ADR, it SHALL tell the agent, on a repository with no practice of its own to read, to present one list of the ADRs whose every value has an unconditional recommendation, one row per value: ADR, key, value. Below the list, the agent names the ADRs whose check is expected to fail once written. The prompt for a named ADR SHALL hold no such instruction.

#### Scenario: One list in a repository with no practice to read
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when the repository has no practice of its own to read, to present one row per value with the ADR, the key and the value

#### Scenario: No ADR qualifies
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when no ADR qualifies for the list, to say so and go on to the order by dependency

#### Scenario: Named ADR has no list
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no instruction on a list of recommendations

### Requirement: Unconditional recommendation
The sequence prompt SHALL say that a recommendation is unconditional when the ADR gives exactly one value for every key under `traits:`, which may be empty, with no condition. The list leaves out an ADR:
- that asks for no value;
- that names a kind of repository it does not apply to, or for which another value is better;
- that depends on one still to rule outside the list, or on a ruling that does not support it;
- that the agent doubts about.

#### Scenario: Recommendation with a condition or without a value
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent to leave out of the list an ADR with a condition, and one with a key that has no recommended value
- **AND** it says that a key the ADR recommends to leave empty has a recommended value

#### Scenario: Dependency on an earlier ruling
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent to list an ADR that depends on one already ruled only if that ruling supports the recommendation

### Requirement: Agreement to the list of recommendations
The sequence prompt SHALL tell the agent to ask the user to agree to the list of recommendations, with a question tool such as `AskUserQuestion` when it has one, and to write nothing until they do. The user can take any ADR out, to discuss it or to change a value: it is then ruled one at a time, like the rest, and so is every ADR of the list that depends on it.

#### Scenario: Agreement before writing
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the instruction to write nothing until the user agrees to the list comes before the instruction to write the ADRs left in it

#### Scenario: ADR taken out
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it says that an ADR the user takes out of the list is ruled one at a time, like the rest, with those of the list that depend on it
- **AND** it tells the agent, when others leave with it, to present the list again and ask again

### Requirement: Adopted recommendations written
Once the user agrees to the list of recommendations, the sequence prompt SHALL tell the agent to fill the trait keys of every ADR left in it, set its status to `accepted`, write in it that its values were adopted from the track's recommendation, with no practice to observe, and run `npx ontrack apply` once.

#### Scenario: Origin of the values
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent to write in each ADR adopted from the list that its values were adopted from the track's recommendation

### Requirement: Tracking items of the foundations first
The sequence prompt SHALL tell the agent, on a repository with no practice of its own to read, to take the tracking step in two rounds. The first round proposes the items of the foundations only. The second proposes those of the other rulings, only if the user asks for them. In any other repository, the tracking step SHALL stand as it is. The other prompts SHALL hold no such instruction.

#### Scenario: Foundations before the others
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when the repository has no practice of its own to read, to propose first the items of the foundations only
- **AND** it then tells the agent to give the number of other rulings left without an item, and to propose their items only if the user asks for them

#### Scenario: Foundation adopted or ruled earlier
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it counts as a foundation any ruled ADR that others depend on and that depends on none of them, whether ruled in the order by dependency, adopted from the list of recommendations or ruled in an earlier review

#### Scenario: No foundation to track
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when no foundation has an item to propose, to say so and go on to the next round

#### Scenario: Repository with a practice
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent to take the tracking step as it stands in any other repository

#### Scenario: Named ADR has no rounds
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no instruction to take the tracking step in two rounds

### Requirement: Rulings left without an item
After the two rounds, the sequence prompt SHALL tell the agent to list in its reply every ruling left without an item, by its identifier, including those whose item the user declined. When nothing is to be created, for lack of a tracker, the prompt SHALL tell the agent to give the whole list in its reply, without rounds.

#### Scenario: No ruling lost
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the instruction to list every ruling left without an item comes after both rounds
- **AND** it tells the agent to leave out the rounds when the tracking step creates nothing, and to keep them when it cannot list the existing items

### Requirement: Where the recommended values are
The prompt for a `proposed` ADR and the sequence prompt SHALL say that the Decision section of an ADR gives the values its track recommends, and SHALL NOT suggest that its frontmatter holds them.

#### Scenario: One ADR or several
- **WHEN** `ontrack review` prints the prompt for one `proposed` ADR, or for several
- **THEN** it says that the Decision section gives the values the track recommends

### Requirement: New ruling asked by the track in the prompts to rule again
The prompt to rule one revised ADR again, and the prompt for every revised ADR, SHALL say of each `accepted` ADR with revisions that ask for a new ruling which revisions these are, and ask to check every value, and the reason written for it, against what changed before keeping it. When no valid one does and the key holds an invalid entry, they SHALL name that entry, and ask to tell the user.

#### Scenario: Two revisions ask
- **WHEN** `ADR-0007-tests` is ruled on revision 1, and the track ships `revision: 3` and `rule_again: [2, 3]`
- **THEN** the prompt says that the track asks for a new ruling at revisions 2 and 3, whether or not a trait key moved

#### Scenario: An invalid entry
- **WHEN** the track's copy holds `rule_again: two`
- **THEN** the prompt names `"two"` and says that ontrack carries no ruling over until it is corrected

### Requirement: Reminder in a public repository
When the repository's package.json declares `"visibility": "public"` under its `ontrack` key, the prompts that lead to writing in an ADR SHALL hold a reminder, after the tracking-items text. Those are the prompts for one `proposed` ADR, for several, for one revised ADR, for several, and for a supersession.

#### Scenario: Public repository
- **WHEN** the repository declares `public` and `ontrack review` prints one of these prompts
- **THEN** the prompt holds the reminder once, before the line on the exit code

#### Scenario: Prompts that write no reason
- **WHEN** the repository declares `public` and `ontrack review` prints the import prompt or the re-read prompt
- **THEN** the prompt holds no reminder

### Requirement: What the reminder asks
The reminder SHALL say that anyone can read what the agent writes in an ADR. It covers the text that the agent or the user adds, in every ADR the prompt leads to writing in. Before writing, the agent SHALL show the user any sentence that names:
- a person;
- an internal system;
- an open legal question;
- an unfixed security gap.

It SHALL ask whether to keep, reword or drop each one, and write a reworded sentence only once the user agrees to it.

#### Scenario: A reason names an internal system
- **WHEN** the reason the agent is about to write names an internal system
- **THEN** the reminder has it show the sentence to the user, who keeps, rewords or drops it, before anything is written

### Requirement: Reasons stay true
The reminder SHALL say that a reworded reason stays true: it may say less, not something else. It SHALL say never to drop a reason silently: the ADR then says that a reason was given and is not published.

#### Scenario: The user drops a reason
- **WHEN** the user drops the reason for a departure from the recommendation
- **THEN** the reminder has the ADR say that a reason was given and is not published, not that no reason was given

### Requirement: No reminder without a public declaration
When the repository declares `private`, no visibility or an unknown value, every prompt of `ontrack review` SHALL be the prompt without the reminder, byte for byte. ontrack MUST NOT guess the visibility (`local/ADR-0031`).

#### Scenario: Private, undeclared or unknown
- **WHEN** the repository declares `private`, nothing, or `internal`
- **THEN** the prompt is the same in the three cases, and holds no reminder

### Requirement: Statuses of a ruling
Step 6 of the review prompts, and of the prompts to rule again, SHALL name the two statuses of a ruling. `accepted` is for a convention that applies, with the recommended values or others. `rejected` is for one that does not.

#### Scenario: Both statuses named
- **WHEN** `ontrack review` prints a review prompt, in either form, or a prompt to rule again
- **THEN** step 6 names `accepted` and `rejected`, and says when each applies

### Requirement: Place of the reasons
Step 7 of the review prompts, and of the prompts to rule again, SHALL tell the agent where to write its reasons: at the end of the ADR's Decision section, without a new heading. The reasons are those for a rejection, or for every departure from the recommendation. The sequence prompt SHALL give the same place for the origin of values adopted from the list of recommendations.

#### Scenario: Reasons in the Decision section
- **WHEN** `ontrack review` prints a review prompt, in either form, or a prompt to rule again
- **THEN** step 7 places the reasons at the end of the Decision section, without a new heading

#### Scenario: Adopted values
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it places the origin of the adopted values at the end of the Decision section, without a new heading

### Requirement: An edited copy is expected
Step 7 of the review prompts SHALL say that editing the ADR's file is how a ruling is recorded. It SHALL say that `npx ontrack apply` keeps the status, the traits and the text, and that `npx ontrack plan` does not report them as a change. It SHALL tell the agent to leave alone the `check:` and `instructions:` lines of a track's ADR, which `npx ontrack apply` writes back.

#### Scenario: The prompt says so
- **WHEN** `ontrack review` prints a review prompt, in either form
- **THEN** step 7 ends by saying what `apply` keeps, what `plan` does not report, and which lines to leave alone

#### Scenario: The commands behave so
- **WHEN** the repository's copy of `trivoallan/ADR-0006-commits` is ruled `accepted`, at the track's revision, with a value and a reason in its Decision section
- **THEN** `ontrack plan` counts it as `unchanged`, and `ontrack apply` leaves the file as it was ruled

### Requirement: Rejected requirement in the prompt for one ADR
When the repository rejected an ADR that the named `proposed` ADR directly requires, as the track's copy says, the prompt SHALL hold a paragraph before its steps. The paragraph SHALL name each such ADR by its path and title, and say that this repository rejected it.

#### Scenario: A required ADR is rejected
- **WHEN** `platform/ADR-0004-pipeline` is `proposed` and requires `ADR-0003-tests`, which is `rejected`, and the user runs `ontrack review ADR-0004`
- **THEN** the prompt holds ``It requires `docs/adr/platform/ADR-0003-tests.md` (Tests), which this repository rejected.`` before its steps, and the exit code is `2`

#### Scenario: Copies not moved yet
- **WHEN** the track changed its namespace from `old` to `platform`, and `apply` has not moved the copies
- **THEN** the prompt names `docs/adr/old/ADR-0003-tests.md`

### Requirement: Rejected requirement in the sequence prompt
In the sequence prompt, the line of each ADR that directly requires an ADR the repository rejected SHALL end with `; requires `, the path and title of each rejected one, and `, which this repository rejected`. A paragraph after the list SHALL put the choice to the user, and have the agent adopt no such ADR from a list of recommendations.

#### Scenario: One of several ADRs requires a rejected one
- **WHEN** `ADR-0004-pipeline` and `ADR-0005-release` are `proposed`, and only the first directly requires `ADR-0003-tests`, which is `rejected`
- **THEN** the line of `ADR-0004-pipeline` names `ADR-0003-tests`, and the line of `ADR-0005-release` does not

### Requirement: Choice on a rejected requirement
Both forms SHALL tell the agent, before it proposes a ruling on such an ADR, to read the rejected one, to say that the ADR requires it and why it was rejected, and to ask the user to choose between:
- accepting the ADR all the same;
- ruling on the rejected one again, in a new ADR of the repository that supersedes it, written as `ontrack decide` says;
- rejecting the ADR too.

They SHALL tell the agent not to choose for the user, and still to ask for agreement to the ruling.

#### Scenario: Stated before the ruling
- **WHEN** either form names a rejected requirement
- **THEN** the three choices come before the first of the seven steps

### Requirement: No rejected requirement
When no ADR directly required is `rejected`, or an ADR in force supersedes each that is, both forms SHALL be the same, byte for byte, as without a `requires:` key.

#### Scenario: Required ADR accepted or proposed
- **WHEN** the ADR that `ADR-0004-pipeline` requires is `accepted` or `proposed`
- **THEN** the prompt says nothing of a requirement

#### Scenario: Ruled on again
- **WHEN** `ADR-0003-tests` is `rejected`, and the `accepted` ADR `local/ADR-0001-tests` has `supersedes: [platform/ADR-0003-tests]`
- **THEN** the prompt says nothing of a requirement

#### Scenario: Indirect requirement
- **WHEN** `ADR-0005-release` requires `ADR-0004-pipeline`, which requires the rejected `ADR-0003-tests`, and the user runs `ontrack review ADR-0005`
- **THEN** the prompt says nothing of a requirement

### Requirement: Reminder of what apply would import
Every `review` prompt except the import prompt SHALL hold, after its steps, a reminder when `apply` would import ADRs that an entry under `ontrack.import` would leave out. The reminder SHALL give their number for each track and that entry, and have the agent tell the user and ask before it runs `apply`. Otherwise the prompt SHALL hold no such reminder.

#### Scenario: A track that imports everything
- **WHEN** track `platform` has no entry under `ontrack.import`, the repository holds `ADR-0006` only, two others are `proposed` in the track, and `ontrack review ADR-0006` runs
- **THEN** the prompt says that `apply` would also import 2 ADRs of `platform`, and gives `"ontrack": { "import": { "platform": {} } }`

#### Scenario: A track imported on demand
- **WHEN** `platform` has an entry under `ontrack.import`
- **THEN** the prompt holds no such reminder

### Requirement: An ADR a track ships and the repository does not hold
When the argument matches no ADR under `docs/adr/` and designates one that an installed track ships, in the forms `add` accepts, the error SHALL name the track and the `add` command that imports it, in place of a suggestion. When the argument designates several, it SHALL list their references and name `add <track> <adr>`, with the track when they share one. A track whose folder waits to be renamed SHALL NOT be offered, as `add` refuses it.

#### Scenario: Available in an on-demand track
- **WHEN** on-demand track `platform` ships `ADR-0006-commits`, the repository holds no copy, and `ontrack review ADR-0006-commits` runs
- **THEN** standard error says that track `platform` ships it and names `npx -p @trivoallan/ontrack ontrack add platform ADR-0006-commits`, and the exit code is `1`

#### Scenario: Two tracks ship it
- **WHEN** tracks `one` and `two` both ship `ADR-0006-commits`, and the repository holds neither copy
- **THEN** standard error lists `one/ADR-0006-commits` and `two/ADR-0006-commits`, and names `add <track> <adr>`

#### Scenario: A folder to rename
- **WHEN** `docs/adr/old/` waits to become `docs/adr/platform/`, and `ontrack review typo` runs
- **THEN** standard error says that no ADR has that name, as without the track, and the exit code is `1`
