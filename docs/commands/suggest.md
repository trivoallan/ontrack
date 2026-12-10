---
title: ontrack suggest
description: Prints the prompt that asks a coding agent to find the decisions the repository never recorded, and its contract.
---

Prints a prompt that asks a coding agent to find the decisions this
repository made and never recorded, and to record the ones you agree to.
Run it once, when the repository adopts ontrack. From then on, a change
records its own decisions. The guide
[Record the decisions you never wrote down](../record-the-decisions-you-never-wrote-down.md)
takes you through it. It never writes a file and makes no network call.

```bash
claude "$(npx -p @trivoallan/ontrack ontrack suggest)"
```

**Exit code.** Always `2`, because there is always a prompt to follow.

Every prompt ends with a line, left out of the examples, that says so, so that
an agent does not read `2` as a failure:

~~~
ontrack exits with `2` after printing this prompt: that means there is a prompt to follow, not an error.
~~~

## `suggest` prompt contract

ontrack does not read the repository itself: the agent does, and ontrack
gives it what only ontrack holds, namely the ADRs here and those the tracks
would import (see local/ADR-0029). With one ADR here and one to import, the
prompt is:

~~~
Audit this repository for the decisions it holds and has not recorded as architecture decision records, then record the ones the user agrees to. This is done once, when the repository adopts ontrack: a decision taken from now on is recorded by the change that takes it.

The repository holds these ADRs:

- `docs/adr/local/ADR-0001-release.md` (Release), accepted

Its tracks would import these ADRs:

- `docs/adr/platform/ADR-0006-commits.md` (Commits)

A decision one of them covers is already recorded, or awaits a ruling: do not record it again.

1. Read the rules of this repository on recording decisions, in AGENTS.md and in the ADR they come from. Write nothing yet.
2. Look for the decisions this repository made, in this order of weight: review comments a maintainer repeats on pull requests; reversals in the git history, where a dependency, a tool or a pattern was replaced by another; rules written by hand in AGENTS.md or CLAUDE.md that no ADR backs; design notes and change proposals, archived ones included, where a choice was argued; then configuration and dependencies, which show what is, not what was chosen. When the forge cannot be read, or holds no review comment, say so in one line and go on with the other sources.
3. Keep a candidate only when a credible alternative exists, one an agent or a newcomer could take instead. A fact with no alternative is not a decision.
4. Drop a candidate that an `accepted` ADR in force already covers. When the ADR that covers it is `proposed`, or among the ADRs to import, drop it and say that `npx ontrack review` rules it. An ADR that only mentions a fact in passing does not cover it.
5. Merge into one the candidates a single decision explains. Keep at most five candidates, the weightiest first. For each: a title, the decision in one sentence, the alternative it rules out, the traits that state it (keys under a top-level key that no ADR in force uses; when the user names a track that decides the subject, the keys that track uses for it), a check command when one can verify it, and its evidence, each piece cited as a file and line, a commit, or a review comment. A check verifies the decision from now on: when files or history the repository already holds would fail it, say so with the proposal and let the user choose to fix them, narrow the check, or record none; never pin a commit hash in it. When none is left, say so and stop.
6. Present the candidates, with their traits and checks and the file name each new ADR would take, in `docs/adr/local/` and numbered after the highest number ever used in that directory, by a file there or one the git history shows deleted, and after the repository's own ADRs still placed directly in `docs/adr/`, from 0001 when there is none. Then stop and ask the user which ones to record, with a question tool such as `AskUserQuestion` when you have one. Write nothing until the user agrees.
7. For each candidate the user agrees to: write the new ADR in `docs/adr/local/`, in the format the repository's rules prescribe, with `status: accepted`, `supersedes: []`, its title under `title:`, which AGENTS.md and `check` show as written, its traits under `traits:` and its check under `check:` when it has one (without one, `npx ontrack check` lists the ADR as unchecked, which is fine), its context drawn from the evidence. Write it in the language the rules in force give the documentation, or else in the language of the user's request. Then run `npx ontrack apply` to update AGENTS.md: an ADR with neither traits nor `instructions:` does not reach it.
~~~

- The ADRs here are those of `instructions`, in reference order, each with its path, its title when it has one, and its status. The ADRs to import are those `plan` reports as `new`, by the path `apply` would give them. An empty list is one line: "The repository holds no ADR.", "Its tracks would import no ADR.". When both are empty, the line that follows them, on decisions already covered, is left out.
- When the repository holds no ADR, no rule says how it records a decision, and one more paragraph follows the lists. It gives the file name, the frontmatter keys ontrack reads and what the body gives, or points to a track that rules the format. Step 1 then reads "Read AGENTS.md when there is one, and the format above. Write nothing yet.", and step 7 asks for the new ADR "in the format above" instead of "in the format the repository's rules prescribe":

  ~~~
  With no ADR here, no rule says how this repository records a decision: until one does, name the file `ADR-NNNN-<slug>.md`, `<slug>` being the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens; give it the frontmatter keys ontrack reads: `title`, `status`, `supersedes` (a list of ADRs), `traits` (a YAML block), `check` (one shell command on one line) and `instructions` (a list of sentences for coding agents), described at https://trivoallan.github.io/ontrack/file-formats/the-frontmatter-of-an-adr/, and a body that gives the context, the decision and the alternative it rules out, and its consequences. A track can rule the format instead: https://trivoallan.github.io/ontrack/find-a-track/
  ~~~

- When the tracks cannot be read (no `package.json`, a dependency not installed), there is no ADR to import, and no error.
- At most five candidates: run `suggest` again for the next ones.
- When a track declares itself private and the repository's package.json
  declares no `visibility` under its `ontrack` key, one more paragraph comes
  before step 1. It names the private tracks and asks the agent to find out
  who can read the repository, from the forge for instance, and to propose the
  key to you with its evidence, even when there is no candidate. The agent
  writes it only once you agree, then runs `npx -p @trivoallan/ontrack ontrack plan`, which then
  knows whether the track's ADRs become public here. ontrack guesses nothing
  (local/ADR-0031):

  ~~~
  The track `platform` declares itself private, and this repository's package.json declares no visibility: until it does, `npx ontrack plan` cannot tell whether its ADRs become public here. Find out who can read this repository, from the forge for instance, and propose to the user, apart from the candidates and even when none is left, to declare it under the `ontrack` key of its package.json: `"visibility": "public"` or `"visibility": "private"`, with your evidence. Write it only when the user agrees, then run `npx ontrack plan`.
  ~~~

- The prompt names no convention, tool or value of its own: it is fixed text, paths, titles and statuses, and the aliases of the private tracks. The file name and keys it gives a repository with no ADR are the format ontrack documents, until a rule of the repository replaces it.

Any change to this prompt goes through this page first.

## JSON output

`ontrack --json suggest` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `adrs` | The ADRs the repository holds |
| `new` | `{ "path", "title" }` of each ADR its tracks would import |
| `prompt` | The prompt, as the text form prints it |
