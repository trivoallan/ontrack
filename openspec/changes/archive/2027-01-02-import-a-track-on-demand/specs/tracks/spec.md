## ADDED Requirements

### Requirement: On-demand tracks
A track SHALL be on-demand when `import`, in the `ontrack` object of the repository's own `package.json`, holds an entry for its alias. Without an entry, it SHALL NOT be. An entry SHALL be an object with no key.

#### Scenario: One track of two
- **WHEN** the repository installs `platform` and `engineering`, and holds `"ontrack": { "import": { "platform": {} } }`
- **THEN** `platform` is on-demand, and `engineering` is not

### Requirement: Invalid import entries
Discovery SHALL fail when `import` is present and is not an object, when an entry is not an object, or when an entry holds a key. The error SHALL name the repository's `package.json` and the entry, and show the shape to write or the key to remove.

#### Scenario: A list of aliases
- **WHEN** the repository holds `"ontrack": { "import": ["platform"] }`
- **THEN** discovery fails with an error that names `ontrack.import` and shows `"import": { "<alias>": {} }`

#### Scenario: An unknown key
- **WHEN** the repository holds `"ontrack": { "import": { "platform": { "domain": [] } } }`
- **THEN** discovery fails with an error that names `ontrack.import.platform` and `domain`

### Requirement: Import entry without its track
Discovery SHALL fail when an entry of `import` names an alias that is not an installed track. The error SHALL name the alias, list the installed tracks, and say that the entry can be removed.

#### Scenario: A misspelled alias
- **WHEN** the repository installs `platform` and holds `"ontrack": { "import": { "plattform": {} } }`
- **THEN** discovery fails with an error that names `plattform` and lists `platform`

### Requirement: Schema of the repository's key
ontrack SHALL publish, at `schema/repository.schema.json` of the repository and of the installed package, a JSON Schema derived from the models it reads the `ontrack` key of a repository's `package.json` with. It SHALL describe `visibility` and `import`, and require neither. It SHALL apply to a `package.json` document and constrain its `ontrack` property only.

#### Scenario: An on-demand entry
- **WHEN** a `package.json` holding `"ontrack": { "import": { "platform": {} } }` is validated against the schema
- **THEN** it is valid

#### Scenario: Published repository schema out of date
- **WHEN** a model of the key changes and `schema/repository.schema.json` is not regenerated
- **THEN** the test suite fails and names the command that regenerates the file

