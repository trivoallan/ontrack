## MODIFIED Requirements

### Requirement: Format of a first convention
The next step SHALL start with a complete first convention, to save as is in `adr/ADR-0001-commits.md`, between code fences and without indentation. Its frontmatter SHALL hold `adr`, `title`, `status: proposed`, `revision: 1`, a `check` command, `supersedes` and a `traits` block with an empty value, and its body a Decision section that recommends a value for that key.

The guide "Write your own track" SHALL show the same convention.

#### Scenario: Right after init --track
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error shows `status: proposed`, `revision: 1` and a `check:` line in a frontmatter

#### Scenario: Saved as is
- **WHEN** the convention is saved as is in the track, and `ontrack plan` runs in a repository that installs it
- **THEN** `plan` lists it as `new`, with no warning

#### Scenario: Its check
- **WHEN** a repository accepts the convention and runs `ontrack check`
- **THEN** the check passes once `commits.tool` has a value, and fails while it is empty

## ADDED Requirements

### Requirement: What the next step explains
After the convention, the next step SHALL say that:

- `status` is always `proposed`, and `revision` is required;
- `traits` holds what each repository chooses, its top key is named after the subject, and a convention with nothing to choose needs none;
- a recommended value is written in the Decision section, and its key stays empty in the frontmatter;
- `check` is an optional frontmatter key, a command that runs in a shell at the root of each repository that accepted the ADR, and reads the ruling from `ONTRACK_TRAITS`, whose content it shows for the example.

#### Scenario: The parts of the convention
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error shows `{"commits":{"tool":"commitlint"}}` as what the check reads in `ONTRACK_TRAITS`
- **AND** it says that `plan` warns when two tracks declare the same trait key
