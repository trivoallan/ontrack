## ADDED Requirements

### Requirement: What changed at each revision
The prompt to rule one named revised ADR again SHALL hold, after its opening paragraphs and before its steps, the line `What changed in the convention, as the track's copy lists it:`, an empty line, one line `- Revision <N>: <note>` for each revision after the one the repository ruled on, up to the one the track asks, in order, then an empty line. The prompt for every revised ADR SHALL hold no such list.

#### Scenario: One revision listed
- **WHEN** the repository ruled `trivoallan/ADR-0012-delivery` on revision `1`, and its track's copy, at revision `2`, lists revision `2` as `a new key. Rule on it.`
- **THEN** `ontrack review ADR-0012-delivery` prints `- Revision 2: a new key. Rule on it.` under the line `What changed in the convention, as the track's copy lists it:`, before step 1

#### Scenario: Every revised ADR
- **WHEN** `ontrack review` runs without an argument and prints the prompt for every revised ADR
- **THEN** that prompt holds no `What changed in the convention` line

### Requirement: Revision items of a track's copy
The note of revision `<N>` SHALL be read from the first line of the track's copy that starts at column zero with `- Revision <N>:` or `* Revision <N>:`: the text after that prefix, joined with a space to each indented, non-blank line that directly follows it, each trimmed.

#### Scenario: An item on two lines
- **WHEN** the track's copy holds `- Revision 3: three,` then `  continued.`
- **THEN** the note of revision `3` is `three, continued.`

#### Scenario: Two items for one revision
- **WHEN** the track's copy holds two lines starting with `- Revision 3:`
- **THEN** the note of revision `3` comes from the first

### Requirement: A revision the track does not list
When the track's copy holds no item for a revision, its note SHALL be `the track's copy does not say; read it in full.`

#### Scenario: Revisions not listed
- **WHEN** the repository ruled `trivoallan/ADR-0001-record-architecture-decisions` on revision `1`, and its track's copy, at revision `3`, lists no revision
- **THEN** the prompt holds `- Revision 2: the track's copy does not say; read it in full.` and the same line for revision `3`
