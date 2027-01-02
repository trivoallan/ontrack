## ADDED Requirements

### Requirement: Order by dependency
When the sequence prompt lists more than one ADR, it SHALL tell the agent, on a repository with no practice of its own to read, to order the ADRs by dependency instead of surveying them, writing nothing. Every ADR comes after those it depends on, the foundations first. The agent then asks the user to agree to that order or give another, with a question tool such as `AskUserQuestion` when it has one. The prompt for a named ADR SHALL hold no such instruction.

#### Scenario: Repository with no practice to read
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when the repository has no practice of its own to read, to put every ADR after those it depends on, in place of the survey, and to write nothing meanwhile
- **AND** it tells the agent to ask the user to agree to the order or give another

#### Scenario: Named ADR has no order
- **WHEN** `ontrack review ADR-0006` prints the prompt for one pending ADR
- **THEN** it contains no instruction to order ADRs by dependency

### Requirement: Dependencies read in the ADRs
The sequence prompt SHALL say that an ADR depends on another when its recommendation, or a condition it states, rests on a value the other decides, and that a foundation is an ADR that others in the list depend on and that depends on none of them. It SHALL tell the agent to read the dependencies in the ADRs themselves, and SHALL NOT name, as an example of one, any ADR or convention of a track.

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

## MODIFIED Requirements

### Requirement: Sequence prompt
Without an argument, the prompt SHALL tell the agent:
- that none of the listed ADRs has to be ruled now: the repository works with them open, and `npx ontrack check` runs only the decided ADRs; the user rules as many as they choose;
- then to rule them one at a time, in the agreed order, and not to start an ADR before the previous one is ruled or skipped.

#### Scenario: Sequence
- **WHEN** `ontrack review` runs with two pending ADRs
- **THEN** standard output lists both paths, tells the agent to order them by dependency or survey them, then to rule them one at a time in the agreed order, and holds the seven steps once

#### Scenario: Agreement after each ADR
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** the instruction to take the next ADR comes after the instruction to run `npx ontrack apply`

#### Scenario: Rulings are optional
- **WHEN** `ontrack review` prints the sequence prompt
- **THEN** it says that the repository works with the listed ADRs open and that `npx ontrack check` runs only the decided ADRs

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

### Requirement: Conditional recommendations
Step 3 SHALL tell the agent to check the condition of every conditional recommendation, and cite the evidence that settles it; on a repository with no practice to read, to cite the ruling already taken that settles the condition, or else ask the user about it, as a question of what they intend.

#### Scenario: Condition checked
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, for a conditional recommendation, to check the condition and cite the file or command output that settles it

#### Scenario: Condition asked on a repository with no practice
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 3 tells the agent, on a repository with no practice to read, to cite the ruling already taken that settles the condition, or else ask the user about it
