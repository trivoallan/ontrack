## Decisions

- **In the next step, not in a sample file.** `init` writes no convention (ADR-0027): the format goes where the agent reads next, and works with no network.
- **No inline comment in the frontmatter.** ontrack reads `revision:` as a bare number, so the notes follow the frontmatter, one line per key.
- **The cause on standard output, the command on standard error.** The `! ` line describes the ADR, as the invalid YAML lines do. The command is a next step, qualified like the others.
- **A revision of `0` is not one to confirm.** It flags a copy never compared, so `plan` names the track's copy as the one to fix.
