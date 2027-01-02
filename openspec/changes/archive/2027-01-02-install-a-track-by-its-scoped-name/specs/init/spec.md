## MODIFIED Requirements

### Requirement: adr and README
The command SHALL create `adr/` when absent, and write nothing in it. It SHALL write a `README.md` only when there is none, holding the npm install command, for once the track is published, a "Try it before publishing" section with the `file:` install from a repository next to it, which needs no commit and no publish, and an empty table of domains. Both commands SHALL install the track under its package name. When its declared namespace is not that name without the scope, they SHALL use that namespace as an alias. An existing `adr/` or `README.md` SHALL be reported `unchanged`. A file named `adr` SHALL fail with `E406`.

#### Scenario: An existing README
- **WHEN** `README.md` exists
- **THEN** its content is unchanged and the line is `README.md: unchanged`

#### Scenario: A new README
- **WHEN** `ontrack init --track` runs in `platform-governance` with no README
- **THEN** the README holds `npm i -D platform-governance` under "Use it", and `npm i -D platform-governance@file:../platform-governance` under "Try it before publishing"

#### Scenario: A scoped track
- **WHEN** `ontrack init --track --name @acme/rules` runs in `rules` with no README
- **THEN** the README holds `npm i -D @acme/rules` and `npm i -D @acme/rules@file:../rules`

#### Scenario: A declared namespace
- **WHEN** `package.json` names the package `@acme/rules` and declares the namespace `platform`
- **THEN** the README holds `npm i -D platform@npm:@acme/rules`
