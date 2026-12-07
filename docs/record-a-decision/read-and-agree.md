---
title: Read the proposal and agree
description: Read the decision the agent proposes, agree or not, then check and commit.
---

Part of [Record a decision](../record-a-decision.md).

## 2. Read the proposal

The agent first checks that the decision is new:

- when an `accepted` ADR already decides it, the agent stops and proposes
  `npx ontrack review <its reference>`, to supersede that ADR instead of
  writing a second one;
- when the ADR that decides it is still `proposed`, or among those to
  import, the agent stops: `npx ontrack review` rules it.

Otherwise it starts from what the repository does today, then presents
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
  follows the decision, and `npx ontrack check` runs it from now on.

## 3. Agree, or not

The agent writes nothing until you answer. You can agree, ask for a
change to the title, a trait or the check, or drop it.

Once you agree, the agent writes the ADR in `docs/adr/local/`:

- its status is `accepted` and its `supersedes:` is empty;
- its number follows the highest number ever used in that directory,
  deleted ADRs included, so a number is never reused;
- its format is the one your repository's rules on recording decisions
  prescribe.

Then it runs `npx ontrack apply`, which adds its traits to `AGENTS.md`.

## 4. Check, then commit

```bash
npx ontrack plan
npx ontrack check
```

`plan` exits with `0` once `AGENTS.md` is up to date. `check` runs the new
ADR's check with the others. When the decision is ahead of the repository,
the check fails until the change that applies it lands: commit the ADR with
that change, or right before it.
