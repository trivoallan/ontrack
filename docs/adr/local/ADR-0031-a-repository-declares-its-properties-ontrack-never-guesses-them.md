---
adr: ADR-0031
slug: a-repository-declares-its-properties-ontrack-never-guesses-them
title: A repository declares its properties, ontrack never guesses them
status: accepted
date: 2026-12-04
authors: [Tristan Rivoallan]
supersedes: []
instructions:
  - When an ontrack command needs a property of the repository it runs in, read it from the `ontrack` key of that repository's package.json. Never infer it from `"private"`, a licence, a git remote, a forge API or any other signal.
  - Treat an absent or unknown value as undeclared, and have the command say which key to declare rather than guess.
---

# A repository declares its properties, ontrack never guesses them

## Status

Accepted

## Context

trivoallan/ontrack#291: a private track's ADRs become public in the
repositories that import them. Change `track-visibility` has `plan` report a
private track imported into a public repository, so ontrack needs, for the
first time, a property of the repository itself: who can read it.

Several signals look like an answer and are not one. `"private": true` in
`package.json` only stops `npm publish`, and many public applications set
it. A licence says who may reuse the code, not who can read it. A git
remote, or a forge's API, needs the network, and `plan` is read-only and
offline (spec `plan`, "Read-only and offline"). A wrong guess either warns
every public application or stays silent in the one case that matters.

ontrack already reads declarations rather than inferring: a track's
namespace is the alias the repository installs it under, not its package
name (`src/tracks.ts`). [ADR-0029](ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md)
already keeps ontrack from inspecting a repository when it hands judgement
to an agent: the agent reads the repository, and the user rules. This
decision carries the same line to the facts ontrack's own commands rely on,
where no agent and no user rule in between.

## Decision

When ontrack needs a property of the repository, such as its visibility, it
reads what the repository declares in the `ontrack` key of its own
`package.json`. It never infers the property from `"private"`, a licence, a
git remote, a forge API or any other signal. An absent or unknown value
counts as undeclared, and the command says what to declare instead of
guessing.

## Consequences

### Positive

- The commands stay offline and deterministic: the same files give the same
  output.
- A repository controls what ontrack believes about it, in one place it
  already versions.

### Negative

- A declaration goes stale when the repository changes, for instance when it
  is made public. ontrack cannot see it; the documentation says to update the
  key with the change.
- Each repository has one more key to write before a check about it can
  take effect.

### Neutral

- An agent may still propose a declaration, for instance when `suggest`
  reads the forge and finds the repository public. The user accepts it, and
  ontrack reads the key from then on: the inference stays with the agent,
  under [ADR-0029](ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md).

- A later property follows the same rule: a key in `ontrack`, and
  undeclared on any value ontrack does not know.
