## REMOVED Requirements

### Requirement: Prompt to rule again
**Reason**: At 1,806 characters it stated the prompt's output, its seven steps and the shared tracking text in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the prompt to rule again does not change.

## ADDED Requirements

### Requirement: Rule-again prompt output
For revised ADRs, the prompt SHALL follow the contract in the commands reference, `docs/commands.md`. It names each ADR by its path relative to the project root, with `/` separators, and by its title when it has one; next to it, the path of the track's copy, relative to the project root, the revision the repository ruled on and the revision the track asks. For a named ADR, the prompt names that ADR alone. Without an argument, it lists every revised ADR and gives the steps once.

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
Step 5 SHALL tell the agent to keep the status unless what moved settles whether the convention applies, and to propose `rejected` only on evidence.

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
