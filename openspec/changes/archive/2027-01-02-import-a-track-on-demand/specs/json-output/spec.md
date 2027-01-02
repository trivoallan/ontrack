## ADDED Requirements

### Requirement: The available entries
In the documents of `plan` and `apply`, an `available` ADR SHALL have `"category": "available"` and `"status": null`, whether or not `--all` is given. It SHALL NOT make `pending` true.

#### Scenario: An available ADR
- **WHEN** on-demand track `platform` ships `A.md` as `proposed`, the repository has no copy, and nothing else is pending
- **THEN** the entry of `A` in `plan --json` has `"category": "available"` and `"status": null`, and the document has `"pending": false`

