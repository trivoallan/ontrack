## MODIFIED Requirements

### Requirement: Output contract
The output SHALL follow the contract in the commands reference, `docs/commands/instructions-output.md`, as lines, in this order:
1. the block opening (see "Block opening");
2. one section per ADR in force carrying decided traits or instructions (see "Decided ADR sections");
3. the pending ADRs (see "Not yet decided list");
4. `<!-- ontrack:end -->`.

On success the exit code SHALL be `0`.

#### Scenario: One decided, one pending
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) is `accepted` with the traits block `commits:`, `  scopes: [api, cli, docs]`, `  tool: commitlint`, and `trivoallan/ADR-0002-localization` (title `Localization`) is `proposed`
- **THEN** the output is the example of the commands reference, `docs/commands/instructions-output.md`, byte for byte
- **AND** the exit code is `0`
