## ADDED Requirements

### Requirement: One navigation entry per command
Under Reference › Commands, the navigation SHALL list "Overview and exit codes", then "JSON output", then one entry per command in this order: `plan`, `apply`, `instructions`, `review`, `decide`, `suggest`, `check`. It SHALL list no other page.

#### Scenario: The commands in the order of the journey
- **WHEN** a reader opens Reference › Commands
- **THEN** the navigation shows exactly 9 entries, and `plan` comes before `apply`, which comes before `check`

### Requirement: A command page shows its output and its schema
The page of a command that prints a report or a prompt SHALL show one example of its text output, included from the fixture the tests compare against, so that the published example is the tested one. A command with a `--json` document SHALL link to its schema under `schema/` and SHALL NOT repeat its keys in a hand-written table.

#### Scenario: The plan page
- **WHEN** `test/fixtures/plan/output.txt` changes and the site is rebuilt
- **THEN** the page `commands/plan/` shows the new example
- **AND** it links to `schema/plan.schema.json` and holds no table of the document's keys

### Requirement: Former output pages redirect
Each former output page of a command SHALL redirect to the page of that command: `commands/plan-output`, `commands/plan-all`, `commands/plan-sync-lines` and `commands/plan-moves-and-warnings` to `commands/plan/`, `commands/apply-output` to `commands/apply/`, `commands/check-output` to `commands/check/`, and `commands/instructions-output` to `commands/instructions/`.

#### Scenario: A link to a former output page
- **WHEN** a reader opens `/ontrack/commands/plan-all/`
- **THEN** the reader arrives at `/ontrack/commands/plan/`

### Requirement: Former prompt pages redirect
The pages `commands/review-prompt`, `commands/review-import`, `commands/review-sequence`, `commands/review-revision`, `commands/review-one-adr` and `commands/review-supersession` SHALL redirect to `how-it-works/what-the-agent-does-during-a-review/`.

#### Scenario: A link to a former prompt page
- **WHEN** a reader opens `/ontrack/commands/review-sequence/`
- **THEN** the reader arrives at `/ontrack/how-it-works/what-the-agent-does-during-a-review/`
