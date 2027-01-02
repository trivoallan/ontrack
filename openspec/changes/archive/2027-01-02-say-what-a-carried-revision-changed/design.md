## Decisions

- **The items stand on standard output, the command on standard error.** The items are facts of the plan. The command is a next step, and every next step already goes to standard error.
- **The command is announced as `optional:`.** An agent reads `next:` as a step it has to take, and a ruling carried over waits for nothing.
- **For a superseded ADR, the command names the decision in force.** `review` refuses a superseded ADR once its copy is up to date.
- **`changes` is empty for a `revised` ADR.** `review` already gives its items, in the prompt that rules it again.

## Alternatives

- Write the items into the repository's copy: the ruling's text belongs to the repository, and `apply` changes only the lines the track owns.
- Exit with `2` on a carried revision: it would ask for an action that nobody has to take.
