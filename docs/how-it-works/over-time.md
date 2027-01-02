---
title: Over time
description: The cycle that keeps rulings current, several tracks in one repository, and what ontrack guarantees.
---

Part of [How it works](../how-it-works.md).

## The cycle

Governance is a cycle, not a one-off import. It turns again every time a
track revises a convention, and whenever a decision stops fitting the
repository.

```mermaid
flowchart TD
  plan["plan<br/>what changed upstream"]
  apply["apply<br/>import the conventions"]
  review["review<br/>you rule, with an agent"]
  work["Coding agent<br/>works under the instructions"]
  check["check<br/>verify the work"]
  plan --> apply --> review
  plan -.->|"or straight to review: the agent runs apply"| review
  review -->|"AGENTS.md updated"| work
  work --> check
  check -.->|"the track revises a convention"| plan
  check -.->|"a decision stops fitting: supersede it"| review
```

A person runs `plan`, then `review`. `apply` is the step that writes: the
agent runs it from the prompt, to import the conventions and again after each
ruling. Run it yourself where there is no agent, in CI for instance. To import
one convention at a time, use [`add`](../commands/add.md).

`check` closes the loop. A decision can name the command that verifies it,
such as `npx commitlint --from origin/main`, and `ontrack check` runs them
all. ontrack judges nothing itself. A track can ship a check with its ADR.
It only runs once the repository holds that ADR as `accepted`.

## Several tracks

A repository can import more than one track: one from the platform team,
another from security. A track's package name, without the scope, is its
**namespace**; an npm alias sets another one. Its ADRs live in
`docs/adr/<namespace>/`, so tracks sit side by side without colliding. The ADRs a repository writes for itself live the
same way, in `docs/adr/local/`: `local` is their namespace, and no track
can have it.

```mermaid
flowchart TD
  platform["Track: platform governance<br/>one copy of each convention"]
  security["Track: security governance<br/>one copy of each convention"]
  subgraph repos["Your repositories"]
    a["Repository A<br/>its own rulings"]
    b["Repository B<br/>its own rulings"]
    c["Repository C<br/>its own rulings"]
  end
  platform -->|"npm dependency"| a & b & c
  security -->|"npm dependency"| b & c
```

Because a track is a dependency, each repository installs, pins and updates
it with the tools it already uses.

## What ontrack guarantees

- **Two writers.** Only `apply` and `add` write your ADRs and `AGENTS.md`.
  `add` imports one ADR, with those it requires, and nothing else. `init` writes only the skeleton of
  a new track. Neither `apply` nor `add` commits. Both run every check before
  the first write, so an error never leaves a half-applied repository.
- **One exit-code scheme.** `0` nothing to do, `2` something pending or a failed check, `1`
  error, for every command. A CI job needs no output parsing.
- **Stable output.** The format of each command is a documented contract.
- **Plain files.** Decisions are Markdown under `docs/adr/`, reviewed in pull
  requests like any other change. If you stop using ontrack, they remain and
  read the same.
