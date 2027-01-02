## ADDED Requirements

### Requirement: Tracking items of the foundations first
When the sequence prompt lists more than one ADR, it SHALL tell the agent, on a repository with no practice of its own to read, to take the tracking step in two rounds: first the items of the foundations only, then those of the other rulings, only if the user asks for them. In any other repository, the tracking step SHALL stand as it is. The other prompts SHALL hold no such instruction.

#### Scenario: Foundations before the others
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it tells the agent, when the repository has no practice of its own to read, to propose first the items of the foundations only
- **AND** it then tells the agent to give the number of rulings left without an item, and to propose their items only if the user asks for them

#### Scenario: Foundation adopted from the list
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it counts as foundations those the order by dependency named, and any ADR adopted from the list of recommendations that others depend on and that depends on none of them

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
After the two rounds, the sequence prompt SHALL tell the agent to list in its reply every ruling left without an item, by its identifier, including those whose item the user declined. When nothing is to be created, for lack of a tracker, the agent gives the whole list in its reply, without rounds.

#### Scenario: No ruling lost
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** the instruction to list every ruling left without an item comes after both rounds
- **AND** it tells the agent to leave out the rounds when the tracking step creates nothing
