## Decisions

- **One more sentence in the same line.** The block already tells an agent when to run `review`, `decide` and `check`. `suggest` follows the same form, next to `decide`.
- **The sentence names the request, not the command's purpose.** An agent matches what it is asked with "which decisions were never recorded".

## Alternatives

- A skill shipped by ontrack: the map #419 (skills ontrack ships) ended without one, since the line works where it names the command.
- Having the `decide` prompt point to `suggest`: an agent asked this question never ran `decide`.
