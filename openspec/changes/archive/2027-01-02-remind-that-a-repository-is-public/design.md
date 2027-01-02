## Decisions

- **One text, added by the commands.** Both commands append the same paragraph after the prompt and before the line on the exit code. The functions that format the prompts stay unaware of the visibility.
- **Left out of two `review` prompts.** The import prompt runs `apply` and then `review` again. The re-read prompt only sets a revision, and sends a changed decision to `review`, whose prompt holds the reminder.
- **Only a declared `public` counts.** An absent or unknown value adds nothing: ontrack guesses no visibility.

## Alternatives

- Search the ADRs for sensitive text in `plan` or `check`: out of scope of the issue, and ontrack does not interpret what an ADR says.
- Put the reminder in the numbered steps: each prompt has its own steps, so the text would stand in several places.
