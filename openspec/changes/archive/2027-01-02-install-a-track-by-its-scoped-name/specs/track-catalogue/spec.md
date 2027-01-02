## REMOVED Requirements

### Requirement: The alias the page Use it installs under
**Reason**: a track installs under its own name, and the alias is only for a clash.
**Migration**: see "The name the page Use it installs under".

## ADDED Requirements

### Requirement: The name the page Use it installs under
The page "Use it" SHALL install the track under its package name, and say that its namespace is that name without the scope. For another installed track with the same namespace, it SHALL link to how to install one of them under an npm alias.

#### Scenario: Install command
- **WHEN** a reader follows the page "Use it" of `ontrack-security`
- **THEN** the install command is `npm i -D @example/ontrack-security`
- **AND** the page says that its conventions land in `docs/adr/ontrack-security/`

## MODIFIED Requirements

### Requirement: The page Use it
A page "Use it" SHALL say, as steps, how to install the track and
check its signatures, how to take a new release, and how to reject a
convention.

#### Scenario: Install steps
- **WHEN** the site is built
- **THEN** each catalogued track's page "Use it" is served at `<site name>/use-it/`
- **AND** its track page links to it and holds no install steps
