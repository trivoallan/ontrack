## MODIFIED Requirements

### Requirement: Tracks come from npm dependencies
The system SHALL read the `dependencies` and `devDependencies` of the repository's `package.json`, open each one's installed `node_modules/<name>/package.json`, and keep as a track every dependency whose installed `package.json` carries an `ontrack` object. Tracks SHALL be returned sorted by local namespace.

#### Scenario: One track among other dependencies
- **WHEN** the repository depends on `platform` (installed with an `ontrack` key) and on `left-pad` (installed without one)
- **THEN** exactly one track is returned, `platform`

#### Scenario: No track
- **WHEN** no installed dependency carries an `ontrack` key
- **THEN** an empty list is returned

### Requirement: The npm alias is the local namespace
Each track's local namespace SHALL be the dependency name as written in the repository's `package.json`, even when it differs from the installed package's own `name`. The namespace the track declares in its `ontrack` key SHALL be returned alongside, for information only.

#### Scenario: Alias different from the package name
- **WHEN** the repository declares `"platform": "git+https://example.com/adr-catalog.git"` and the installed package is named `adr-catalog` with `"ontrack": { "namespace": "catalog", "adr": "docs/adr" }`
- **THEN** the track's local namespace is `platform`, and its declared namespace is `catalog`

#### Scenario: Scoped alias
- **WHEN** a scoped dependency such as `@acme/rules` carries an `ontrack` key
- **THEN** discovery fails with an error that calls `@acme/rules` a track and asks for an unscoped alias

### Requirement: The alias local is reserved
`local` is the namespace of the repository's own ADRs. When a dependency that carries an `ontrack` key is declared under the name `local`, discovery SHALL fail with an error that names `local` and asks for another alias.

#### Scenario: A track aliased local
- **WHEN** the repository declares `"local": "npm:adr-catalog@1"` and the installed package carries an `ontrack` key
- **THEN** discovery fails with an error that names `local` and asks for another alias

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

### Requirement: Visibility of the repository
The repository's visibility SHALL be read from the `visibility` property of an `ontrack` object in the repository's own `package.json`, with the same values and the same rule for any other value. An `ontrack` key in the repository's own `package.json` SHALL NOT make the repository a track of itself.

#### Scenario: A public repository
- **WHEN** the repository's `package.json` holds `"ontrack": { "visibility": "public" }`
- **THEN** the repository's visibility is `public`

#### Scenario: Nothing declared
- **WHEN** the repository's `package.json` has no `ontrack` key
- **THEN** the repository's visibility is undeclared
