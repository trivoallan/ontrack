## Decisions

- **One sentence shared by both prompts.** `decide` and `suggest` propose checks the same way, so one constant holds it, as `TRAIT_KEYS` does.
- **The user chooses, the prompt names the choices.** Fixing the files, narrowing the check and recording none each fit some decision; only the user knows which.
- **No commit hash in a check.** It ties the ADR to one history and passes only until the next commit, so the prompt rules it out by name.
