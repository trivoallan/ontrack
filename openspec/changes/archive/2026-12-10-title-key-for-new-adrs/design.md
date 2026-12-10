## Decisions

- **Ask for `title:`, not for a heading without a number.** `title:` is read before any heading, so the agent can keep the body the repository's rules prescribe, numbered heading included, and AGENTS.md still shows the title alone.
- **Say where it is shown**, so the agent writes it for that reader.
- **Leave the supersession prompt of `review` alone.** It writes a new ADR too, but in the format of the superseded one's rules; it can follow in its own change.
