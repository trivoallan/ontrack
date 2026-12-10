## ADDED Requirements

### Requirement: A check reads the decided traits
Step 5 SHALL say that a check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 names `ONTRACK_TRAITS` as what a check reads
