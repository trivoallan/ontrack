## ADDED Requirements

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
