## ADDED Requirements

### Requirement: The only output contract
The `--json` documents and their published schemas SHALL be the only output of ontrack that a script may depend on across minor versions. The text form of a command and the text of a prompt are for people and coding agents: a minor version MAY change them. The commands reference SHALL say so on its JSON output page.

#### Scenario: A script reads plan
- **WHEN** a reader looks for what to parse in the output of `ontrack plan`
- **THEN** `docs/commands/json-output.md` sends them to `ontrack --json plan` and its schema
- **AND** no page of the commands reference calls the text output a contract

#### Scenario: The text form changes in a minor version
- **WHEN** a minor version changes a line of the text output of `ontrack check` and leaves `ontrack --json check` unchanged
- **THEN** the change is not breaking
