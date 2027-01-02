# init Specification

## Purpose

Turns a directory into the skeleton of a track, so that a track author starts from what ontrack requires and nothing else.

## Requirements

### Requirement: The init command
`ontrack init --track` SHALL turn the directory it runs in into the skeleton of a track: a `package.json`, an `adr/` directory and a `README.md`, `package.json` written last. `--track` SHALL be required and true: without it, or with `--no-track`, the command fails with `E001` and writes nothing.

#### Scenario: Without --track
- **WHEN** `ontrack init` runs
- **THEN** standard error starts with `ontrack[E001]: `, nothing is written, and the exit code is `1`

### Requirement: The package name
The package name SHALL be the `name` of an existing `package.json`, else `--name`, else the name of the directory. It MUST be a valid npm package name, reserved names such as `node_modules` excluded, or the command fails with `E402`; an invalid `name` in `package.json` fails before `--name` is compared with it. When `package.json` holds a `name` and `--name` differs, the command SHALL fail with `E404`.

#### Scenario: The directory's name
- **WHEN** `ontrack init --track` runs in an empty directory `platform-governance`
- **THEN** `package.json` holds `"name": "platform-governance"`

#### Scenario: A name with a space
- **WHEN** it runs in an empty directory `My Track` without `--name`
- **THEN** it fails with `E402`, and nothing is written

### Requirement: The namespace
The `ontrack` key SHALL propose as namespace the package name without its scope, unless it already declares a non-empty `namespace`, which is kept. A namespace that is `local`, or not a valid unscoped npm package name, SHALL fail with `E403`, whose message names `ontrack.namespace` when the key declared it.

#### Scenario: A scoped name
- **WHEN** it runs with `--name @acme/ontrack-product`
- **THEN** the `ontrack` key is `{ "adr": "adr", "namespace": "ontrack-product" }`

### Requirement: A new package.json
Without a `package.json`, the command SHALL write one holding `name`, `"version": "0.1.0"`, `"keywords": ["ontrack-tracks"]`, `"files": ["adr/"]` and `"ontrack": { "adr": "adr", "namespace": <namespace> }`.

#### Scenario: An empty directory
- **WHEN** it runs in an empty directory
- **THEN** standard output is `package.json: created`, `adr/: created`, `README.md: created`, one per line, and the exit code is `0`

### Requirement: An existing package.json
An existing `package.json` SHALL keep every field. It SHALL gain `ontrack-tracks` in `keywords`, `adr/` in `files` only when `files` is a list that does not publish `adr`, and `adr` and `namespace` in its `ontrack` key, whose other keys are kept.

#### Scenario: A repository's own properties
- **WHEN** `package.json` holds `"ontrack": { "visibility": "private" }` and `"files": ["dist/"]`
- **THEN** it ends with `"ontrack": { "visibility": "private", "adr": "adr", "namespace": … }` and `"files": ["dist/", "adr/"]`, and the line is `package.json: updated`

#### Scenario: No files list
- **WHEN** `package.json` has no `files`
- **THEN** it still has none

### Requirement: A package.json that does not fit
A `package.json` whose `ontrack` key already has `adr` SHALL fail with `E401`. One that is not an object, or whose `keywords` or `files` is not a list, `ontrack` not an object or `name` not text, SHALL fail with `E405`. One that cannot be read or parsed SHALL fail with `E104` or `E102`.

#### Scenario: Already a track
- **WHEN** its `ontrack` key holds `"adr": "docs/adr"`
- **THEN** the command fails with `E401`, and nothing is written

### Requirement: adr and README
The command SHALL create `adr/` when absent, and write nothing in it. It SHALL write a `README.md` only when there is none, holding the npm install command, for once the track is published, a "Try it before publishing" section with the `file:` install from a repository next to it, which needs no commit and no publish, and an empty table of domains. Both commands SHALL install the track under its package name. When its declared namespace is not that name without the scope, they SHALL use that namespace as an alias. An existing `adr/` or `README.md` SHALL be reported `unchanged`. A file named `adr` SHALL fail with `E406`.

#### Scenario: An existing README
- **WHEN** `README.md` exists
- **THEN** its content is unchanged and the line is `README.md: unchanged`

#### Scenario: A new README
- **WHEN** `ontrack init --track` runs in `platform-governance` with no README
- **THEN** the README holds `npm i -D platform-governance` under "Use it", and `npm i -D platform-governance@file:../platform-governance` under "Try it before publishing"

#### Scenario: A scoped track
- **WHEN** `ontrack init --track --name @acme/rules` runs in `rules` with no README
- **THEN** the README holds `npm i -D @acme/rules` and `npm i -D @acme/rules@file:../rules`

#### Scenario: A declared namespace
- **WHEN** `package.json` names the package `@acme/rules` and declares the namespace `platform`
- **THEN** the README holds `npm i -D platform@npm:@acme/rules`

### Requirement: Dry run and next step
With `--dry-run`, the command SHALL write nothing and print `to create` and `to update` in place of `created` and `updated`. On success, the text form SHALL write the next step on standard error: write a first convention, install the track from a repository next to it, and run `plan`. The exit code SHALL be `0`. A failure found before writing SHALL write nothing. `package.json`, written last and through a temporary file, SHALL never be left truncated, so that a run that fails while writing can be run again.

#### Scenario: Dry run
- **WHEN** `ontrack init --track --dry-run` runs in an empty directory
- **THEN** the directory stays empty, and standard output is `package.json: to create`, `adr/: to create`, `README.md: to create`

### Requirement: From file: to published
After the commands of the next step, the text form SHALL say that a `file:` install needs no commit and no publish, then, last, to publish the track before other repositories install it from npm, with the link to Publish it.

#### Scenario: From file: to published
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error says a `file:` install needs no commit and no publish
- **AND** its last line says to publish the track before other repositories install it from npm

### Requirement: Format of a first convention
The next step SHALL start with a complete first convention, to save as is in `adr/ADR-0001-commits.md`, between code fences and without indentation. Its frontmatter SHALL hold `adr`, `title`, `status: proposed`, `revision: 1`, a `check` command, `supersedes` and a `traits` block with an empty value, and its body a Decision section that recommends a value for that key.

The guide "Write your own track" SHALL show the same convention.

#### Scenario: Right after init --track
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error shows `status: proposed`, `revision: 1` and a `check:` line in a frontmatter

#### Scenario: Saved as is
- **WHEN** the convention is saved as is in the track, and `ontrack plan` runs in a repository that installs it
- **THEN** `plan` lists it as `new`, with no warning

#### Scenario: Its check
- **WHEN** a repository accepts the convention and runs `ontrack check`
- **THEN** the check passes once `commits.tool` has a value, and fails while it is empty

### Requirement: What the next step explains
After the convention, the next step SHALL say that:

- `status` is always `proposed`, and `revision` is required;
- `traits` holds what each repository chooses, its top key is named after the subject, and a convention with nothing to choose needs none;
- a recommended value is written in the Decision section, and its key stays empty in the frontmatter;
- `check` is an optional frontmatter key, a command that runs in a shell at the root of each repository that accepted the ADR, and reads the ruling from `ONTRACK_TRAITS`, whose content it shows for the example.

#### Scenario: The parts of the convention
- **WHEN** `ontrack init --track` succeeds
- **THEN** standard error shows `{"commits":{"tool":"commitlint"}}` as what the check reads in `ONTRACK_TRAITS`
- **AND** it says that `plan` warns when two tracks declare the same trait key
