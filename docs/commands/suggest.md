---
title: ontrack suggest
description: Prints the prompt that asks a coding agent to find the decisions the repository never recorded.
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

## The `suggest` prompt

ontrack does not read the repository itself: the agent does, and ontrack
gives it what only ontrack holds, namely the ADRs here and those the tracks
would import (see local/ADR-0029). The prompt lists both, then asks the agent
to:

1. read the repository's rules on recording decisions, writing nothing yet;
2. look for decisions in review comments, reversals in the git history, rules
   in `AGENTS.md` that no ADR backs, design notes, then configuration;
3. keep a candidate only when a credible alternative exists;
4. drop what an ADR in force already covers, and send what a `proposed` or
   new ADR covers to `review`;
5. keep at most five candidates, each with a title, the alternative it rules
   out, its traits and a check that reads them from `ONTRACK_TRAITS`;
6. present them with the file name each would take, and ask which to record;
7. write the ones you agree to in `docs/adr/local/`, then run `apply`.

When the repository holds no ADR, the prompt gives the file format ontrack
reads, until a rule of the repository replaces it. When a private track meets
a repository that declares no visibility, it asks the agent to find out and
propose the key (local/ADR-0031). When `apply` would import ADRs that
[on-demand import](../file-formats/on-demand-import.md) would leave out, it has the
agent tell you before it runs `apply`. The prompt names no convention, tool or
value of its own. Its full text, with one ADR here and one to import, is
[a test fixture](https://github.com/trivoallan/ontrack/blob/main/test/fixtures/suggest/prompt.txt), and it may change in a minor
version.

## JSON output

`ontrack --json suggest` prints one document, which follows the rules of
[JSON output](json-output.md). Its keys are those of
[`schema/suggest.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/suggest.schema.json).
