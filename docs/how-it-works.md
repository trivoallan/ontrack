---
title: How it works
description: The pieces ontrack is made of, what happens to a convention from the track to a repository, and the cycle that keeps rulings current.
---

These pages explain the model behind ontrack: what you run, what each
repository holds, and what happens over time. For what an ADR, a track or a
ruling is, start with the [concepts](concepts.md). For what it is for, see
[Why ontrack](why-ontrack.md). For each command and its options, see the
[commands reference](commands.md).

## The pieces

ontrack has no server and no database. It works on three kinds of files.
[Concepts](concepts.md) defines each of them; this is how they fit together.

- A **track**: an npm package of conventions. Each one is written as an
  architecture decision record (ADR) that states the convention and
  recommends its values. Repositories install the track as a dependency.
- The repository's **own copy of each ADR it imports**, under `docs/adr/`. The
  repository rules there: a status, and the traits it fills.
- The **instructions block** of the repository's `AGENTS.md`, where coding agents
  read it. ontrack writes there the decided traits and their instructions, the
  conventions not yet decided, and the commands to run.

```mermaid
flowchart TD
  track["Track<br/>conventions, as ADRs"]
  adr["docs/adr/<br/>the repository's rulings"]
  agents["AGENTS.md<br/>instructions block"]
  agent["Coding agent"]
  work["The work<br/>consistent with the decisions"]
  track -->|"plan, apply"| adr
  adr -->|"apply"| agents
  agents -->|"read by"| agent
  agent ==>|"produces"| work
  adr -.->|"check"| work
```

The instructions block is regenerated from the ADRs each time, so the instructions an agent
reads and the decisions on record cannot disagree. ontrack copies trait
values and never interprets them. Everything outside the block's markers
belongs to the repository.

## Read on

- [Proposed, not imposed](how-it-works/proposed-not-imposed.md): why a convention waits for each repository to rule, and what that costs.
- [The life of one convention](how-it-works/the-life-of-one-convention.md): from the track that ships it to the instruction an agent reads.
- [The decisions no track ships](how-it-works/the-decisions-no-track-ships.md): the decisions a repository takes on its own, beside those of its tracks.
- [Over time](how-it-works/over-time.md): the cycle that keeps rulings current, several tracks, and what ontrack guarantees.

## Next

- [Try it on one repository](tutorial.mdx), in four commands.
- Look up a command in the [commands reference](commands.md).
