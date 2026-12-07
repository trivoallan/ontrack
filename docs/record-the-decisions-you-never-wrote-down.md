---
title: Record the decisions you never wrote down
description: Have a coding agent find the decisions your repository took without a track, and record the ones you agree to as ADRs that reach AGENTS.md.
---

This guide shows how to record the decisions a repository already follows
but never wrote down, such as a test runner chosen over another, or a rule
a maintainer repeats in every review. No track ships them, so `review`
never asks about them, and a coding agent can break them without knowing.

You do this once, when the repository adopts ontrack. From then on, a
decision is recorded by the change that takes it, with
[`ontrack decide`](record-a-decision.md).

It needs a version of ontrack later than 0.6.0, and a coding agent that
takes a prompt. The examples use Claude Code.

## 1. Rule the track's conventions first

```bash
claude "$(npx ontrack review)"
```

Rule what your tracks ship before you look for your own decisions. A
decision that a track's ADR covers belongs to the track: the audit drops it,
or sends it back to `review` while that ADR is still `proposed`. The fewer
open conventions there are, the less it has to set aside.

You do not have to rule every convention first. The audit lists those still
open and does not propose them again.

## 2. Run the audit

```bash
claude "$(npx ontrack suggest)"
```

`suggest` prints the prompt and exits with `2`: there is always a prompt to
follow. It writes nothing itself. It gives the agent what only ontrack
knows, namely the ADRs the repository holds and those its tracks would
import. The agent then reads the repository, the weightiest evidence first:

1. review comments a maintainer repeats on pull requests;
2. reversals in the git history, where a dependency, a tool or a pattern was replaced by another;
3. rules written by hand in `AGENTS.md` or `CLAUDE.md` that no ADR backs;
4. design notes and change proposals, archived ones included;
5. configuration and dependencies.

## Read on

- [Read the candidates and agree](record-the-decisions-you-never-wrote-down/read-and-agree.md): steps 3 to 5, and when to run the audit again.

## Related

- [`ontrack suggest`](commands/suggest.md) gives the full prompt and
  its contract.
- [How it works](how-it-works/the-decisions-no-track-ships.md) says where
  these decisions fit in the life of a repository.
- To change one of these decisions later, supersede it with
  `npx ontrack review <its reference>`.
- To record a decision you take later, see [Record a decision](record-a-decision.md).
