## ADDED Requirements

### Requirement: The plan shared entries
`plan --json` SHALL print the key `shared`: one `{ "key", "refs" }` per trait key `plan` reports as shared, sorted by key, `refs` sorted. It SHALL NOT change `pending`.

#### Scenario: Two tracks declare forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` both declare `forge.vendor`
- **THEN** the document has `"shared": [{ "key": "forge.vendor", "refs": ["engineering/ADR-0011-forge", "platform/ADR-0004-forge"] }]`
