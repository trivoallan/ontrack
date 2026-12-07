---
title: Instructions and revisions
description: Tell agents how to apply a convention, and change a convention without losing the rulings.
---

Part of [Write your own track](../write-your-own-track.md).

## Tell agents how to apply a convention

Traits say what a repository ruled. They do not say how to work by it: a
coding agent that reads `documentation: french` still writes French by
translating English sentence by sentence. Add the how under `instructions:`,
in the frontmatter:

```yaml
instructions:
  - Write documentation in the language of localization.language.documentation, else localization.language.default.
  - Restate each idea in that language; do not translate an English sentence word for word.
```

- Name a trait by its key, never by its value. The agent reads the value in
  the traits printed just above the instruction, and the same sentence holds
  for every repository, whatever it ruled.
- Write one instruction per `- ` line. ontrack copies each one as written,
  with no templating.
- Write them in English, like the rest of the instructions block.

The instructions reach `AGENTS.md` once the repository has accepted the ADR.
They belong to the track: change them without raising `revision`, and
`npx ontrack apply` copies them to each repository.

## When you change a convention

Raise its `revision` in the track. Each repository that ruled on the
earlier revision sees it in `plan`, once it has updated the dependency:

```
platform: 1 revised, 0 unchanged
  revised       ADR-0001-commits (revision 1 → 2)
```

Raise it only when the convention itself moves. A fixed typo is not a new
convention.

[Revise a convention](../revise-a-convention.md) follows the change through to a
repository that rules again.
