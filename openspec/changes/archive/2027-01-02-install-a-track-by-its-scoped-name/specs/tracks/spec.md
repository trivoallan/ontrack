## REMOVED Requirements

### Requirement: The npm alias is the local namespace
**Reason**: a track installed under its scoped name is now accepted, so the alias is no longer the only source of the namespace.
**Migration**: none. A track installed under an alias keeps its namespace. See "Local namespace of a track".

## ADDED Requirements

### Requirement: Local namespace of a track
Each track's local namespace SHALL be the dependency name as written in the repository's `package.json`, without its scope when it has one. An alias SHALL set the namespace even when it differs from the installed package's own `name`. The namespace the track declares in its `ontrack` key SHALL be returned alongside, for information only. Where another requirement says the alias of a track, or `<alias>`, it SHALL mean this namespace.

#### Scenario: Alias different from the package name
- **WHEN** the repository declares `"platform": "git+https://example.com/adr-catalog.git"` and the installed package is named `adr-catalog` with `"ontrack": { "namespace": "catalog", "adr": "docs/adr" }`
- **THEN** the track's local namespace is `platform`, and its declared namespace is `catalog`

#### Scenario: Scoped name
- **WHEN** the repository declares `"@acme/rules": "^1.0.0"` and the installed package carries an `ontrack` key with `"namespace": "catalog"`
- **THEN** the track's local namespace is `rules`, and its declared namespace is `catalog`
- **AND** its ADR directory is under `node_modules/@acme/rules/`

#### Scenario: From the alias to the scoped name
- **WHEN** a repository that installed `@acme/rules` under the alias `rules`, and ruled on all its ADRs, installs the same version as `@acme/rules` instead
- **THEN** `plan` reports nothing new and exits with `0`

#### Scenario: From another alias to the scoped name
- **WHEN** the alias was `acme`, and the repository installs `@acme/rules` instead
- **THEN** `plan` reports the rename `docs/adr/acme/ → docs/adr/rules/`

### Requirement: One namespace per track
When two dependencies that carry an `ontrack` key have the same local namespace, discovery SHALL fail with an error that names both packages and the namespace. The error SHALL suggest installing one of them under an alias. When both install the same package, it SHALL say which one to uninstall instead: the alias, when there is one.

#### Scenario: Two scopes, one name
- **WHEN** the repository installs the tracks `@acme/rules` and `@other/rules`
- **THEN** discovery fails with `E116`, an error that names both and shows `npm i -D <alias>@npm:@other/rules`

#### Scenario: An alias and a scoped name
- **WHEN** the repository installs `@other/catalog` under the alias `rules`, and `@acme/rules` under its own name
- **THEN** discovery fails with an error that names `@other/catalog` and `@acme/rules`

#### Scenario: The same package twice
- **WHEN** the repository installs `@acme/rules` under the alias `rules` and under its own name
- **THEN** discovery fails with an error that shows `npm uninstall rules`

## MODIFIED Requirements

### Requirement: The alias local is reserved
`local` is the namespace of the repository's own ADRs. When a dependency that carries an `ontrack` key has `local` as its local namespace, discovery SHALL fail with an error that names the dependency and asks for another alias.

#### Scenario: A track aliased local
- **WHEN** the repository declares `"local": "npm:adr-catalog@1"` and the installed package carries an `ontrack` key
- **THEN** discovery fails with an error that names `local` and asks for another alias

#### Scenario: A scoped package named local
- **WHEN** the repository installs the track `@acme/local` under its own name
- **THEN** discovery fails with `E108`, an error that names `@acme/local` and asks for another alias
