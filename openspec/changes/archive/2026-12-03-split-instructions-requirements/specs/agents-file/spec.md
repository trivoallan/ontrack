## REMOVED Requirements

### Requirement: Block state
**Reason**: At 589 characters it stated the four states and the cases that skip the block in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the block state does not change.

### Requirement: apply writes the block
**Reason**: At 810 characters it stated how `apply` writes the block, keeps line endings, reports the write, skips the block and stays idempotent in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: `apply` writes the block as before.

## ADDED Requirements

### Requirement: The four block states
The block state SHALL be one of: `current` (the text between and including the markers equals the instructions block), `out of date` (one marker pair, different text), `missing` (the block is needed and `AGENTS.md` does not exist or holds no marker), or `skipped` (the block cannot be determined or placed). Line endings SHALL be ignored when comparing.

#### Scenario: Stale block
- **WHEN** `AGENTS.md` holds one marker pair around instructions that no longer match the ADRs
- **THEN** the state is `out of date`

### Requirement: A skipped block
The state SHALL be `skipped` when `AGENTS.md` holds a `begin` marker without an `end` after it, an `end` without a `begin` before it, or more than one pair, and when `ontrack instructions` would fail (two decided ADRs sharing a trait key).

#### Scenario: Two marker pairs
- **WHEN** `AGENTS.md` holds two `<!-- ontrack:begin -->` lines
- **THEN** the state is `skipped`, with a reason naming the markers

#### Scenario: Trait conflict
- **WHEN** two decided ADRs both carry the trait key `commits`
- **THEN** the state is `skipped`, with the same message `ontrack instructions` prints

### Requirement: apply writes a stale or missing block
After its ADR actions, `apply` SHALL compute the instructions block on the resulting tree and, when the state is `out of date` or `missing`, write it: replacing the marker pair and everything between when one pair exists, changing no other byte; appending an empty line and the block to the end of the file when it has no marker; creating `AGENTS.md` with the block alone when the file does not exist.

#### Scenario: Block replaced, the rest untouched
- **WHEN** `AGENTS.md` holds text, then a stale block, then more text, and `apply` runs
- **THEN** the block equals the output of `ontrack instructions`, and the text before and after is byte-identical

#### Scenario: Block appended
- **WHEN** `AGENTS.md` exists without markers and an ADR is decided
- **THEN** after `apply` the file is its previous content, an empty line, then the block, and `apply` prints `AGENTS.md: instructions block created`

#### Scenario: File created after an import
- **WHEN** the project has no `AGENTS.md` and `apply` imports a `proposed` ADR
- **THEN** `AGENTS.md` exists and lists that ADR under `Not yet decided`

### Requirement: apply keeps line endings
When `apply` writes the block in an existing `AGENTS.md`, it SHALL keep the line endings of that file.

#### Scenario: CRLF kept
- **WHEN** `AGENTS.md` uses CRLF line endings and holds a stale block
- **THEN** after `apply` every line of the file, block included, ends with CRLF

### Requirement: apply reports the write
After writing the block, `apply` SHALL print `AGENTS.md: instructions block updated` or `AGENTS.md: instructions block created` (created when the file had no block before).

#### Scenario: Block updated
- **WHEN** `AGENTS.md` holds one marker pair around a stale block and `apply` runs
- **THEN** `apply` prints `AGENTS.md: instructions block updated`

### Requirement: apply leaves a skipped block
When the state is `skipped`, `apply` SHALL leave `AGENTS.md` untouched, print `AGENTS.md: skipped, <reason>`, and still perform its ADR actions.

#### Scenario: Skipped does not stop the ADR actions
- **WHEN** `AGENTS.md` holds two marker pairs and a track ships a new ADR
- **THEN** `apply` imports the ADR, leaves `AGENTS.md` byte-identical, prints `AGENTS.md: skipped, ` followed by the reason, and exits with `2`

### Requirement: apply run again
Running `apply` again SHALL leave `AGENTS.md` byte-identical.

#### Scenario: Second apply
- **WHEN** `apply` has written the block and runs again on the same tree
- **THEN** `AGENTS.md` is byte-identical before and after the second run
