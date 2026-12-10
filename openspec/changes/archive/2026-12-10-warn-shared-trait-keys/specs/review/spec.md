## ADDED Requirements

### Requirement: Shared keys in the sequence prompt
In the sequence prompt, the line of an ADR that declares a key `plan` reports as shared SHALL be followed by `; ` and `` `<key>` is also declared by `<reference>` `` for each such key, the references being the other ADRs. When any line does, the list SHALL be followed by a blank line and a paragraph asking to keep those ADRs next to each other and to rule them so that only one of them decides each key.

#### Scenario: Two ADRs share forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` are `proposed` and both declare `forge.vendor`
- **THEN** the line of the first ends with `` ; `forge.vendor` is also declared by `platform/ADR-0004-forge` ``, and the paragraph follows the list

#### Scenario: No shared key
- **WHEN** no key is shared
- **THEN** the prompt is the one of `docs/commands/review-sequence.md`

### Requirement: Shared keys in the prompt for one ADR
The prompt for one `proposed` ADR that declares a shared key SHALL hold, after its second paragraph, a paragraph naming each shared key and the other ADRs, and asking for a ruling in which only one of them decides each key.

#### Scenario: One ADR shares forge.vendor
- **WHEN** `ontrack review engineering/ADR-0011-forge` runs and `platform/ADR-0004-forge` also declares `forge.vendor`
- **THEN** the prompt holds `` It shares trait keys with ADRs of another track: `forge.vendor` is also declared by `platform/ADR-0004-forge`. `` before its steps
