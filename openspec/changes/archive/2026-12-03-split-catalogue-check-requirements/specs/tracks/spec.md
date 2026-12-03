## REMOVED Requirements

### Requirement: Published schema for the ontrack key
**Reason**: At 710 characters it stated where the schema is published, the shape it agrees on with discovery, its wording and how it stays derived in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the published schema does not change.

## ADDED Requirements

### Requirement: Published schema file
The project SHALL publish a JSON Schema that describes the `ontrack` key of a track's `package.json`, at the path `schema/ontrack.schema.json` of the repository and of the installed package. The schema SHALL apply to a `package.json` document: it constrains the document's `ontrack` property and nothing else.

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
