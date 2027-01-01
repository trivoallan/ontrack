## MODIFIED Requirements

### Requirement: Prompt for a named ADR
A revised ADR SHALL yield the prompt to rule again, whatever its status, or the re-read prompt when it is superseded. A pending ADR SHALL yield the review prompt. An `accepted` ADR that is neither revised nor superseded SHALL yield the supersession prompt.

#### Scenario: Already ruled
- **WHEN** the user runs `ontrack review ADR-0001`, that ADR is `accepted`, and no `accepted` ADR names it in `supersedes:`
- **THEN** standard output holds the supersession prompt for `trivoallan/ADR-0001-record-architecture-decisions`, and the exit code is `2`

#### Scenario: Conflict elsewhere does not stop a supersession
- **WHEN** two `accepted` ADRs share the trait key `commits.tool`, and the user runs `ontrack review` naming one of them
- **THEN** standard output holds the supersession prompt for the named ADR

#### Scenario: Revised and superseded
- **WHEN** the user runs `ontrack review ADR-0012-delivery`, that ADR is revised, and the `accepted` ADR `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** standard output holds the re-read prompt, which names both, and the exit code is `2`

### Requirement: Revised ADRs
A revised ADR is one the `plan` capability reports as `revised` and whose copy under `docs/adr/` has a status other than `proposed`. Without an argument, when no ADR is new and none is pending, `ontrack review` SHALL select every revised ADR that is not superseded, in reference order. While an ADR is pending, it SHALL select the pending ADRs only. A `proposed` ADR that `plan` reports as `revised` is pending, not revised.

#### Scenario: Revised ADRs once nothing is pending
- **WHEN** `trivoallan/ADR-0001-record-architecture-decisions` is `accepted` at revision `1` and its track ships revision `3`, `trivoallan/ADR-0012-delivery` is `rejected` at revision `1` and its track ships revision `2`, and no ADR is `proposed`
- **THEN** `ontrack review` prints the prompt to rule again, listing both ADRs in that order, and exits with `2`

#### Scenario: Pending ADRs first
- **WHEN** one ADR is revised and another is `proposed`
- **THEN** `ontrack review` prints the sequence prompt for the `proposed` ADR, and does not name the revised one

#### Scenario: A named revised ADR
- **WHEN** the user runs `ontrack review ADR-0012-delivery`, and that ADR is `rejected` and revised
- **THEN** the prompt to rule again is printed for it, and the exit code is `2`

#### Scenario: Tracks not installed
- **WHEN** `ontrack review` runs on a project without `package.json`, whose ADRs are all `accepted`
- **THEN** standard output is empty and the exit code is `0`

### Requirement: Carried-over ADRs
A carried-over ADR is one the `plan` capability reports as `carried`. Without an argument, `ontrack review` MUST NOT select it to rule again. Named as the argument, it SHALL be treated as a revised ADR: the prompt to rule it again is printed, or the re-read prompt when it is superseded.

#### Scenario: Not ruled again by default
- **WHEN** no ADR is new or `proposed`, `ADR-0001-record-architecture-decisions` is revised and `ADR-0007-tests` is carried over
- **THEN** the prompt to rule again lists `ADR-0001-record-architecture-decisions` only

#### Scenario: Named to rule it again
- **WHEN** the user runs `ontrack review ADR-0007-tests`, and that ADR is carried over
- **THEN** the prompt to rule it again is printed, and the exit code is `2`

## ADDED Requirements

### Requirement: Decisions to re-read
A revised ADR is superseded when an `accepted` ADR names it in `supersedes:`. The decisions to re-read are those in force that supersede it: when the one that names it is itself superseded, the one at the end of the chain. Without an argument, when no ADR is new, pending or revised and not superseded, `ontrack review` SHALL print the re-read prompt for every superseded revised ADR, in reference order.

#### Scenario: Only superseded ADRs are revised
- **WHEN** the only revised ADR is `trivoallan/ADR-0012-delivery`, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** `ontrack review` prints the re-read prompt, and exits with `2`

#### Scenario: ADRs to rule again first
- **WHEN** another revised ADR is superseded by none
- **THEN** `ontrack review` prints the prompt to rule that one again, and does not name `trivoallan/ADR-0012-delivery`

#### Scenario: The decision is itself superseded
- **WHEN** `local/ADR-0002-b` is `accepted` and supersedes `local/ADR-0001-deliver-by-hand`
- **THEN** the prompt names `local/ADR-0002-b`, and not `local/ADR-0001-deliver-by-hand`

### Requirement: Re-read prompt output
The re-read prompt SHALL be printed to standard output. Its text for the tested case is `test/fixtures/review/reread.txt`. For each superseded ADR, it SHALL give the path and title of the copy, the path, title and reference of each decision to re-read, the path of the track's copy and both revisions, then the note of each revision (see "Revision items of a track's copy"). It SHALL say that the copy is no longer in force and is not ruled again, and SHALL NOT say that its ruling stands.

#### Scenario: One decision to re-read
- **WHEN** `ontrack review` prints the re-read prompt for `trivoallan/ADR-0012-delivery`, revised from `1` to `2`
- **THEN** it names both files, the track's copy and both revisions, and holds `  - Revision 2: ` with the track's note

### Requirement: Re-read steps
The re-read prompt SHALL tell the agent to take each ADR through six steps, in this order:
1. read the decision and both copies;
2. list what the revision changed;
3. compare each change with the decision;
4. present the comparison and wait for the user's answer;
5. leave the decision untouched when the user keeps it, or follow `npx ontrack review <reference>` when the user changes it;
6. set the revision of the superseded copy and run `npx ontrack apply`.

#### Scenario: Answer before writing
- **WHEN** `ontrack review` prints the re-read prompt
- **THEN** the instruction to write nothing until the user answers comes before the instruction to set the revision

### Requirement: Revision taken after a re-read
Step 6 SHALL tell the agent, once the user has answered, to set `revision:` in the superseded copy to the track's and to change nothing else in it, and to leave the copy untouched when the user does not answer.

#### Scenario: The decision is kept
- **WHEN** the user keeps the decision, the agent sets the copy's revision, and `ontrack apply` runs
- **THEN** the decision's file is unchanged, and `ontrack plan` exits with `0` when nothing else is pending
