# tracks Specification

## Purpose
Lists the tracks a repository uses, by reading its npm dependencies, so that commands know each track's local namespace and where its ADRs live.

## Requirements

### Requirement: Tracks come from npm dependencies
The system SHALL read the `dependencies` and `devDependencies` of the repository's `package.json`, open each one's installed `node_modules/<name>/package.json`, and keep as a track every dependency whose installed `package.json` carries an `ontrack` object. Tracks SHALL be returned sorted by local namespace.

#### Scenario: One track among other dependencies
- **WHEN** the repository depends on `platform` (installed with an `ontrack` key) and on `left-pad` (installed without one)
- **THEN** exactly one track is returned, `platform`

#### Scenario: No track
- **WHEN** no installed dependency carries an `ontrack` key
- **THEN** an empty list is returned

### Requirement: The alias local is reserved
`local` is the namespace of the repository's own ADRs. Discovery SHALL fail when a track has it as its local namespace. The error SHALL name the dependency and ask for another alias.

#### Scenario: A track aliased local
- **WHEN** the repository declares `"local": "npm:adr-catalog@1"` and the installed package carries an `ontrack` key
- **THEN** discovery fails with an error that names `local` and asks for another alias

#### Scenario: A scoped package named local
- **WHEN** the repository installs the track `@acme/local` under its own name
- **THEN** discovery fails with `E108`, an error that names `@acme/local` and asks for another alias

### Requirement: Track ADR directory
The `ontrack` key SHALL hold an `adr` string, a path relative to the installed package. The system SHALL return it resolved to an absolute directory, and MUST reject it when it is missing, not a string, or resolves outside the installed package.

#### Scenario: Valid ADR directory
- **WHEN** the installed track declares `"adr": "docs/adr"`
- **THEN** the track's ADR directory is `<repository>/node_modules/<alias>/docs/adr`

#### Scenario: Path escaping the package
- **WHEN** the installed track declares `"adr": "../../etc"`
- **THEN** discovery fails with an error that names the track and its `adr` value

#### Scenario: Missing adr
- **WHEN** the installed track declares `"ontrack": { "namespace": "x" }`
- **THEN** discovery fails with an error that names the track and the missing `adr`

### Requirement: Missing installation is an error
When a declared dependency has no `node_modules/<name>/package.json`, discovery SHALL fail with an error that names the dependency and suggests running `npm install`. When the repository has no `package.json`, discovery SHALL fail with an error that names the expected path. When that file is not valid JSON, or its `dependencies` or `devDependencies` is not a map of names to versions, the error SHALL name the path and the cause: the parser's reason, or the field.

#### Scenario: Dependency not installed
- **WHEN** the repository declares `platform` but `node_modules/platform/package.json` does not exist
- **THEN** discovery fails with an error naming `platform` and `npm install`

#### Scenario: No package.json
- **WHEN** the repository root has no `package.json`
- **THEN** discovery fails with an error naming `<repository>/package.json`

### Requirement: Published schema file
ontrack SHALL publish a JSON Schema that describes the `ontrack` key of a track's `package.json`, at the path `schema/ontrack.schema.json` of the repository and of the installed package. The schema SHALL apply to a `package.json` document: it constrains the document's `ontrack` property and nothing else.

#### Scenario: Package without the key
- **WHEN** a `package.json` with no `ontrack` property is validated against the schema
- **THEN** it is valid, whatever its other properties

### Requirement: The schema agrees with track discovery
The schema SHALL agree with track discovery on the key's shape: `adr` is a required string, `namespace` is an optional string, and properties discovery ignores are allowed.

#### Scenario: Valid key
- **WHEN** a `package.json` holding `"ontrack": { "namespace": "catalog", "adr": "docs/adr" }` is validated against the schema
- **THEN** it is valid

#### Scenario: Missing adr
- **WHEN** a `package.json` holding `"ontrack": { "namespace": "x" }` is validated against the schema
- **THEN** it is invalid, and the error points at the missing `adr` property

#### Scenario: Wrong type
- **WHEN** a `package.json` holding `"ontrack": { "adr": 1 }` is validated against the schema
- **THEN** it is invalid

### Requirement: The schema calls the package a track
The schema's title and description SHALL call the package a track.

#### Scenario: The schema names a track
- **WHEN** `schema/ontrack.schema.json` is read
- **THEN** its title and the description of the `ontrack` property say "track", and neither says "source"

### Requirement: The published schema is derived
The published file MUST be the one derived from the model discovery validates with; a published file that differs from the derived one SHALL make the test suite fail.

#### Scenario: Published file out of date
- **WHEN** the model of the `ontrack` key changes and `schema/ontrack.schema.json` is not regenerated
- **THEN** the test suite fails and names the command that regenerates the file

### Requirement: Visibility of a track
Discovery SHALL return, for each track, the visibility its `ontrack` key declares: `public` or `private`. Any other value, or none, SHALL count as undeclared, and SHALL NOT fail discovery.

#### Scenario: A private track
- **WHEN** the installed package of track `platform` holds `"ontrack": { "adr": "adr", "visibility": "private" }`
- **THEN** the track's visibility is `private`

#### Scenario: An unknown value
- **WHEN** a track's `ontrack` key holds `"visibility": "internal"`
- **THEN** the track's visibility is undeclared, and discovery succeeds

### Requirement: Visibility of the repository
The repository's visibility SHALL be read from the `visibility` property of an `ontrack` object in the repository's own `package.json`, with the same values and the same rule for any other value. An `ontrack` key in the repository's own `package.json` SHALL NOT make the repository a track of itself.

#### Scenario: A public repository
- **WHEN** the repository's `package.json` holds `"ontrack": { "visibility": "public" }`
- **THEN** the repository's visibility is `public`

#### Scenario: Nothing declared
- **WHEN** the repository's `package.json` has no `ontrack` key
- **THEN** the repository's visibility is undeclared

### Requirement: The schema describes the visibility
The published schema SHALL accept `visibility` in the `ontrack` key with the values `public` and `private`, and SHALL NOT require it.

#### Scenario: Visibility in the schema
- **WHEN** `schema/ontrack.schema.json` is read
- **THEN** its `ontrack` property describes `visibility` with the values `public` and `private`, and `visibility` is not among the required properties

### Requirement: On-demand tracks
A track SHALL be on-demand when `import`, in the `ontrack` object of the repository's own `package.json`, holds an entry for its alias. Without an entry, it SHALL NOT be. An entry SHALL be an object, whose only key, `domains`, is optional: the list of the domains the repository subscribes to.

#### Scenario: One track of two
- **WHEN** the repository installs `platform` and `engineering`, and holds `"ontrack": { "import": { "platform": {} } }`
- **THEN** `platform` is on-demand, and `engineering` is not

#### Scenario: Subscribed domains
- **WHEN** the repository installs `platform` and holds `"ontrack": { "import": { "platform": { "domains": ["quality"] } } }`
- **THEN** `platform` is on-demand, and the repository subscribes to its domain `quality`

### Requirement: Invalid import entries
Discovery SHALL fail when `import` is present and is not an object, when an entry is not an object, when an entry holds another key than `domains`, or when `domains` is not a list of non-empty strings. The error SHALL name the repository's `package.json` and the entry, and show the shape to write or name the key it takes.

#### Scenario: A list of aliases
- **WHEN** the repository holds `"ontrack": { "import": ["platform"] }`
- **THEN** discovery fails with an error that names `ontrack.import` and shows `"import": { "<alias>": {} }`

#### Scenario: An unknown key
- **WHEN** the repository holds `"ontrack": { "import": { "platform": { "domain": [] } } }`
- **THEN** discovery fails with an error that names `ontrack.import.platform` and `domain`, and says that `domains` is the only key it takes

#### Scenario: Domains that are not a list
- **WHEN** the repository holds `"ontrack": { "import": { "platform": { "domains": "quality" } } }`
- **THEN** discovery fails with an error that names `ontrack.import.platform.domains` and shows `"domains": ["<domain>"]`

### Requirement: Import entry without its track
Discovery SHALL fail when an entry of `import` names an alias that is not an installed track. The error SHALL name the alias, list the installed tracks, and say that the entry can be removed.

#### Scenario: A misspelled alias
- **WHEN** the repository installs `platform` and holds `"ontrack": { "import": { "plattform": {} } }`
- **THEN** discovery fails with an error that names `plattform` and lists `platform`

### Requirement: Schema of the repository's key
ontrack SHALL publish, at `schema/repository.schema.json` of the repository and of the installed package, a JSON Schema derived from the models it reads the `ontrack` key of a repository's `package.json` with. It SHALL describe `visibility`, `import` and the `domains` of an entry, and require none. It SHALL apply to a `package.json` document and constrain its `ontrack` property only.

#### Scenario: An on-demand entry
- **WHEN** a `package.json` holding `"ontrack": { "import": { "platform": {} } }` is validated against the schema
- **THEN** it is valid

#### Scenario: Subscribed domains in the schema
- **WHEN** a `package.json` holding `"ontrack": { "import": { "platform": { "domains": ["quality"] } } }` is validated against the schema
- **THEN** it is valid

#### Scenario: Published repository schema out of date
- **WHEN** a model of the key changes and `schema/repository.schema.json` is not regenerated
- **THEN** the test suite fails and names the command that regenerates the file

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
When two dependencies that carry an `ontrack` key have the same local namespace, discovery SHALL fail with an error that names both packages and the namespace. The error SHALL say which one to uninstall, an alias when there is one. Unless both are the same package, it SHALL suggest installing that one again under another alias.

#### Scenario: Two scopes, one name
- **WHEN** the repository installs the tracks `@acme/rules` and `@other/rules`
- **THEN** discovery fails with `E116`, an error that names both and shows `npm i -D <alias>@npm:@other/rules`

#### Scenario: An alias and a scoped name
- **WHEN** the repository installs `@other/catalog` under the alias `rules`, and `@acme/rules` under its own name
- **THEN** discovery fails with an error that names both, and shows `npm i -D <alias>@npm:@other/catalog`

#### Scenario: The same package twice
- **WHEN** the repository installs `@acme/rules` under the alias `rules` and under its own name
- **THEN** discovery fails with an error that shows `npm uninstall rules`

### Requirement: Mistyped repository key
When a key of the `ontrack` object of the repository's `package.json` is close to `import` or `visibility` without being a key ontrack reads, `plan`, `apply` and `add` SHALL write on standard error `warning: package.json: "ontrack.<key>" is not a key ontrack reads; did you mean "<name>"?`. Close means one letter added, removed or replaced, or two neighbors swapped, whatever the case. `plan --json`, and `apply` and `add` when they refuse to run, SHALL stay silent. They SHALL NOT report any other unknown key, nor change their exit code.

#### Scenario: A plural
- **WHEN** the repository holds `"ontrack": { "imports": { "platform": {} } }` and `ontrack plan` runs
- **THEN** standard error holds `warning: package.json: "ontrack.imports" is not a key ontrack reads; did you mean "import"?`
- **AND** the plan is the one of a repository with no `imports` key

#### Scenario: A key of another tool
- **WHEN** the repository holds `"ontrack": { "owner": "platform team" }`
- **THEN** no warning is written

### Requirement: Repository key that is not an object
When `ontrack` in the repository's `package.json` is present and is not an object, `plan`, `apply` and `add` SHALL write on standard error `warning: package.json: "ontrack" must be an object, such as "ontrack": { "import": { "<alias>": {} } }; it is ignored`, and go on as without it.

#### Scenario: A string
- **WHEN** the repository holds `"ontrack": "platform"` and `ontrack plan` runs
- **THEN** standard error holds the warning, and the exit code is the one without the key
