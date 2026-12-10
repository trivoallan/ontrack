---
title: ontrack decide
description: Prints the prompt that asks a coding agent to record a new decision with you, and its contract.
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

## `decide` prompt contract

As for `suggest`, ontrack gives the agent only the ADRs here and those the
tracks would import (see local/ADR-0029). The agent reads the repository,
and its history to number the new file. With one ADR here and one to
import, the prompt is:

~~~
Record, with the user, the decision their request states as a new architecture decision record of this repository. To change a decision already recorded, run `npx ontrack review <adr>` instead.

The repository holds these ADRs:

- `docs/adr/local/ADR-0001-release.md` (Release), accepted

Its tracks would import these ADRs:

- `docs/adr/platform/ADR-0006-commits.md` (Commits)

A decision one of them covers is already recorded, or awaits a ruling: do not record it again.

1. Read the rules of this repository on recording decisions, in AGENTS.md and in the ADR they come from. Write nothing yet.
2. Establish the decision from the user's request; ask the user what is decided when the request does not say. Name the alternative it rules out. When no credible alternative exists, say that a fact with no alternative is not a decision, and stop.
3. When an `accepted` ADR in force already decides it, stop: name that ADR, and propose `npx ontrack review <its reference>` to supersede it. When the ADR that decides it is `proposed`, or among the ADRs to import, stop and say that `npx ontrack review` rules it.
4. Start from what this repository does today on the subject: its files, configuration, CI and history. Cite the evidence as a file and line, a commit, or a review comment. Where it does nothing, say so.
5. Propose the traits that state the decision (keys under a top-level key that no ADR in force uses; when the user names a track that decides the subject, the keys that track uses for it), or say that it has none: an ADR with neither traits nor `instructions:` does not reach AGENTS.md. Propose a check command when one can verify it. A check verifies the decision from now on: when files or history the repository already holds would fail it, say so with the proposal and let the user choose to fix them, narrow the check, or record none; never pin a commit hash in it.
6. Present the proposal: a title, the decision in one sentence, the alternative it rules out, the traits, the check, the evidence, and the file name the new ADR would take, in `docs/adr/local/` and numbered after the highest number ever used in that directory, by a file there or one the git history shows deleted, and after the repository's own ADRs still placed directly in `docs/adr/`, from 0001 when there is none. Then stop and ask for the user's agreement, with a question tool such as `AskUserQuestion` when you have one. Write nothing until the user agrees.
7. Once the user agrees: write the new ADR in `docs/adr/local/`, in the format the repository's rules prescribe, with `status: accepted`, `supersedes: []`, its title under `title:`, which AGENTS.md and `check` show as written, its traits under `traits:` and its check under `check:` when it has one (without one, `npx ontrack check` lists the ADR as unchecked, which is fine), its context drawn from the evidence. Write it in the language the rules in force give the documentation, or else in the language of the user's request. Then run `npx ontrack apply` to update AGENTS.md: an ADR with neither traits nor `instructions:` does not reach it.
~~~

- The lists, the line that follows them, and the paragraph on the format when the repository holds no ADR, are those of the [`suggest` prompt](suggest.md#suggest-prompt-contract), with the same text.
- Step 1 and what follows "Once the user agrees:" in step 7 are the text of steps 1 and 7 of the `suggest` prompt, with or without ADRs here. The numbering in step 6 is the text of the supersession prompt of `review` and of the `suggest` prompt.
- The prompt names no convention, tool or value of its own: it is fixed text, paths, titles and statuses.

Any change to this prompt goes through this page first.

See [Record a decision](../record-a-decision.md) for the steps from your side.

## JSON output

`ontrack --json decide` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `adrs` | The ADRs the repository holds |
| `new` | `{ "path", "title" }` of each ADR its tracks would import |
| `prompt` | The prompt, as the text form prints it |
