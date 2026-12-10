## ADDED Requirements

### Requirement: Canonical command form
Every command ontrack prints, in its prompts, next steps, errors and instructions block, SHALL say `npx -p @trivoallan/ontrack ontrack`, whether or not the project installs ontrack. In the repository of `@trivoallan/ontrack` itself, it SHALL say `npx ontrack`.

#### Scenario: A project that installs ontrack
- **WHEN** `ontrack decide` runs in a project with `node_modules/.bin/ontrack`
- **THEN** every command in its prompt says `npx -p @trivoallan/ontrack ontrack`

#### Scenario: The ontrack repository
- **WHEN** a command runs in the repository whose package.json is named `@trivoallan/ontrack`
- **THEN** the commands it prints say `npx ontrack`
