---
title: Glossary
description: The terms ontrack uses, each with what it means.
---

The terms of ontrack, in its documentation, its messages and its code.

| english | avoid english | definition |
| --- | --- | --- |
| alias |  | The name a dependency is installed under, the key in the repository's `dependencies` or `devDependencies`. It differs from the package's own name, and the repository chooses it. A track needs one only when its namespace would be `local`, or the one of another track. |
| available |  | Said of an ADR the repository has not selected, in a track it imports on demand. The repository holds no copy of it, it is in no domain the repository subscribes to, no selected ADR requires it, and the track does not ship it as `accepted`. This lasting state asks for no ruling and does not fail `plan`. A `rejected` ADR is another thing: a ruling that the convention does not apply. |
| carried over |  | Said of a ruling `apply` keeps when the track revises its convention without adding, removing or renaming a trait key of an `accepted` copy: only the copy's `revision:`, `check:` and `instructions:` move. `plan` shows the ADR as `carried`. |
| check |  | The command an ADR names in its `check:` key to verify the decision it records. A track owns the check of its conventions, and the repository owns those of its local decisions. `ontrack check` runs them and judges nothing itself. |
| convention |  | An ADR a track ships: a recommendation, with trait keys left empty for the repository to fill. It is `proposed` until the repository rules on it. Called a question before ontrack 0.6. |
| decision |  | What an ADR in force records: one that is `accepted` and that no other accepted ADR supersedes, whether a track proposed it or the repository wrote it. A `rejected` ruling is not a decision. |
| domain |  | The subject a track files an ADR under, named in its `domain:` key with a single value of free text. A repository that imports the track on demand can subscribe to a domain: it then imports every ADR of it, those shipped later too. |
| evidence |  | What an agent cites to support what it proposes, such as a file and line, a commit, a command's output or a review comment. In a review, the absence of a practice is evidence too, except in a repository with no practice of its own to read. |
| foundation |  | In a review, an ADR whose ruling settles a value the recommendations of others rest on, and that depends on none of them. |
| instruction |  | A sentence a track writes for coding agents in an ADR's `instructions:` list, on how to apply the ruling. ontrack copies it under the ADR's traits in the instructions block, never templated. The track owns it, like `check:`. |
| instructions block | rules block, rules blocks | The lines of the root `AGENTS.md` between `<!-- ontrack:begin -->` and `<!-- ontrack:end -->`, which hold the commands to run, the decided traits with their instructions, and the conventions not yet decided. ontrack writes them and nothing outside them. Its heading is `## Repository instructions (ontrack)`. Called the rules block before ontrack 0.6. |
| local decision |  | A decision a repository writes for itself, in `docs/adr/local/`. No track proposed it, so it was never a convention. |
| mark |  | What a review writes beside each value it proposes, before anyone agrees. `observed`: the repository does it today. `absent`: it does not, and the ruling would make it do so, even when the track recommends the value. `recommended`: the repository has no practice to read, and the value is the one the track recommends. |
| namespace |  | The name of a track inside the repository: its package name without the scope, or its alias when it is installed under one. Imported ADRs live in `docs/adr/<namespace>/` and are referred to as `<namespace>/<file name without .md>`. ADRs placed directly in `docs/adr/` have the namespace `local`. |
| on-demand import |  | The mode of a track that has an entry under `import`, in the `ontrack` key of the repository's `package.json`. The repository imports only the ADRs it selects, one by one or by domain, those they require, and those the track ships as `accepted`. Without an entry, a track imports everything. |
| plan |  | What importing the tracks would change: per track, each ADR with its category (`new`, `revised`, `carried`, `removed`, `undetermined`, `unreadable`, `check`, `instructions`, `available`, `unchanged`) and the files to move out of a flat layout. Also the command that prints it. |
| recommendation |  | The values a convention proposes for its trait keys, and why, written in the body of the ADR. The repository follows it, or departs from it and writes down the reason. It is unconditional when it gives one value for every key, and nothing in the ADR or in an earlier ruling speaks against it. |
| repository |  | What installs tracks and rules on their conventions. It holds one set of decisions, which binds all its parts, a monorepo's included. Say repository, not project. |
| requirement |  | An entry of an ADR's `requires:` key: another ADR of the same track, which the first presumes. Selecting an ADR brings those it requires. A `rejected` ADR requires nothing. |
| revision |  | The integer `revision:` in an ADR's frontmatter. The track raises it when the convention changes; ontrack compares the local value with the track's. A higher one asks for a new ruling, unless the ruling is carried over. |
| ruling |  | What a repository decides on the convention an ADR carries, written in its own copy: the `status:` changes from `proposed` to `accepted` or `rejected`, and the trait keys are filled. A ruling is frozen until the track revises the convention or the repository supersedes the ADR. |
| supersede |  | To replace a decision with a new one: an `accepted` ADR names the earlier one in its `supersedes:` key. The earlier ADR stays on record, but is no longer in force: its traits leave the instructions block and its check no longer runs. |
| track |  | An npm dependency of the repository whose `package.json` carries an `ontrack` key naming the directory of the ADRs it ships. Called a source before ontrack 0.5. |
| tracking item |  | An item, such as an issue, for a ruling the repository does not follow yet. The agent proposes it at the end of a review, for the tracker the decided `tracking` trait names. Once the user agrees, it creates the item with the label `ontrack`. Without a tracker, it only lists the rulings in its reply. |
| trait |  | A key under `traits:` in an ADR's frontmatter. The track ships it empty, as a parameter of the convention; the repository fills it when it rules. ontrack copies trait values and never interprets them. |
| visibility |  | Who can read a track or a repository, `public` or `private`, as its own `package.json` declares under the `ontrack` key. ontrack never guesses it, and `plan` reports a private track imported into a public repository. |
