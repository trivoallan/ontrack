## ADDED Requirements

### Requirement: The requirements in the plan document
In the documents of `plan` and `apply`, an ADR SHALL hold `requires`, the ADRs its track's copy requires, each by its file name without `.md`, and `unknownRequires`, the unknown entries as written; both empty for a `removed` ADR. It SHALL hold `requiredBy`: for a `new` ADR that only a requirement selects, the file name without `.md` of the ADR that requires it, and `null` otherwise. An entry in `unknownRequires` SHALL NOT change `pending`.

#### Scenario: A requirement and an unknown entry
- **WHEN** `A.md` holds `requires: [B, ADR-0099]`, and the track ships `B.md` and no `ADR-0099`
- **THEN** the entry of `A` has `"requires": ["B"]` and `"unknownRequires": ["ADR-0099"]`

### Requirement: The plan rejectedRequired entries
`plan --json` SHALL print the key `rejectedRequired`: one `{ "ref", "requiredBy" }` per pair `plan` reports as a rejected ADR that a decision requires, in the same order; an empty list when there is none. It SHALL NOT change `pending`.

#### Scenario: Rejected, and required by an accepted ADR
- **WHEN** `platform/A` is `accepted` and requires `B`, and `platform/B` is `rejected`
- **THEN** the document has `"rejectedRequired": [{ "ref": "platform/B", "requiredBy": "platform/A" }]`

### Requirement: The required ADRs in the add document
The `required` of `add --json` SHALL hold the ADRs imported because the named one requires them (see `add`), described as `adr` is, each with `requiredBy`, the reference of the ADR that requires it. It SHALL be empty for `held`.

#### Scenario: One required ADR
- **WHEN** `ADR-0001-a` requires `ADR-0002-b`, the repository holds neither, and `ontrack --json add platform ADR-0001-a` runs
- **THEN** `required` holds one entry, whose `ref` is `platform/ADR-0002-b` and whose `requiredBy` is `platform/ADR-0001-a`

## MODIFIED Requirements

### Requirement: The add document
`add --json` SHALL print the keys `adr`, `result`, `required`, `agents` and `pending`. `adr` SHALL describe the ADR as the other documents describe one under `docs/adr/`, with the status of the repository's copy. `result` SHALL be `imported`, or `held` when the repository already had a copy. `agents` SHALL hold the lines on `AGENTS.md`, and be empty for `held`. Standard error SHALL hold nothing but the visibility and requirement warnings (see `add`).

#### Scenario: An import
- **WHEN** `ontrack --json add platform ADR-0006` imports a `proposed` ADR and updates the block
- **THEN** `adr.ref` is `platform/ADR-0006-commits`, `adr.status` is `proposed`, `result` is `imported`, `agents` is `["AGENTS.md: instructions block updated"]`, and `pending` is `false`

#### Scenario: An ADR already held
- **WHEN** the repository holds that ADR as `rejected`
- **THEN** `result` is `held`, `adr.status` is `rejected`, `agents` is `[]`, and the exit code is `0`
