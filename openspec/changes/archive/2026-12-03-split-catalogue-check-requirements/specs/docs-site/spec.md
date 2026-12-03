## REMOVED Requirements

### Requirement: Renamed pages redirect
**Reason**: At 538 characters it stated the rule for renamed pages and the three sets of pages renamed so far in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the redirects do not change.

### Requirement: The header shows the documented version
**Reason**: At 556 characters it stated where the version mark is shown, what it reads on each channel and its accessible name in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the header does not change.

## ADDED Requirements

### Requirement: A renamed page redirects
When a page of `docs/` is renamed, the site SHALL serve a redirect from its former URL to the new one, so that a link published before the rename still arrives.

#### Scenario: A link to the former guide
- **WHEN** a reader opens `/ontrack/write-your-own-source/`
- **THEN** the reader arrives at `/ontrack/write-your-own-track/`

### Requirement: Former source pages redirect
The pages `find-a-source` and `write-your-own-source` SHALL redirect to `find-a-track` and `write-your-own-track`.

#### Scenario: A link to the former search guide
- **WHEN** a reader opens `/ontrack/find-a-source/`
- **THEN** the reader arrives at `/ontrack/find-a-track/`

### Requirement: Former question pages redirect
The pages `revise-a-question` and `ontrack-engineering/questions` SHALL redirect to `revise-a-convention` and `ontrack-engineering/conventions`.

#### Scenario: A link to the former guide on revising
- **WHEN** a reader opens `/ontrack/revise-a-question/`
- **THEN** the reader arrives at `/ontrack/revise-a-convention/`

#### Scenario: A link to the former list of the track
- **WHEN** a reader opens `/ontrack/ontrack-engineering/questions/`
- **THEN** the reader arrives at `/ontrack/ontrack-engineering/conventions/`

### Requirement: Former ADR namespace redirects
Each page once served under `adr/trivoallan/` SHALL redirect to the page of the same name under `adr/engineering/`.

#### Scenario: A link to an ADR under its former namespace
- **WHEN** a reader opens `/ontrack/adr/trivoallan/adr-0006-commits/`
- **THEN** the reader arrives at `/ontrack/adr/engineering/adr-0006-commits/`

### Requirement: The header shows a version mark
The header of every page SHALL show, next to the site title, which version
of ontrack the page documents. The mark SHALL be present at every width the
header is shown at.

#### Scenario: Narrow screen
- **WHEN** a page is shown at a width of 375 pixels
- **THEN** the mark is visible in the header and the header does not scroll sideways

#### Scenario: Home page
- **WHEN** `docs/index.mdx` is built
- **THEN** its header shows the mark like any other page

### Requirement: The version mark on the next channel
When the site is built with `SITE_CHANNEL=next`, the mark SHALL read `next`
and link to the documentation of the latest release, at the root of the
site.

#### Scenario: Next channel
- **WHEN** the site is built with `SITE_CHANNEL=next` from a checkout whose `package.json` says `0.6.0`
- **THEN** the header of every page shows `next` and no version number
- **AND** the mark links to `https://trivoallan.github.io/ontrack/`

### Requirement: The version mark on the release channel
When the site is built without `SITE_CHANNEL=next`, the mark SHALL read `v`
followed by the `version` of the repository's `package.json` at build time,
and link to the release notes of that version on GitHub.

#### Scenario: Release channel
- **WHEN** the site is built from a checkout whose `package.json` says `0.6.0`, without `SITE_CHANNEL`
- **THEN** the header of every page shows `v0.6.0`
- **AND** the mark links to `https://github.com/trivoallan/ontrack/releases/tag/v0.6.0`

### Requirement: The version mark's accessible name
The mark's link SHALL have an accessible name that says where it leads.

#### Scenario: Release notes named
- **WHEN** the site is built from a checkout whose `package.json` says `0.6.0`, without `SITE_CHANNEL`
- **THEN** the accessible name of the mark's link is `v0.6.0, release notes`
