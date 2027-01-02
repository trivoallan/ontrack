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
The reminder SHALL say that anyone can read what the agent writes in an ADR. It covers the text that the agent or the user adds, in every ADR the prompt leads to writing in. Before writing, the agent SHALL show the user any sentence that names:
- a person;
- an internal system;
- an open legal question;
- an unfixed security gap.

It SHALL ask whether to keep, reword or drop each one, and write a reworded sentence only once the user agrees to it.

#### Scenario: A reason names an internal system
- **WHEN** the reason the agent is about to write names an internal system
- **THEN** the reminder has it show the sentence to the user, who keeps, rewords or drops it, before anything is written

### Requirement: Reasons stay true
The reminder SHALL say that a reworded reason stays true: it may say less, not something else. It SHALL say never to drop a reason silently: the ADR then says that a reason was given and is not published.

#### Scenario: The user drops a reason
- **WHEN** the user drops the reason for a departure from the recommendation
- **THEN** the reminder has the ADR say that a reason was given and is not published, not that no reason was given

### Requirement: No reminder without a public declaration
When the repository declares `private`, no visibility or an unknown value, every prompt of `ontrack review` SHALL be the prompt without the reminder, byte for byte. ontrack MUST NOT guess the visibility (`local/ADR-0031`).

#### Scenario: Private, undeclared or unknown
- **WHEN** the repository declares `private`, nothing, or `internal`
- **THEN** the prompt is the same in the three cases, and holds no reminder
