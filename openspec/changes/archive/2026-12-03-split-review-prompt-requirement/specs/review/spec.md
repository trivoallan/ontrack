## REMOVED Requirements

### Requirement: Prompt
**Reason**: At 7,209 characters it stated the sequence prompt, the survey, the seven ruling steps and the tracking items in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the prompts `review` prints do not change.

## ADDED Requirements

### Requirement: Prompt output
The prompt SHALL be printed to standard output and follow the contract in the commands reference, `docs/commands.md`. It names each selected ADR by its path relative to the project root, with `/` separators, and by its title when it has one. For a named ADR, it names that ADR alone; without an argument, it lists the selected ADRs in order, one per line. It SHALL say that an ADR's own instructions on how to rule prevail over the prompt.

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
- then to rule them one at a time, in the agreed order, and not to start an ADR before the previous one is ruled or skipped.

#### Scenario: Sequence
- **WHEN** `ontrack review` runs with two pending ADRs
- **THEN** standard output lists both paths, tells the agent to survey them, then to rule them one at a time in the agreed order, and holds the seven steps once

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
The sequence prompt SHALL tell the agent, when the list is done or the user stops, to give a summary: the ADRs ruled in the session, the ADRs still `proposed` with the group each belongs to, and a sentence saying the repository works with them open. The prompt for a named ADR SHALL hold no summary instruction.

#### Scenario: Summary at the end
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** it tells the agent, when the list is done or the user stops, to list the ADRs ruled in the session and the ADRs still `proposed` with their group, and to say the repository works with them open

### Requirement: Survey
When the sequence prompt lists more than one ADR, it SHALL tell the agent to survey them before the first ruling, writing nothing, and why: the conventions the repository already answers, which the user can check, come before those that need a discussion. The agent then asks the user to agree to that order or give another, with a question tool such as `AskUserQuestion` when it has one. The prompt for a named ADR SHALL hold no survey instruction.

#### Scenario: Survey before the first ruling
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the survey instruction comes before the seven steps, names the two groups, tells the agent to write nothing during the survey, and to ask the user to agree to the order

#### Scenario: No survey for a single ADR
- **WHEN** `ontrack review` prints the sequence prompt for one pending ADR
- **THEN** the survey instruction says it applies only when the list holds more than one ADR

#### Scenario: Named ADR has no survey
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no survey instruction and no summary instruction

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
A repository has no practice of its own to read when its files and history hold nothing beyond what setting up the project, ontrack and its tracks wrote. On such a repository, the prompt SHALL tell the agent, at step 2, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose.

#### Scenario: Repository with no practice to read
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 2 describes a repository with no practice of its own to read as one whose files and history hold nothing beyond what setting up the project, ontrack and its tracks wrote
- **AND** it tells the agent, on such a repository, to say so in one line, to treat an absence as no evidence because nobody has decided yet, and to take the recommendation as the value to propose

### Requirement: Conditional recommendations
Step 3 SHALL tell the agent to check the condition of every conditional recommendation, and cite the evidence that settles it; on a repository with no practice to read, to ask the user about the condition instead, as a question of what they intend.

#### Scenario: Condition checked
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, for a conditional recommendation, to check the condition and cite the file or command output that settles it

#### Scenario: Condition asked on a repository with no practice
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, on a repository with no practice to read, to ask the user about a conditional recommendation instead of checking the condition

### Requirement: Proposed values and their marks
Step 4 SHALL tell the agent to propose, with its evidence, a value for every trait key the ADR leaves to the repository, and mark it `observed` when the repository does it today, `absent` when it does not and the ruling would make it do so, or `adopted` when the repository has no practice to read and the value is the one the ADR recommends. Only a recommended value can be `adopted`; where the ADR recommends no value, the agent asks the user for it.

#### Scenario: Observed or absent
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 4 tells the agent to mark every proposed value `observed`, `absent` or `adopted`, and says what each means
- **AND** step 6 tells it to present each trait line with its mark

#### Scenario: Only a recommended value is adopted
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 4 says that only a value the ADR recommends can be marked `adopted`, and tells the agent to ask the user for the value where the ADR recommends none

### Requirement: Rejection on evidence
Step 5 SHALL tell the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it; on a repository with no practice to read, only when the user says the convention will not apply.

#### Scenario: What stands in for a rejected convention
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 5 tells the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it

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
Step 7 SHALL tell the agent, once the user agrees, to fill the traits or remove the block when rejected, set the status, write in the ADR the reason for every departure from the recommendation and, when values are marked `adopted`, that they were adopted from the track's recommendation with no practice to observe, and run `npx ontrack apply`.

#### Scenario: Adopted values recorded
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 7 tells the agent to write in the ADR that the values marked `adopted` were adopted from the track's recommendation with no practice to observe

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
