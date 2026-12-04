## ADDED Requirements

### Requirement: Audience of a track
Discovery SHALL return, for each track, the audience its `ontrack` key declares: `public` or `private`. Any other value, or none, SHALL count as undeclared, and SHALL NOT fail discovery.

#### Scenario: A private track
- **WHEN** the installed package of track `platform` holds `"ontrack": { "adr": "adr", "audience": "private" }`
- **THEN** the track's audience is `private`

#### Scenario: An unknown value
- **WHEN** a track's `ontrack` key holds `"audience": "internal"`
- **THEN** the track's audience is undeclared, and discovery succeeds

### Requirement: Audience of the repository
The repository's audience SHALL be read from the `audience` property of an `ontrack` object in the project's own `package.json`, with the same values and the same rule for any other value. An `ontrack` key in the project's own `package.json` SHALL NOT make the project a track of itself.

#### Scenario: A public repository
- **WHEN** the project's `package.json` holds `"ontrack": { "audience": "public" }`
- **THEN** the repository's audience is `public`

#### Scenario: Nothing declared
- **WHEN** the project's `package.json` has no `ontrack` key
- **THEN** the repository's audience is undeclared

### Requirement: The schema describes the audience
The published schema SHALL accept `audience` in the `ontrack` key with the values `public` and `private`, and SHALL NOT require it.

#### Scenario: Audience in the schema
- **WHEN** `schema/ontrack.schema.json` is read
- **THEN** its `ontrack` property describes `audience` with the values `public` and `private`, and `audience` is not among the required properties
