## Decisions

- **In each prompt, not in AGENTS.md.** The agent meets the exit code when it runs the command, and an agent given only the prompt never reads AGENTS.md. The import prompt of `review` already says it for the `review` it chains to.
- **At the end, added by the command handlers.** The prompt bodies, and the examples of their contracts, stay as they are; one line, documented once per command, covers every prompt.
