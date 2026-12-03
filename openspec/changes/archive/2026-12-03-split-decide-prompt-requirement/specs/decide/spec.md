## REMOVED Requirements

### Requirement: Decision prompt
**Reason**: At 2,021 characters it stated the decision prompt's seven steps and its fixed text in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the decision prompt does not change.

## ADDED Requirements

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
The prompt MUST NOT name a convention, a tool or a value specific to a repository: it is fixed text plus paths, titles and statuses.

#### Scenario: Same text apart from the lists
- **WHEN** the prompts `ontrack decide` prints for two repositories are compared, with their lists of ADRs removed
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
Step 5 SHALL tell the agent to propose the traits that state the decision, under a top-level key that no ADR in force uses, or to say that it has none, since an ADR without traits does not reach AGENTS.md; and to propose a check command when one can verify it.

#### Scenario: Traits so the decision reaches AGENTS.md
- **WHEN** `ontrack decide` prints its prompt
- **THEN** it asks for traits under a top-level key that no ADR in force uses, and says that an ADR without traits does not reach AGENTS.md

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
