---
title: Tell agents how to apply a convention
description: Add instructions to a convention, so that coding agents know how to work by the ruling.
---

Part of [Write your own track](../write-your-own-track.md).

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
`npx -p @trivoallan/ontrack ontrack apply` copies them to each repository.

To change the convention itself, follow
[Revise a convention](../revise-a-convention.md).
