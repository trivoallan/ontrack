## Decisions

- **The text follows the seven steps instead of growing step 5.** It applies to a rejection only, and both step lists point to it. The steps keep their numbers.
- **The prompt holds the sentences of `decide`, not a call to it.** The rejected ADR is still `proposed` when the ruling is presented, so the `decide` prompt would tell the agent to stop. It would also ask for a second agreement, after the first.
- **The shared sentences get their own module.** `suggest` imports `review`, so `review` cannot import them from `suggest` without a cycle.
- **An ADR still `proposed` that would decide what stands in is left to its own ruling.** `decide` does the same.

## Alternatives

- Copying the text of a rejected ADR into `AGENTS.md`: ontrack copies traits and instructions, never prose, and a rejected ADR has no traits.
- A frontmatter key on the rejected ADR that names what stands in: a second way to record a decision, with no check.
