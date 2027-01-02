## ADDED Requirements

### Requirement: The domains in the plan document
In the documents of `plan` and `apply`, the `domain` of an ADR SHALL be the one the track's copy declares, whatever the ADR's category, and `null` when it declares none or for a `removed` ADR. The `domains` of a track SHALL be those its ADRs declare, sorted, and its `unknownDomains` those the repository subscribes to that none declares. An entry in `unknownDomains` SHALL make `pending` true.

#### Scenario: A misspelled domain
- **WHEN** the repository subscribes to `qualty`, and the ADRs of track `platform` declare `quality` and `security`
- **THEN** the track has `"domains": ["quality", "security"]` and `"unknownDomains": ["qualty"]`, and the document has `"pending": true`

#### Scenario: An available ADR with a domain
- **WHEN** `A.md` is `available` and its track's copy holds `domain: quality`
- **THEN** its entry has `"category": "available"` and `"domain": "quality"`
