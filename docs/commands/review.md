---
title: ontrack review
description: Prints the prompt that asks a coding agent to rule on the ADRs with you, with its forms and its exit code.
---

Prints a prompt that asks a coding agent to rule on ADRs with you: the agent
proposes, you agree, and only then does it write. It never writes a file and
makes no network call.

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review)"           # import the new ADRs, then every proposed ADR, in sequence
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0006)"  # this one alone
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0001)"  # an accepted one: supersede it
```

| Argument | Prompt |
| --- | --- |
| None, and the track ships ADRs not imported yet | Run `apply` to import them, then `review` again |
| None | Sort the `proposed` ADRs, then rule them one at a time, in the order you agree; skip one or stop at any time. In a new repository, adopt the unconditional recommendations from one list first |
| A `proposed` ADR | Rule that ADR alone |
| None, once no ADR is new or `proposed`, and ADRs the track revised | Rule them again, one at a time |
| A revised ADR, `carried` ones included | Rule that ADR again |
| A revised ADR that a decision supersedes | Re-read that decision against the revision |
| None, once the only ADRs left are such ones | Re-read each of those decisions, one at a time |
| An `accepted` ADR | Write a new ADR that supersedes it |

[What the agent does during a review](../how-it-works/what-the-agent-does-during-a-review.md)
explains each prompt, step by step.

The argument is a reference (`trivoallan/ADR-0006-commits`), a file name
without `.md` (`ADR-0006-commits`) or an `adr:` identifier (`ADR-0006`). It
must name exactly one ADR.

The prompt to rule the revised ADRs again lists apart the `carried` ones,
whose ruling `apply` carries over: the agent rules them again only when you
ask. When a revised ADR could not be carried over because a copy's frontmatter
is not valid YAML, the prompt names that copy and the parser's message, and
asks to fix your copy and run `review` again before ruling. When the track
[asks for a new ruling](../file-formats/status-and-revision.md#when-the-track-asks-for-a-new-ruling),
the prompt has the agent check every value and its reason, even where no trait key
changed.

A revised ADR that one of your decisions supersedes is not ruled again, since
it is no longer in force. The prompt names the decision instead: you keep it,
or change it.

When a `proposed` ADR [requires](../file-formats/on-demand-import.md#required-adrs)
one you rejected, the prompt names the rejected one. Before it proposes a
ruling, the agent asks you to choose:

- accept the ADR all the same;
- rule on the rejected one again, in an ADR of your own that supersedes it;
- reject both.

In a repository that [declares itself public](../file-formats/visibility.md),
the prompts that lead to writing in an ADR remind the agent that anyone can
read it. The prompts to import and to re-read do not hold that reminder.

When `apply` would import ADRs that [on-demand import](../file-formats/on-demand-import.md)
would leave out, every prompt but the one to import has the agent tell you before it runs `apply`.

**Exit code.** `2` when it prints a prompt, because a ruling is pending. `0`
when no ADR is new, `proposed` or revised, `available` ones aside: it then says so on standard error,
followed by the `carried` ADRs if any, and prints nothing. `1` for an unknown or ambiguous name, a `rejected` ADR, or one
already superseded.

Every prompt ends with a line, left out of the examples, that says so, so that
an agent does not read `2` as a failure:

~~~
ontrack exits with `2` after printing this prompt: that means there is a prompt to follow, not an error.
~~~

## JSON output

`ontrack --json review` prints one document, which follows the rules of
[JSON output](json-output.md). Its keys are those of
[`schema/review.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/review.schema.json).
