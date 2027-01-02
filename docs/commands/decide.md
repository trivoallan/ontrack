---
title: ontrack decide
description: Prints the prompt that asks a coding agent to record a new decision with you.
---

Prints a prompt that asks a coding agent to record, with you, a new decision
of this repository: the one your request states, such as "we use pnpm from
now on". The agent checks that no ADR already decides it, proposes traits
and a check, shows you the file it would write, and writes it only once you
agree. The guide [Record a decision](../record-a-decision.md) takes you through
it. It never writes a file and makes no network call.

```bash
claude "$(npx -p @trivoallan/ontrack ontrack decide)"
```

You do not have to run it yourself: the instructions block of `AGENTS.md`
tells an agent you ask to record a decision to run it.

| To | Run |
| --- | --- |
| Record a decision you take now | `decide` |
| Find the decisions the repository took and never recorded, once, at adoption | [`suggest`](suggest.md) |
| Change a decision already recorded | [`review <adr>`](review.md) |

`decide` takes no argument: the decision is in your request to the agent.

**Exit code.** Always `2`, because there is always a prompt to follow, as
for `suggest`.

Every prompt ends with a line, left out of the examples, that says so, so that
an agent does not read `2` as a failure:

~~~
ontrack exits with `2` after printing this prompt: that means there is a prompt to follow, not an error.
~~~

## The `decide` prompt

As for `suggest`, ontrack gives the agent only the ADRs here and those the
tracks would import (see local/ADR-0029). The prompt lists both, then asks the
agent to:

1. read the repository's rules on recording decisions, writing nothing yet;
2. establish the decision from your request, and the alternative it rules out;
3. stop when an ADR already decides it, and send you to `review`;
4. start from what the repository does today, with its evidence;
5. propose the traits that state the decision, and a check that reads them from `ONTRACK_TRAITS`;
6. present the proposal with the file name the new ADR would take, and wait
   for your agreement;
7. write the ADR in `docs/adr/local/`, then run `apply`.

In a repository that [declares itself public](../file-formats/visibility.md),
the prompt also reminds the agent that anyone can read the ADR.

When `apply` would import ADRs that [on-demand import](../file-formats/on-demand-import.md)
would leave out, the prompt has the agent tell you before it runs `apply`.

Its lists, and the format it gives a repository with no ADR, are those of the
[`suggest` prompt](suggest.md#the-suggest-prompt). Its full text, with one
ADR here and one to import, is [a test fixture](https://github.com/trivoallan/ontrack/blob/main/test/fixtures/decide/prompt.txt), and
it may change in a minor version.

See [Record a decision](../record-a-decision.md) for the steps from your side.

## JSON output

`ontrack --json decide` prints one document, which follows the rules of
[JSON output](json-output.md). Its keys are those of
[`schema/decide.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/decide.schema.json).
