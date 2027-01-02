## Decisions

- **The reasons go in the Decision section.** They explain the decision, and a track's schema may refuse a heading it does not know. The engineering track asks for the same place.
- **The ADR still prevails.** An ADR that says where its reasons go is followed, as the prompt already says.
- **The line of `check` goes to standard error.** Standard output keeps its format, as with `plan` and `apply`.

## Alternatives

- Another exit code for a failed check: a script could tell it apart by the code alone, but the codes are a contract, and every CI job that tests for `2` would break.
- A `## Ruling` heading: easy to find, but the engineering track sets its sections.
