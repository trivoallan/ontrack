## Decisions

- **The list comes before the order.** The order by dependency then covers only what is left to rule, and an adopted value settles the conditions that rest on it.
- **The agent builds the list.** ontrack does not read recommendations, which are prose, as ADR-0029 (ontrack prints the prompt, the agent reads the repository) rules.
- **A recommendation that rests on an ADR outside the list is not unconditional.** Adopting it would rule it before the ADR it depends on. So an ADR taken out takes with it those that depend on it.
- **An earlier ruling can also close the list to an ADR.** When a review resumes, a recommendation that the ruling does not support is no longer safe to adopt.
- **A kind of repository the ADR excludes counts as a condition.** Some ADRs state it outside their recommendation.
- **Changing a value takes the ADR out.** A departure needs its reason, which the one-at-a-time ruling already asks for.
- **An ADR that shares a key with another track's stays out.** Two of them accepted at once would fail every command with E203.
- **The list names the checks expected to fail.** A ruling on its own says so before the agreement, and a list must not hide it.

## Alternatives

- A `review --adopt` option: explicit, but the user would have to know that the repository has no practice to read, which the agent can tell.
- Let a track mark a recommendation as safe to adopt: exact, but every track would have to maintain a field that its text already states.
