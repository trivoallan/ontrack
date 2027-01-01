---
title: A ruling and its instructions
description: What a repository decides on a convention, the instructions block that carries it to agents, and the check that verifies it.
---

Part of [Concepts](../concepts.md).

## A ruling

A **ruling** is what a repository decides on a convention. It is written in
the repository's own copy of the ADR: the status becomes `accepted` or
`rejected`, the traits are filled, and the text says why wherever the ruling
departs from the recommendation.

```yaml
status: accepted
traits:
  commits:
    scopes: [api, web]
    tool: commitlint
```

A person rules. A coding agent can prepare the ruling, from what it finds in
the repository, and it writes nothing until the person agrees. Two
repositories may rule differently on the same convention: that is the point,
and both rulings are on record.

## The instructions block

A coding agent does not read ADRs before it works. It reads `AGENTS.md`, a
file at the root of the repository that holds its instructions.

So ontrack copies the traits of every accepted ADR into a marked section of
that file, the **instructions block**. The block also lists the conventions not
yet decided, and opens with the ontrack commands an agent runs.
The block is rewritten from the ADRs each time: the instructions an agent
follows and the rulings on record cannot disagree.

Traits say what was ruled. They do not say how to work by it, so an ADR can
also carry **instructions**: sentences for the agent, copied under its
traits. An instruction names a trait key, such as
`localization.language.documentation`, and the agent reads the value just
above. The track owns them, as it owns a check: they change without a new
ruling, and `plan` shows each change before `apply` writes it.
[ADR-0030](../adr/local/ADR-0030-instructions-name-traits-and-follow-the-track.md)
records why.

## A check

A decision can name the command that verifies it: a linter, a test, a
script. That command is its **check**. `ontrack check` runs the check of
every accepted ADR, and says which decision a failure breaks. ontrack judges
nothing itself.
