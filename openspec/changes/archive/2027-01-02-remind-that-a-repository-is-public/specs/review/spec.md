## ADDED Requirements

### Requirement: Reminder in a public repository
When the repository's package.json declares `"visibility": "public"` under its `ontrack` key, the prompts that lead to writing in an ADR SHALL hold a reminder, after the tracking-items text. Those are the prompts for one `proposed` ADR, for several, for one revised ADR, for several, and for a supersession.

#### Scenario: Public repository
- **WHEN** the repository declares `public` and `ontrack review` prints one of these prompts
- **THEN** the prompt holds the reminder once, before the line on the exit code

#### Scenario: Prompts that write no reason
- **WHEN** the repository declares `public` and `ontrack review` prints the import prompt or the re-read prompt
- **THEN** the prompt holds no reminder

### Requirement: What the reminder asks
The reminder SHALL say that anyone can read what the agent writes in an ADR. Before it writes, the agent SHALL show the user any sentence that names a person, an internal system, an open legal question or an unfixed security gap, and ask whether to keep, reword or drop it. The reminder SHALL say never to drop a reason silently, and that a reworded reason stays true: it may say less, not something else.

#### Scenario: A reason names an internal system
- **WHEN** the reason the agent is about to write names an internal system
- **THEN** the reminder has it show the sentence to the user, who keeps, rewords or drops it, before anything is written

### Requirement: No reminder without a public declaration
When the repository declares `private`, no visibility or an unknown value, every prompt of `ontrack review` SHALL be the prompt without the reminder, byte for byte. ontrack MUST NOT guess the visibility (`local/ADR-0031`).

#### Scenario: Private, undeclared or unknown
- **WHEN** the repository declares `private`, nothing, or `internal`
- **THEN** the prompt is the same in the three cases, and holds no reminder
