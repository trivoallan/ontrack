## ADDED Requirements

### Requirement: Track offered as an option
With no track, `plan` and `apply` SHALL offer a track on standard error with a first line that starts with `optional:`, not `next:`, followed by the install command and the link to other tracks.

#### Scenario: No track
- **WHEN** `ontrack plan` runs in a repository with no track
- **THEN** standard error starts with `optional: a track can rule conventions for this repository`
