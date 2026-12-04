## MODIFIED Requirements

### Requirement: The instructions document
`instructions --json` SHALL print the keys `hint`, `decided`, `pending` and `block`. A decided ADR, one with a section in the block, SHALL hold `ref`, `title`, `status`, `path`, `traits`, its YAML as one text (empty when it carries no decided traits), and `instructions`, the list of its instructions (empty when it has none). `block` SHALL be the text `ontrack instructions` prints.

#### Scenario: Block unchanged
- **WHEN** `ontrack instructions --json` and `ontrack instructions` run on the same repository
- **THEN** `block` equals the standard output of the second

#### Scenario: Decided ADR with instructions
- **WHEN** `engineering/ADR-0002-localization` is decided with the instruction `Write in French from the first draft.`
- **THEN** its entry has `"instructions": ["Write in French from the first draft."]`

#### Scenario: Instructions without traits
- **WHEN** `local/ADR-0003-c` is `accepted` with the instruction `Do it.` and no `traits:` line
- **THEN** its entry has `"traits": ""` and `"instructions": ["Do it."]`
