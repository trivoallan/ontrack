## Decisions

- **One pure module.** `readAdr`, `compareAdr` and `editAdr` take text and return data or text. Callers stop knowing about fences, quotes, comments and line endings.
- **`readTitle` stays apart.** An ADR whose frontmatter is unreadable still has a title, which `plan` prints, while `readAdr` returns null for it.
- **Two readings remain.** Keys are found line by line, so an unquoted `check:` value keeps working. Only the block under `traits:` is YAML.
- **Problems are data.** `readAdr` never throws. A `proposed` ADR may hold inline traits, and a superseded one broken traits: the caller decides what stops it.
- **A block of comments alone is not an error.** It holds no key, and is copied as before.
- **Carrying a ruling over still parses the whole frontmatter.** The `plan` spec reports an unquoted `check:` there, and this change leaves it.

## Alternatives

- An editable YAML document: every caller would need to know YAML, and writing it back could reformat files the repository owns.
- Sharing only the key function: it fixes the conflicts, and leaves the duplicate readers that caused them.
