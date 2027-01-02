## ADDED Requirements

### Requirement: Required ADRs imported
`apply` SHALL import an ADR that only a requirement selects as any other `new` one, and its `imported` line SHALL end with ` (required by <name>)`, as in `plan`. It SHALL NOT import a required ADR the repository holds, a `rejected` one included.

#### Scenario: A chain that ends on a rejected ADR
- **WHEN** the repository subscribes to the domain of `A.md`, which requires `B`, which requires `C`, and it holds `C.md` as `rejected`
- **THEN** `apply` prints `  imported      A`, then `  imported      B (required by A)`, and `docs/adr/platform/C.md` is byte-identical to what it was
