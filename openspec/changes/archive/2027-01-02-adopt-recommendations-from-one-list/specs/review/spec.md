## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Shared keys in the sequence prompt
In the sequence prompt, the line of an ADR that declares a key `plan` reports as shared SHALL be followed by `; ` and `` `<key>` is also declared by `<reference>` `` for each such key, the references being the other ADRs. When any line does, the list SHALL be followed by a blank line and a paragraph asking to keep those ADRs next to each other and to rule them so that only one of them decides each key, and to adopt none of them from the list of recommendations.

#### Scenario: Two ADRs share forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` are `proposed` and both declare `forge.vendor`
- **THEN** the line of the first ends with `` ; `forge.vendor` is also declared by `platform/ADR-0004-forge` ``, and the paragraph follows the list

#### Scenario: No shared key
- **WHEN** no key is shared
- **THEN** the prompt is `test/fixtures/review/sequence.txt`
