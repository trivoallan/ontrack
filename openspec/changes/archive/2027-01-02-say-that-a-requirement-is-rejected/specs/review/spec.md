## ADDED Requirements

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
