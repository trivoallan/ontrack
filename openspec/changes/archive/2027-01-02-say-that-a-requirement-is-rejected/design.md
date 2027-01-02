## Decisions

- **The track's copy says what is required**, as `plan` reads it. When the tracks cannot be read, the prompt says nothing of requirements, as for shared trait keys.
- **Direct requirements only**, as in `plan`: an ADR between the two gets its own ruling, which meets the rejection.
- **Each copy is named where it is now.** `plan` names an ADR by its track's namespace. Before `apply` moves the copies, the prompt must still give a path the agent can open.
- **The conflict stands before the numbered steps.** The steps are the same text for every ADR, and the agent has to ask before it takes them.
- **Ruling again goes through `ontrack decide`.** `review` refuses a rejected ADR with E303, whose fix is a new decision of the repository.
- **Never adopted from a list.** In a new repository, the sequence prompt has the user adopt recommendations together. An ADR whose requirement is rejected needs its own discussion.

## Limits

The sequence prompt is printed once. It cannot name an ADR the user rejects later in the same review.

## Alternatives

- Refuse to print the prompt: the maintainer may have good reasons to accept the ADR all the same.
- A key in the JSON document: nobody asked for it, and `plan --json` holds `rejectedRequired` once the ruling is written.
