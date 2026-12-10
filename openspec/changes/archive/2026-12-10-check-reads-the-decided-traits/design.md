## Decisions

- **One sentence in `CHECK_SCOPE`.** Both prompts propose checks through that constant, so the sentence reaches both.
- **Name the variable, not its shape.** "one JSON object" is enough to write `JSON.parse(process.env.ONTRACK_TRAITS)`; the format page carries the rest.
