## MODIFIED Requirements

### Requirement: adr and README
The command SHALL create `adr/` when absent, and write nothing in it. It SHALL write a `README.md` only when there is none, holding the npm install command under the namespace, for once the track is published, a "Try it before publishing" section with the `file:` install from a repository next to it, which needs no commit and no publish, and an empty table of domains. An existing `adr/` or `README.md` SHALL be reported `unchanged`. A file named `adr` SHALL fail with `E406`.

#### Scenario: An existing README
- **WHEN** `README.md` exists
- **THEN** its content is unchanged and the line is `README.md: unchanged`

#### Scenario: A new README
- **WHEN** `ontrack init --track` runs in `platform-governance` with no README
- **THEN** the README holds `npm i -D platform-governance@npm:platform-governance` under "Use it", and `npm i -D platform-governance@file:../platform-governance` under "Try it before publishing"

## ADDED Requirements

### Requirement: From file: to published
After the commands of the next step, the text form SHALL say that a `file:` install needs no commit and no publish, then, last, to publish the track before other repositories install it from npm, with the link to Publish it.

#### Scenario: From file: to published
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error says a `file:` install needs no commit and no publish
- **AND** its last line says to publish the track before other repositories install it from npm
