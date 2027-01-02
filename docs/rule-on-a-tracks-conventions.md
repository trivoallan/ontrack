---
title: Rule on a track's conventions
description: Have a coding agent rule with you on the conventions a track brings into your repository, then track what the repository does not follow yet.
---

This guide shows how to rule on the conventions of a track you installed,
as many as you choose, in one review. It starts once the track is a
dependency of your repository: [Find a track](find-a-track.md) gets you
there. The [tutorial](tutorial.mdx) does the same with one convention, step
by step.

It needs a coding agent that takes a prompt. The examples use Claude Code.

## 1. Import the conventions

```bash
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack apply
```

`plan` lists the conventions the track would add, and changes no file.
`apply` copies them under `docs/adr/<namespace>/`, each `proposed`, and lists
them in `AGENTS.md` under "Not yet decided". You can skip this step: when
conventions are left to import, the review has the agent run `apply` first.

## 2. Start the review

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review)"
```

The agent first reads every `proposed` ADR and the repository, and writes
nothing. It sorts the conventions into two groups: those the repository
already answers, each value with a file that shows it, then those that need
a discussion. It asks you to agree to that order.

In a new repository, which has no practice to read yet, it first lists the
conventions whose recommendation has no condition. You adopt them in one go,
and take out those you want to discuss. It then puts each remaining convention
after those its recommendation depends on, and says why each foundation comes
first.

## 3. Rule, one convention at a time

For each convention, the agent proposes a status and a value for each
trait, marked `observed`, `absent` or `recommended`, with its evidence. When the
repository does not follow the ruling yet, it also says whether the ADR's
check is expected to fail. You can:

- agree, and the agent writes the ruling and runs `npx -p @trivoallan/ontrack ontrack apply`;
- change a value. Give your reason: the ADR records it;
- reject the convention. The agent proposes it only on evidence that the
  convention does not apply, and the ADR says what stands in for it. The agent
  also proposes to record what stands in as a local decision, so that it
  reaches `AGENTS.md`: agree to it, or decline it and keep the rejection;
- skip it, and it stays `proposed`;
- stop. The agent sums up what you ruled and what is still open.

The reasons you give are as public as the repository. In a public one, anyone
can read why you rejected a security convention. Reasons written in a private
repository become public if you open it later: read its ADRs again before you
do.

When the repository [declares itself public](file-formats/visibility.md), the
agent shows you any sentence that names a person, an internal system, an open
legal question or an unfixed security gap, before it writes it. You keep it,
reword it or drop it.

You do not have to rule every convention. The repository works with some
open: `plan` and `check` pass, and `npx -p @trivoallan/ontrack ontrack review` picks them up again
later.

## 4. Track what the repository does not follow yet

Once the review ends, the agent lists the rulings your code, configuration
or tooling does not match, and proposes one issue for each, in the tracker
your repository ruled on. For example:

```
[engineering/ADR-0019] vulnerabilities.fail_on: require the grype check

The `grype` job fails on a fixable critical, but the ruleset requires only
test, node-22 and commitlint, so a red `grype` does not stop a merge.

Done when `grype` is a required status check in the default-branch ruleset.
```

When the ruling's check fails until the issue is done, the issue names that
check too.

It creates only the issues you agree to, each with the label `ontrack`, so
the next review proposes nothing for a ruling already tracked. With no
tracker ruled, you get the list in its reply.

In a new repository, it proposes the issues of the foundations first. It then
says how many rulings are left: ask for their issues now, or keep the list it
gives in its reply.

## 5. Check, then commit

```bash
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack check
```

`plan` exits with `0` once `AGENTS.md` is up to date. `check` runs the
check of each convention you accepted. Commit the ADRs and `AGENTS.md`
together.

A check can fail while the repository does not follow its ruling yet. An agent
that meets the failure during unrelated work cites the open issue from step 4,
and leaves the fix to it: the instructions in `AGENTS.md` say so. `check` still
exits with `2` until the issue is done.

## Related

- [`ontrack review`](commands/review.md) gives its forms, and
  [what the agent does during a review](how-it-works/what-the-agent-does-during-a-review.md) each step.
- [Change a ruling](change-a-ruling.md) when a ruling stops fitting.
- [Revise a convention](revise-a-convention.md#in-each-repository) when
  the track revises one you ruled on.
