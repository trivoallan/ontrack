---
title: Visibility
description: How a track and a repository declare their visibility, and what ontrack does with it.
---

Part of [File formats](../file-formats.md).

ontrack copies each ADR of a track whole, Context and Alternatives included,
into every repository that imports it. A private track's ADRs are therefore
only as private as the most public repository that imports them.

A track declares who can read it with `visibility`. A repository declares
who can read it the same way, in an `ontrack` key of its own `package.json`;
this key does not make the repository a track:

```json
{
  "name": "my-service",
  "ontrack": { "visibility": "public" }
}
```

ontrack never guesses a repository's visibility: `"private": true` only stops
`npm publish`, and a licence says nothing about who can read. Update the key
when the repository changes visibility.

When a track declares `private`, `plan` adds a line to its output and `apply`
warns on stderr. [`add`](../commands/add.md) gives the same warning when it
imports an ADR of that track:

| Repository | `plan` | `apply` |
| --- | --- | --- |
| `public` | `visibility: private track, public repository`, exit code `2` | `warning: <alias>: private track, public repository` |
| Undeclared | Asks the repository to declare its visibility; the exit code is unchanged | The same request, as a warning |
| `private` | Nothing | Nothing |

## What a public repository writes about itself

A repository's own ADRs are as public as the repository. When it declares
`public`, [`review`](../commands/review.md) and
[`decide`](../commands/decide.md) add a reminder to the prompts that lead to
writing in an ADR. Before it writes, the agent shows you any sentence that
names:

- a person;
- an internal system;
- an open legal question;
- an unfixed security gap.

You choose to keep it, reword it or drop it. A reworded reason stays true: it
may say less, not something else.

The prompts do not change when the repository declares `private` or nothing.
ontrack reads no ADR for such sentences.

## What a track can do

`plan` does not look for sensitive text in the ADRs. A track meant for an
organisation's eyes stays safer when its ADRs state what a repository must
do, never what the organisation lacks: no names of people, internal systems
or unsettled positions.
A track can lint itself for that in its own CI.

ontrack publishes a JSON Schema for the key of a track,
[`schema/ontrack.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/ontrack.schema.json),
derived from the model it validates with. It applies to a whole
`package.json` and constrains its `ontrack` property only. In VS Code, add it
in `.vscode/settings.json`:

```json
{
  "json.schemas": [
    {
      "fileMatch": ["package.json"],
      "url": "https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/ontrack.schema.json"
    }
  ]
}
```

The schema cannot state one rule: `adr` must resolve inside the package.

A repository that is not a track has no `adr`. Use
[`schema/repository.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/repository.schema.json)
there instead.
