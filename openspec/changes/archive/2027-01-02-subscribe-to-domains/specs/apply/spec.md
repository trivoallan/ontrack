## ADDED Requirements

### Requirement: ADRs of a subscribed domain
`apply` SHALL import the `new` ADRs of a subscribed domain as any other. Removing a domain from the subscription SHALL remove no ADR from the repository, with or without `--prune`.

#### Scenario: Subscribed, then unsubscribed
- **WHEN** the repository subscribes to domain `quality`, `apply` imports `A.md`, the domain is removed from the list, and `apply --prune` runs
- **THEN** `docs/adr/platform/A.md` is byte-identical to what it was

### Requirement: Subscribed domain left to correct
`apply` SHALL import the other ADRs when the repository subscribes to a domain no ADR declares. It SHALL then print the line `plan` gives it under `remaining:`, and exit with `2`.

#### Scenario: One domain known, one misspelled
- **WHEN** the repository subscribes to `quality` and `securty`, and the track ships `A.md` with `domain: quality`
- **THEN** `apply` imports `A.md`, names `securty` under `remaining:`, and exits with `2`
