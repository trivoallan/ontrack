---
title: Record a decision
description: Have a coding agent record a decision you take now as an ADR of your repository, with traits that reach AGENTS.md and a check that verifies it.
---

This guide shows how to record a decision you take now, such as "we use
pnpm from now on" or "every endpoint is versioned under `/v1`". An agent
writes it as an ADR in `docs/adr/local/`, and its traits reach `AGENTS.md`,
so the next agent follows it.

It needs a version of ontrack later than 0.6.0, and a coding agent that
takes a prompt. The examples use Claude Code.

## Pick the command

| To | Run |
| --- | --- |
| Record a decision you take now | `npx ontrack decide` |
| Find the decisions the repository took and never recorded, once, at adoption | `npx ontrack suggest`, see [Record the decisions you never wrote down](record-the-decisions-you-never-wrote-down.md) |
| Change a decision already recorded | `npx ontrack review <its reference>` |

## 1. Ask the agent

Ask for the decision in your own words:

```bash
claude "Record the decision: we use pnpm from now on, not npm."
```

The instructions block of `AGENTS.md` tells the agent to run
`npx ontrack decide` and follow its prompt, so you do not need to name the
command. Until `apply` has written that block, or with an agent that does
not read `AGENTS.md`, start from the prompt itself and give the decision
when the agent asks:

```bash
claude "$(npx ontrack decide)"
```

`decide` prints the prompt and exits with `2`: there is always a prompt to
follow. It writes nothing itself. It gives the agent the ADRs the repository
holds and those its tracks would import, and the agent reads the rest.

## Read on

- [Read the proposal and agree](record-a-decision/read-and-agree.md): steps 2 to 4.

## Related

- [`ontrack decide`](commands/decide.md) gives the full prompt and its contract.
- [How it works](how-it-works/the-decisions-no-track-ships.md) says where these decisions fit in the life of a repository.
