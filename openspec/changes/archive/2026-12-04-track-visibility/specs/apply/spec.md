## ADDED Requirements

### Requirement: Visibility warning
For each track whose visibility is `private`, in a repository whose visibility is `public` or undeclared, `apply` SHALL write to stderr, before any other next step, `warning: <alias>:` followed by the text of `plan`'s visibility line after `visibility: `. It SHALL write it in a dry run too. Standard output, the files written and the exit code SHALL NOT depend on it.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, the project's `package.json` declares `"visibility": "public"`, and `apply` imports 2 new ADRs of `platform`
- **THEN** stderr starts with `warning: platform: private track, public repository`
- **AND** both ADRs are written, and the exit code is what it is without the warning

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the project's `package.json` declares no visibility
- **THEN** stderr starts with `warning: platform: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the project's `package.json` declares `"visibility": "private"`
- **THEN** stderr holds no `warning:` line
