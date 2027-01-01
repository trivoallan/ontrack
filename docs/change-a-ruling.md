---
title: Change a ruling
description: Have a coding agent write the ADR that supersedes a ruling your repository no longer follows, and carry the new decision to AGENTS.md.
---

This guide shows how to change a decision your repository took, such as a
ruling on a track's convention or a decision of your own, once it no longer
fits. The ruling in an `accepted` ADR is frozen: you do not edit it. You write
a new ADR that supersedes it, and the first stays as the record of what was
decided before.

It needs a coding agent that takes a prompt. The examples use Claude Code.

When the track revised the convention, rather than your repository moving
away from it, follow [Revise a convention](revise-a-convention.md#in-each-repository)
instead. That guide also covers a revision of a convention you superseded.

## 1. Ask the agent

Name the ADR and say what changes:

```bash
claude "Supersede ADR-0006: commits may now use the scope deps."
```

The instructions block of `AGENTS.md` tells the agent to run
`npx -p @trivoallan/ontrack ontrack review <adr>`. Without that block, start from the prompt
itself:

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0006)"
```

When the ADR is already superseded, `review` stops and names the ADR that
supersedes it: change that one instead.

## 2. Read the proposal

The agent reads the ADR and your repository's rules on recording decisions,
then proposes the new ADR:

- what changes, with the evidence for it, or a line saying it found none;
- every key of the first ADR's traits, with the value it keeps or takes. A
  key the new ADR leaves out is no longer decided;
- its check: kept, changed or dropped, and why;
- its file name, in `docs/adr/local/`.

## 3. Agree, or not

The agent writes nothing until you answer. You can agree, ask for a
change, or drop it.

Once you agree, the agent writes the new ADR, `accepted`, with the first in
its `supersedes:`. It marks the first ADR only when your rules on recording
decisions say how; otherwise its file stays untouched. Then it runs
`npx -p @trivoallan/ontrack ontrack apply`: `AGENTS.md` now carries the new decision.

## 4. Check, then commit

```bash
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack check
```

`check` runs the new ADR's check, and no longer the first's. Commit the new
ADR and `AGENTS.md` together, with the change that applies the decision
when there is one.

## Related

- [`ontrack review`](commands/review.md), and
  [what the agent does during a review](how-it-works/what-the-agent-does-during-a-review.md).
- [Status and revision](file-formats/status-and-revision.md) says what
  supersession does to an ADR.
- [Record a decision](record-a-decision.md) when the decision is new.
