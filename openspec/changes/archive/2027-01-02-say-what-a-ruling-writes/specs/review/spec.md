## ADDED Requirements

### Requirement: Statuses of a ruling
Step 6 of the review prompts, and of the prompts to rule again, SHALL name the two statuses of a ruling: `accepted` when the convention applies, with the recommended values or others, and `rejected` when it does not.

#### Scenario: Both statuses named
- **WHEN** `ontrack review` prints a review prompt, in either form, or a prompt to rule again
- **THEN** step 6 names `accepted` and `rejected`, and says when each applies

### Requirement: Place of the reasons
Step 7 of the review prompts, and of the prompts to rule again, SHALL tell the agent to write the reason for a rejection, or for every departure from the recommendation, at the end of the ADR's Decision section, without a new heading. The sequence prompt SHALL give the same place for the origin of values adopted from the list of recommendations.

#### Scenario: Reasons in the Decision section
- **WHEN** `ontrack review` prints a review prompt, in either form, or a prompt to rule again
- **THEN** step 7 places the reasons at the end of the Decision section, without a new heading

#### Scenario: Adopted values
- **WHEN** `ontrack review` prints the sequence prompt for two pending ADRs
- **THEN** it places the origin of the adopted values at the end of the Decision section, without a new heading

### Requirement: An edited copy is expected
Step 7 of the review prompts SHALL say that editing the ADR's file is how a ruling is recorded, that `npx ontrack apply` keeps it, and that `npx ontrack plan` does not report it as a change, since it compares the revision and not the text.

#### Scenario: The prompt says so
- **WHEN** `ontrack review` prints a review prompt, in either form
- **THEN** step 7 ends by saying that `apply` keeps the ruling and that `plan` does not report it as a change

#### Scenario: The commands behave so
- **WHEN** the repository's copy of `trivoallan/ADR-0006-commits` is ruled `accepted`, at the track's revision, with a value and a reason in its Decision section
- **THEN** `ontrack plan` counts it as `unchanged`, and `ontrack apply` leaves the file as it was ruled
