---
title: Read the candidates and agree
description: Read the decisions the audit proposes, agree to those that hold, check and commit.
---

Part of [Record the decisions you never wrote down](../record-the-decisions-you-never-wrote-down.md).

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
answer. You can take all of them, some of them, or none, and you can ask
for a change first, to a trait, to the check, or to the title.

For each one you agree to, the agent writes an ADR in `docs/adr/local/`:

- its status is `accepted` and its `supersedes:` is empty;
- its context comes from the evidence;
- its number follows the highest number ever used in that directory, deleted
  ADRs included, so a number is never reused.

It writes them in the format your repository's own rules on recording
decisions prescribe. Then it runs `npx ontrack apply`, which adds their
traits to `AGENTS.md`.

## 5. Check, then commit

```bash
npx ontrack check
```

`check` runs the check command of each decided ADR, including those you
just recorded. Read the new section of `AGENTS.md`, then commit the ADRs
and `AGENTS.md` together.

## Run it again

The audit keeps five candidates at most. Run `suggest` again for the next
ones: the ADRs you just recorded now cover the first.
