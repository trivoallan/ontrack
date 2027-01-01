---
title: Glossary
description: The terms ontrack uses, each with what it means.
---

The terms of ontrack, in its documentation, its messages and its code.

| english | avoid english | definition |
| --- | --- | --- |
| alias |  | The name a dependency is installed under, the key in the repository's `dependencies` or `devDependencies`. It can differ from the package's own name, and the repository chooses it. |
| carried over |  | Said of a ruling `apply` keeps when the track revises its convention without adding, removing or renaming a trait key of an `accepted` copy: only the copy's `revision:`, `check:` and `instructions:` move. `plan` shows the ADR as `carried`. |
| check |  | The command an ADR names in its `check:` key to verify the decision it records. A track owns the check of its conventions, and the repository owns those of its local decisions. `ontrack check` runs them and judges nothing itself. |
| convention |  | An ADR a track ships: a recommendation, with trait keys left empty for the repository to fill. It is `proposed` until the repository rules on it. Called a question before ontrack 0.6. |
| decision |  | What an ADR in force records: one that is `accepted` and that no other accepted ADR supersedes, whether a track proposed it or the repository wrote it. A `rejected` ruling is not a decision. |
| instruction |  | A sentence a track writes for coding agents in an ADR's `instructions:` list, on how to apply the ruling. ontrack copies it under the ADR's traits in the instructions block, never templated. The track owns it, like `check:`. |
| instructions block | rules block, rules blocks | The lines of the root `AGENTS.md` between `<!-- ontrack:begin -->` and `<!-- ontrack:end -->`, which hold the decided traits and their instructions. ontrack writes them and nothing outside them. Its heading is `## Project instructions (ontrack)`. Called the rules block before ontrack 0.6. |
| local decision |  | A decision a repository writes for itself, in `docs/adr/local/`. No track proposed it, so it was never a convention. |
| namespace |  | The name of a track inside the repository: its alias. Imported ADRs live in `docs/adr/<namespace>/` and are referred to as `<namespace>/<file name without .md>`. ADRs placed directly in `docs/adr/` have the namespace `local`. |
| plan |  | What importing the tracks would change: per track, each ADR with its category (`new`, `revised`, `carried`, `removed`, `undetermined`, `unreadable`, `unchanged`) and the files to move out of a flat layout. Also the command that prints it. |
| repository |  | What installs tracks and rules on their conventions. It holds one set of decisions, which binds all its parts, a monorepo's included. Say repository, not project. |
| revision |  | The integer `revision:` in an ADR's frontmatter. The track raises it when the convention changes; ontrack compares the local value with the track's to say whether a ruling must be taken again. |
| ruling |  | What a repository decides on the convention an ADR carries, written in its own copy: the `status:` changes from `proposed` to `accepted` or `rejected`, and the trait keys are filled. |
| track |  | An npm dependency of the repository whose `package.json` carries an `ontrack` key naming the directory of the ADRs it ships. Called a source before ontrack 0.5. |
| trait |  | A key under `traits:` in an ADR's frontmatter. The track ships it empty, as a parameter of the convention; the repository fills it when it rules. ontrack copies trait values and never interprets them. |
