## ADDED Requirements

### Requirement: New ruling asked by the track in the prompts to rule again
The prompt to rule one revised ADR again, and the prompt for every revised ADR, SHALL say of each `accepted` ADR with revisions that ask for a new ruling which revisions these are, and ask to check every value, and the reason written for it, against what changed before keeping it. When only an invalid `rule_again:` entry kept the revisions from being known, they SHALL name that entry, and ask to tell the user.

#### Scenario: Two revisions ask
- **WHEN** `ADR-0007-tests` is ruled on revision 1, and the track ships `revision: 3` and `rule_again: [2, 3]`
- **THEN** the prompt says that the track asks for a new ruling at revisions 2 and 3, whether or not a trait key moved

#### Scenario: An invalid entry
- **WHEN** the track's copy holds `rule_again: two`
- **THEN** the prompt names `"two"` and says that ontrack could not tell whether the ruling carries over
