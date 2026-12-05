## ADDED Requirements

### Requirement: Visibility of a track
Discovery SHALL return, for each track, the visibility its `ontrack` key declares: `public` or `private`. Any other value, or none, SHALL count as undeclared, and SHALL NOT fail discovery.

#### Scenario: A private track
- **WHEN** the installed package of track `platform` holds `"ontrack": { "adr": "adr", "visibility": "private" }`
- **THEN** the track's visibility is `private`

#### Scenario: An unknown value
- **WHEN** a track's `ontrack` key holds `"visibility": "internal"`
- **THEN** the track's visibility is undeclared, and discovery succeeds

### Requirement: Visibility of the repository
The repository's visibility SHALL be read from the `visibility` property of an `ontrack` object in the project's own `package.json`, with the same values and the same rule for any other value. An `ontrack` key in the project's own `package.json` SHALL NOT make the project a track of itself.

#### Scenario: A public repository
- **WHEN** the project's `package.json` holds `"ontrack": { "visibility": "public" }`
- **THEN** the repository's visibility is `public`

#### Scenario: Nothing declared
- **WHEN** the project's `package.json` has no `ontrack` key
- **THEN** the repository's visibility is undeclared

### Requirement: The schema describes the visibility
The published schema SHALL accept `visibility` in the `ontrack` key with the values `public` and `private`, and SHALL NOT require it.

#### Scenario: Visibility in the schema
- **WHEN** `schema/ontrack.schema.json` is read
- **THEN** its `ontrack` property describes `visibility` with the values `public` and `private`, and `visibility` is not among the required properties
