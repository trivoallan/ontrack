---
title: Record the decisions you never wrote down
description: Have a coding agent find the decisions your repository took without a track, and record the ones you agree to as ADRs that reach AGENTS.md.
---

This guide shows how to record the decisions a repository already follows
but never wrote down, such as a test runner chosen over another, or a rule
a maintainer repeats in every review. A coding agent can break them
without knowing.

You do this once, when the repository adopts ontrack. From then on, a
decision is recorded by the change that takes it, with
[`ontrack decide`](record-a-decision.md).

It needs a version of ontrack later than 0.6.0, and a coding agent that
takes a prompt. The examples use Claude Code.

## 1. Rule the track's conventions first

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review)"
```

Rule what your tracks ship before you look for your own decisions. You do
not have to rule every one: the audit does not propose again a convention
still open.

## 2. Run the audit

```bash
claude "$(npx -p @trivoallan/ontrack ontrack suggest)"
```

## 3. Read the candidates

The agent proposes at most five candidates, the weightiest first. For
example:

```
Tests run on Node's built-in runner
  → docs/adr/local/ADR-0030-tests-run-on-nodes-built-in-runner.md
  Decision: tests run with `node --test`, with Node's own coverage
    thresholds, and no test framework as a dependency.
  Rules out: Vitest or Jest, with c8 or istanbul for coverage.
  Traits:
    testing:
      runner: node-test
  Check: npm pkg get scripts.test | grep -q 'node --test'
  Evidence: package.json:40, the design of migrate-to-typescript (lines 18-20)
```

For each one, ask yourself three questions before you agree:

- **Was it chosen?** The evidence shows a choice, such as a reversal, a
  review that corrects it, or a design that argues it. Configuration alone
  shows what is, not what was decided. A file left over from a template is
  not a decision.
- **Could someone take the alternative?** If no agent or newcomer would ever
  do otherwise, the ADR protects nothing.
- **Do the traits say it?** Only the traits reach `AGENTS.md`. They sit
  under a top-level key that no ADR in force uses, so that two ADRs never
  decide the same key.

The agent has already dropped what an ADR covers. When it finds nothing
worth recording, it says so and stops: that is a valid outcome.

## 4. Agree, or not

The agent asks which candidates to record and writes nothing until you
answer. You can take all, some or none, and first ask for a change to a
trait, the check or the title.

For each one you agree to, the agent writes an ADR in `docs/adr/local/`,
`accepted`, in the format your repository's rules prescribe. Then it runs
`npx -p @trivoallan/ontrack ontrack apply`, which adds their traits to `AGENTS.md`.

## 5. Check, then commit

```bash
npx -p @trivoallan/ontrack ontrack check
```

`check` runs the check command of each decided ADR, including those you
just recorded. Read the new section of `AGENTS.md`, then commit the ADRs
and `AGENTS.md` together.

## Run it again

The audit keeps five candidates at most. Run `suggest` again for the next
ones: the ADRs you just recorded now cover the first.

## Related

- [`ontrack suggest`](commands/suggest.md) gives the full prompt and
  its contract.
- [How it works](how-it-works/the-decisions-no-track-ships.md) says where
  these decisions fit in the life of a repository.
- To change one of these decisions later, supersede it with
  `npx -p @trivoallan/ontrack ontrack review <its reference>`.
