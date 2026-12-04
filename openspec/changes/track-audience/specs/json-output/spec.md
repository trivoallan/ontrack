## MODIFIED Requirements

### Requirement: The plan document keys
`plan --json` SHALL print the keys `tracks`, `unresolved`, `agents`, `pending` and `audience`, the repository's audience (`public`, `private`, or `null` when undeclared). A track SHALL hold `namespace`, `adrs`, `rename`, `migration` and `audience`, the track's audience, likewise; an ADR SHALL hold `name`, `title`, `category`, `status`, `revision`, `check` and `instructions`. `adrs` SHALL hold every ADR of the track, the unchanged ones too, whether or not `--all` is given.

#### Scenario: A revised ADR
- **WHEN** the track ships `A.md` at revision 2 and the repository accepted it at revision 1
- **THEN** its entry has `"category": "revised"`, `"status": "accepted"` and `"revision": { "from": 1, "to": 2 }`

#### Scenario: A rename
- **WHEN** a rename from `docs/adr/old/` is pending for track `engineering`
- **THEN** the track has `"rename": { "from": "docs/adr/old/", "to": "docs/adr/engineering/" }`

#### Scenario: Audiences
- **WHEN** track `platform` declares `"audience": "private"` and the project declares none
- **THEN** the track's entry has `"audience": "private"` and the document has `"audience": null`
