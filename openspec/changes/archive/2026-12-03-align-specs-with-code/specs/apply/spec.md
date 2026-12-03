## MODIFIED Requirements

### Requirement: Instructions on an unrecognized frontmatter
When the frontmatter of the local copy cannot be recognized, `apply` MUST NOT write that file, and SHALL fail with code `E209` and the message `cannot set instructions: no recognizable frontmatter`. In practice it does not reach that point: `plan` classifies such an ADR as `unreadable`, and `apply` does not synchronize an `unreadable` ADR.

#### Scenario: Unrecognized frontmatter left alone
- **WHEN** the local copy of an ADR has no frontmatter `apply` can recognize, and the track ships instructions lines
- **THEN** after `apply` its bytes are unchanged
