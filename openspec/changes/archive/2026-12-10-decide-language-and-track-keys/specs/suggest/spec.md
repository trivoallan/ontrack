## ADDED Requirements

### Requirement: Language of the new ADR
Step 7 SHALL tell the agent to write the new ADR in the language the rules in force give the documentation, or else in the language of the user's request.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 7 names the language of the documentation, and else the language of the request

### Requirement: Keys of a track the user names
Step 5 SHALL tell the agent that, when the user names a track that decides the subject, the traits take the keys that track uses for it.

#### Scenario: A prompt is printed
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** step 5 asks for the keys of a track the user names that decides the subject
