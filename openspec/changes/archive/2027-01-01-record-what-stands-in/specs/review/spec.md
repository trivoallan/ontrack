## MODIFIED Requirements

### Requirement: Rejection on evidence
Step 5 SHALL tell the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it, or that nothing does; on a repository with no practice to read, only when the user says the convention will not apply.

#### Scenario: What stands in for a rejected convention
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 5 tells the agent to propose `rejected` only on evidence that the convention does not apply, and to say what stands in for it, or that nothing does

#### Scenario: Rejection on a repository with no practice
- **WHEN** `ontrack review` prints a prompt, in either form
- **THEN** step 5 tells the agent, on a repository with no practice to read, to propose `rejected` only when the user says the convention will not apply

### Requirement: Status kept
Step 5 SHALL tell the agent to keep the status unless what moved settles whether the convention applies, to propose `rejected` only on evidence, and to say what stands in for the convention, or that nothing does.

#### Scenario: Rejection on evidence when ruling again
- **WHEN** `ontrack review` prints the prompt to rule a revised ADR again
- **THEN** step 5 tells the agent to keep the status unless what moved settles whether the convention applies, and to propose `rejected` only on evidence that it does not

## ADDED Requirements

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
