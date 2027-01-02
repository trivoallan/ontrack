# adr-revision Specification

## Purpose

Reads the `revision:` of an inherited ADR from files ontrack did not write, and classifies an imported ADR against its upstream copy so that `plan` can say whether a ruling must be taken again.

## Requirements

### Requirement: Bounded frontmatter
The system SHALL recognize an ADR's frontmatter only when the file's first line is a `---` fence and a closing `---` fence follows before any line that cannot belong to a frontmatter. A line can belong to a frontmatter when it is blank, a `#` comment, a top-level `key:` entry, a `- ` block-sequence item, or an indented continuation. Any other line ends the search, and the frontmatter is then unreadable.

#### Scenario: Well-formed frontmatter
- **WHEN** a file starts with `---`, holds `status: proposed` and `revision: 2`, then a `---` line
- **THEN** its frontmatter is recognized

#### Scenario: Truncated frontmatter followed by an example block
- **WHEN** a file starts with `---`, has no closing fence before a prose line, and later shows a fenced YAML example with its own `---` lines
- **THEN** the frontmatter is unreadable, and the example's fences are never taken for its end

#### Scenario: Block sequence at column zero
- **WHEN** the frontmatter holds `authors:` followed by `- Jane` at column zero
- **THEN** the frontmatter is recognized

### Requirement: Reading the revision
The system SHALL read `revision:` only from the recognized frontmatter, from a top-level line whose value is a non-negative integer. It SHALL return no revision when the frontmatter is unreadable, when the key is absent, or when its value is not an integer.

#### Scenario: Revision present
- **WHEN** the frontmatter holds `revision: 3`
- **THEN** the revision read is `3`

#### Scenario: Revision only in the body
- **WHEN** the frontmatter has no `revision:` and the body shows an example frontmatter holding `revision: 5`
- **THEN** no revision is read

#### Scenario: Non-integer value
- **WHEN** the frontmatter holds `revision: two`
- **THEN** no revision is read

### Requirement: Classification order
The system SHALL classify an imported ADR against its upstream copy, in this order:
1. `unreadable` when the imported ADR's frontmatter is unreadable;
2. `undetermined` when the imported ADR has no revision or a revision of `0`, or when the upstream copy has no revision;
3. `stale` when the imported revision is lower than the upstream revision;
4. `up-to-date` otherwise.

#### Scenario: Upstream moved the convention
- **WHEN** the imported ADR has `revision: 1` and the upstream copy has `revision: 2`
- **THEN** the ADR is `stale`

#### Scenario: Revision zero is a flag, not a number
- **WHEN** the imported ADR has `revision: 0` and the upstream copy has `revision: 0`
- **THEN** the ADR is `undetermined`

#### Scenario: No imported revision
- **WHEN** the imported ADR's frontmatter has no `revision:`
- **THEN** the ADR is `undetermined`

#### Scenario: Upstream without revision
- **WHEN** the imported ADR has `revision: 1` and the upstream copy has no `revision:`
- **THEN** the ADR is `undetermined`

#### Scenario: Imported revision ahead of upstream
- **WHEN** the imported ADR has `revision: 3` and the upstream copy has `revision: 2`
- **THEN** the ADR is `up-to-date`

#### Scenario: Unreadable imported ADR
- **WHEN** the imported ADR has no recognizable frontmatter
- **THEN** the ADR is `unreadable`, whatever the upstream copy holds

### Requirement: Only the revision is compared
Only `revision:` SHALL be compared. The files' bytes, the ADR's status, its filled-in fields and its local ruling MUST NOT influence the result.

#### Scenario: Only the local ruling changed
- **WHEN** both copies have `revision: 2`, and the imported one has `status: accepted` and filled-in fields that the upstream copy lacks
- **THEN** the ADR is `up-to-date`

### Requirement: Reading the title
The system SHALL read an ADR's title from a top-level `title:` key of the recognized frontmatter, with surrounding quotes and whitespace removed. When there is none, it SHALL use the first line of the body that starts with `# `, without the `# ` marker. When that heading starts with the ADR's name followed by `:` (for `ADR-0001.md`, `ADR-0001:`), that prefix and the following whitespace SHALL be removed. It SHALL return no title when neither exists or the result is empty.

#### Scenario: Frontmatter title
- **WHEN** the frontmatter holds `title: Commits`
- **THEN** the title is `Commits`

#### Scenario: Quoted frontmatter title
- **WHEN** the frontmatter holds `title: "Forge and CI"`
- **THEN** the title is `Forge and CI`

#### Scenario: Heading repeating the name
- **WHEN** `ADR-0001.md` has no `title:` and its body starts with `# ADR-0001: Record significant decisions as ADRs`
- **THEN** the title is `Record significant decisions as ADRs`

#### Scenario: Plain heading
- **WHEN** the frontmatter has no `title:` and the body's first heading is `# Software Architecture`
- **THEN** the title is `Software Architecture`

#### Scenario: No title
- **WHEN** the frontmatter has no `title:` and the body has no `# ` heading
- **THEN** no title is read

#### Scenario: Unreadable frontmatter
- **WHEN** the file has no recognizable frontmatter and starts with `# Rules`
- **THEN** the title is `Rules`

### Requirement: Same trait keys
The system SHALL say that a ruled copy holds the trait keys of the track's copy when the `traits:` value of both frontmatters, read as YAML, has the same keys in every mapping the track's copy declares, at any depth: no key added, removed or renamed. Values MUST NOT count: below a key the track's copy leaves without a mapping, whatever the ruled copy holds is that key's value.

#### Scenario: Only the values differ
- **WHEN** the ruled copy holds `review.by: maintainer` and `review.approvals: 0`, and the track's copy holds `review.by` and `review.approvals` empty
- **THEN** the copies hold the same trait keys

#### Scenario: A value written as a mapping
- **WHEN** the track's copy holds `review.approvals` empty and the ruled copy holds a mapping under `review.approvals`
- **THEN** the copies hold the same trait keys

#### Scenario: A key added upstream
- **WHEN** the ruled copy holds `review.by` and `review.approvals`, and the track's copy adds `review.bots`
- **THEN** the trait keys differ

#### Scenario: A key renamed upstream
- **WHEN** the ruled copy holds `review.approvals` and the track's copy holds `review.count` in its place
- **THEN** the trait keys differ

### Requirement: Trait keys that cannot be compared
The system SHALL say the trait keys differ when the track's copy declares no trait key, when either frontmatter is unreadable or is not a YAML mapping, and when the ruled copy has no `traits:` while the track's has some.

#### Scenario: No trait key upstream
- **WHEN** neither copy has a `traits:` key
- **THEN** the trait keys differ

#### Scenario: A rejected copy without its block
- **WHEN** the ruled copy has no `traits:` key and the track's copy holds `review.by`
- **THEN** the trait keys differ

### Requirement: Reading the domain
The domain of an ADR SHALL be the value of the first top-level `domain:` line of its recognized frontmatter, read as `status:` is, without surrounding quotes. It is free text, with a single value. An ADR SHALL have no domain when its frontmatter is unreadable, or when the key is absent or empty.

#### Scenario: A domain of several words
- **WHEN** the frontmatter holds `domain: "Ways of working" # as in the README`
- **THEN** the domain read is `Ways of working`

#### Scenario: An empty domain
- **WHEN** the frontmatter holds `domain:` with no value
- **THEN** the ADR has no domain

### Requirement: Reading the requirements
The requirements of an ADR SHALL be the entries of the `requires:` key of its recognized frontmatter, written as those of `supersedes:` are: a flow list, or `- ` lines below. A lone name on the line SHALL be one entry, and a comment line between two items SHALL be skipped. An ADR SHALL require nothing when its frontmatter is unreadable, or when the key is absent or empty. An entry designates the ADR of the same track whose identifier, or file name without `.md`, it is. It SHALL be unknown when it designates no ADR of the track, or several.

#### Scenario: Two forms
- **WHEN** the track ships `ADR-0006-commits.md` with `adr: ADR-0006`, and another ADR holds `requires: [ADR-0006]` or `requires: [ADR-0006-commits]`
- **THEN** that ADR requires `ADR-0006-commits`

#### Scenario: A reference
- **WHEN** an ADR of the track installed as `platform` holds `requires: [platform/ADR-0006-commits]`
- **THEN** the entry is unknown

### Requirement: Reading the revisions that ask for a new ruling
The revisions that ask for a new ruling SHALL be the entries of the `rule_again:` key of the recognized frontmatter of the track's copy, read as YAML: a flow list, `- ` lines below, or a lone number. An absent or empty key asks for nothing. The key in the repository's copy MUST NOT count, nor the text of the ADR.

#### Scenario: A list
- **WHEN** the track's copy has `revision: 4` and holds `rule_again: [2, 4]`
- **THEN** the revisions 2 and 4 ask for a new ruling

#### Scenario: A list over several lines
- **WHEN** the track's copy has `revision: 3` and holds `rule_again: [2,` followed by the indented line `3]`
- **THEN** the revisions 2 and 3 ask for a new ruling

### Requirement: Invalid entries of rule_again
An entry SHALL be invalid when it is not an integer above `1` and at most the ADR's `revision:`, and a value that is not valid YAML SHALL be one invalid entry, as SHALL each further line that holds the key.

#### Scenario: Invalid entries
- **WHEN** the track's copy has `revision: 3` and holds `rule_again: [1, 2, 4, two]`
- **THEN** the revision 2 asks for a new ruling, and `1`, `4` and `two` are invalid

#### Scenario: The key written twice
- **WHEN** the track's copy has `revision: 3`, and holds `rule_again: [2]` then `rule_again: [3]`
- **THEN** the revision 2 asks for a new ruling, and `rule_again: [3]` is invalid
