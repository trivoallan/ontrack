## MODIFIED Requirements

### Requirement: A catalogue page shows the blank convention
A catalogue page SHALL show the convention as a repository receives it: its
status as a badge, a "checked" badge when the convention has a `check:`, a
line "A convention of <site name> X.Y.Z", its `traits:` block with the keys
left empty, its instructions when it has any, and the body of the file. The
instructions SHALL be read as `ontrack instructions` reads them (see
`instructions`, "Agent instructions"), whatever the convention's status, and
shown after the traits block, under the label "Instructions for agents", as
a list in their order. It MUST NOT show ontrack's ruling on that convention;
it SHALL link to the page of ontrack's ruling, under `adr/<alias>/`, when
ontrack has imported that convention.

#### Scenario: A convention ontrack accepted
- **WHEN** the catalogue page of ADR-0006 is built while ontrack's `docs/adr/engineering/ADR-0006-commits.md` is `accepted` with `commits.tool: commitlint`
- **THEN** the catalogue page shows a "proposed" badge, a "checked" badge and an empty `tool:` key
- **AND** it does not show `commitlint` in its traits block
- **AND** it links to `adr/engineering/adr-0006-commits/`

#### Scenario: A convention of the second track
- **WHEN** the catalogue page of `ontrack-security`'s ADR-0004 is built while the repository's `docs/adr/security/ADR-0004-secrets.md` exists
- **THEN** the page reads "A convention of ontrack-security 1.0.0"
- **AND** it links to `adr/security/adr-0004-secrets/`

#### Scenario: A convention with instructions
- **WHEN** the catalogue page of ADR-0002 is built and the track's file holds `instructions:` and `  - Write documentation in the language set by localization.language.documentation from the first draft.`
- **THEN** the page shows, after the traits block, "Instructions for agents" and a list holding that sentence

#### Scenario: A convention without instructions
- **WHEN** the track's file of a convention has no `instructions:` line
- **THEN** its catalogue page shows no "Instructions for agents" label
