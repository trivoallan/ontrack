## ADDED Requirements

### Requirement: Same trait keys
The system SHALL say that a ruled copy holds the trait keys of the track's copy when the `traits:` value of both frontmatters, read as YAML, has the same keys in every mapping the track's copy declares, at any depth: no key added, removed or renamed. Values MUST NOT count: below a key the track's copy leaves without a mapping, whatever the ruled copy holds is that key's value.

#### Scenario: Only the values differ
- **WHEN** the ruled copy holds `review.by: maintainer` and `review.approvals: 0`, and the track's copy holds `review.by` and `review.approvals` empty
- **THEN** the copies hold the same trait keys

#### Scenario: A value written as a mapping
- **WHEN** the track's copy holds `review.approvals` empty and the ruled copy holds a mapping under `review.approvals`
- **THEN** the copies hold the same trait keys

#### Scenario: A key added upstream
- **WHEN** the ruled copy holds `review.by` and `review.approvals`, and the track's copy adds `review.bots`
- **THEN** the trait keys differ

#### Scenario: A key renamed upstream
- **WHEN** the ruled copy holds `review.approvals` and the track's copy holds `review.count` in its place
- **THEN** the trait keys differ

### Requirement: Trait keys that cannot be compared
The system SHALL say the trait keys differ when the track's copy declares no trait key, when either frontmatter is unreadable or is not a YAML mapping, and when the ruled copy has no `traits:` while the track's has some.

#### Scenario: No trait key upstream
- **WHEN** neither copy has a `traits:` key
- **THEN** the trait keys differ

#### Scenario: A rejected copy without its block
- **WHEN** the ruled copy has no `traits:` key and the track's copy holds `review.by`
- **THEN** the trait keys differ
