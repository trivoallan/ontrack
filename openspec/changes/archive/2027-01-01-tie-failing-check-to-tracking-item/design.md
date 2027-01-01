## Decisions

- **The agent relates the two, not ontrack.** `check` reads no tracker, so a covered failure stays a `fail` and the exit code stays `2`. Only the text given to the agent changes.
- **The item names the check's command.** `check` prints the ADR's reference and the command for each failure. The item's title already holds the reference, so both lead to the item.
- **Both conditions are required.** The change did not cause the failure, and an open item covers it. Otherwise the agent fixes the failure, as today. A closed item covers nothing.
- **The line names the label `ontrack`.** An agent that never saw the review needs it to find the item.
- **The same sentence in every prompt that proposes a ruling**, ruling again and superseding included: each can put a ruling ahead of the repository.

## Alternatives

- A new status in `check` for a covered failure: ontrack would have to read a tracker, or trust a mark in the ADR that nothing keeps current.
- Listing the expected failures in `AGENTS.md`: the list would be stale as soon as an item is done.
