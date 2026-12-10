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

To change a decision already recorded, run
`npx -p @trivoallan/ontrack ontrack review <its reference>` instead. To find the decisions the
repository never recorded, see
[Record the decisions you never wrote down](record-the-decisions-you-never-wrote-down.md).

## 1. Ask the agent

Ask for the decision in your own words:

```bash
claude "Record the decision: we use pnpm from now on, not npm."
```

The instructions block of `AGENTS.md` tells the agent to run
`npx -p @trivoallan/ontrack ontrack decide` and follow its prompt, so you do not need to name the
command. Until `apply` has written that block, or with an agent that does
not read `AGENTS.md`, start from the prompt itself and give the decision
when the agent asks:

```bash
claude "$(npx -p @trivoallan/ontrack ontrack decide)"
```

## 2. Read the proposal

The agent first checks that no ADR decides it already. If one does, it
stops and proposes `npx -p @trivoallan/ontrack ontrack review`, to supersede that ADR or to rule
it. Otherwise it starts from what the repository does today, then presents
the ADR it would write. For example:

```
We use pnpm
  → docs/adr/local/ADR-0031-we-use-pnpm.md
  Decision: dependencies are installed and scripts run with pnpm.
  Rules out: npm or Yarn.
  Traits:
    package_manager:
      tool: pnpm
  Check: test -f pnpm-lock.yaml && test ! -f package-lock.json
  Evidence: package-lock.json is present today; the switch is new.
```

Before you agree, check three things:

- **Is there an alternative?** If nobody would ever do otherwise, the ADR
  protects nothing. The agent says so and stops.
- **Do the traits say it?** Only the traits reach `AGENTS.md`. They sit
  under a top-level key that no ADR in force uses. A decision with no
  traits is recorded, but no agent reads it.
- **Does the check verify it?** It exits with `0` when the repository
  follows the decision, and `npx -p @trivoallan/ontrack ontrack check` runs it from now on.

## 3. Agree, or not

The agent writes nothing until you answer. You can agree, ask for a
change to the title, a trait or the check, or drop it.

Once you agree, the agent writes the ADR in `docs/adr/local/`, `accepted`,
in the format your repository's rules prescribe. Then it runs
`npx -p @trivoallan/ontrack ontrack apply`, which adds its traits to `AGENTS.md`.

## 4. Check, then commit

```bash
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack check
```

`plan` exits with `0` once `AGENTS.md` is up to date. `check` runs the new
ADR's check with the others. When the decision is ahead of the repository,
the check fails until the change that applies it lands: commit the ADR with
that change, or right before it.

## Related

- [`ontrack decide`](commands/decide.md) gives the full prompt and its contract.
- [How it works](how-it-works/the-decisions-no-track-ships.md) says where these decisions fit in the life of a repository.
