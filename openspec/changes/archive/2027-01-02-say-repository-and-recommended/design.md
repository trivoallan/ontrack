## Decisions

- **`recommended` says where the value comes from.** The mark is set before the agreement, so it cannot say what the person decided.
- **The prompt states the overlap with `absent`.** A track can recommend a value the repository does not follow. The mark is then `absent`, because there is a practice to read and it differs.
- **The begin and end marks stay.** `apply` finds the block by them, so a new heading needs no migration.
- **The former heading is not recognised anywhere.** `plan` compares the whole block, and reports the old one as out of date.

## Alternatives

- Keep the heading `## Project instructions (ontrack)`: no repository would see its block rewritten, but the line agents read first would keep the word the glossary avoids.
- Accept both marks in the prompt: only an agent reads the mark, and no file or document holds it.
