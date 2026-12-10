---
title: instructions output contract
description: The format of what ontrack instructions prints, a contract.
---

Coding agents read `AGENTS.md`, not ADRs. A trivoallan/ontrack-engineering ADR ships
a convention with empty **trait** keys. Your repository rules in its own copy:
it fills the keys and switches `status:` to `accepted`.

```yaml
---
adr: ADR-0006
title: Commits
status: accepted
instructions:
  - Use a scope from commits.scopes in every commit message.
traits:
  commits:
    scopes: [api, cli, docs]
    tool: commitlint
---
```

`instructions` prints the decided traits as the instructions block of `AGENTS.md`. You do not paste it: `ontrack apply` writes it (see [File formats](../file-formats/the-instructions-block-in-agentsmd.md)), and `instructions` only previews it:

~~~
<!-- ontrack:begin -->
## Project instructions (ontrack)

When asked to review, rule on or supersede an ADR, run `npx -p @trivoallan/ontrack ontrack review [adr]` and follow its output. When asked to record a new decision, run `npx -p @trivoallan/ontrack ontrack decide` and follow its output. Before pushing, run `npx -p @trivoallan/ontrack ontrack check` and fix what it reports. Where the project installs ontrack, the prompts it prints say `npx ontrack`, which runs the same command.

### Commits (trivoallan/ADR-0006-commits)

```yaml
commits:
  scopes: [api, cli, docs]
  tool: commitlint
```

- Use a scope from commits.scopes in every commit message.

### Not yet decided

- Localization (trivoallan/ADR-0002-localization)

<!-- ontrack:end -->
~~~

- The ADRs read are the repository's: `docs/adr/*.md`, named `local/<file name without .md>`, and `docs/adr/<namespace>/*.md`, named `<namespace>/<file name without .md>`. Tracks in `node_modules` are not read, because a shipped ADR holds a convention, not a ruling.
- An ADR carries decided traits when it is `accepted`, is not superseded, and has an indented `traits:` block. The block is copied verbatim, dedented, and its values are never interpreted. `traits: {}` declares nothing, and any other inline value is an error.
- An `accepted` ADR supersedes the ADRs named in its `supersedes:` key (`[A, B]` or `- A` lines). A plain name matches an ADR's `adr:` value, or its file name, in the same directory. `<namespace>/<name>` and `local/<name>` reach another directory.
- An ADR with decided traits is followed by its `instructions:` items, one `- ` line each, in order, then an empty line. They are copied as written, never templated: an instruction that depends on a trait names its key, and the agent reads the value just above. An `accepted` ADR not superseded that has instructions and no traits gets its heading, an empty line, then its instructions, with no YAML block: a rule can be prose and a `check:`, with no value to decide. An inline value on the `instructions:` line, other than `[]`, is an error.
- The line under the heading names [`review`](review.md) and [`decide`](decide.md), so an agent asked to review an ADR, or to record a decision, runs the command instead of improvising.
- `proposed` ADRs are listed under "Not yet decided". Every other status is ignored.
- Two decided ADRs sharing a top-level trait key are an error that names both. Superseding one of them settles it.
- Sections are sorted by reference. With nothing decided and nothing pending, the block holds only its heading.
- `instructions` never writes a file and makes no network call. It exits with `0`, or with `1` on an error; it never returns `2`.

Any change to this format goes through this page first.
