---
title: The life of one convention
description: What happens to one convention, from the track that ships it to the instruction an agent reads.
---

Part of [How it works](../how-it-works.md).

**It arrives as `proposed`.** `ontrack apply` copies a new ADR from the
track into `docs/adr/<namespace>/`, byte for byte. It carries the track's
recommendation, and it is listed in `AGENTS.md` under "Not yet decided", so
an agent knows there is no instruction yet. You can run `apply` yourself, or leave
it to `ontrack review`: when a track ships conventions the repository has not
imported, its prompt has the agent run `apply` first.

**A person rules.** The repository follows the recommendation, adapts it, or
rejects it, and writes down why in its copy. The status becomes `accepted` or
`rejected`, and the traits are filled. `rejected` is a full ruling: the
convention does not apply here, and the ADR says what stands in for it. A
local decision can record what stands in, so that it reaches `AGENTS.md`.
`ontrack review` has a coding agent prepare the ruling from the evidence in
the repository. The agent proposes and writes nothing until you agree.

**The ruling can be ahead of the repository.** A ruling says what the
repository decided, not what it does yet: after a review, the agent
proposes an issue for each ruling not followed. The repository of ontrack ruled that a critical vulnerability fails
the build: the scan ran, but the ruleset did not require it, so a red scan
did not stop a merge. The
[issue](https://github.com/trivoallan/ontrack/issues/193) was closed the
same day, by a change to the ruleset. No linter would have found it: the
gap was in the repository's settings, not in its code.

**The track revises the convention.** Each ADR carries an integer `revision`.
The track raises it when the convention changes. `ontrack plan` compares the
repository's value with the track's and reports the ADR as `revised`.
ontrack never rewrites an ADR a repository has decided on: a person rules
again. `ontrack review` then asks the agent to prepare that ruling: it keeps
your ruling where the convention did not move, and proposes one where it did.
A change to a check or to instructions is not a revision: `plan` shows it,
and `apply` copies it without a new ruling.

`plan` reads the track as it is installed in the repository and makes no
network call. A revision is therefore reported once the repository has
updated the dependency, not before.

**The ruling stops fitting.** A decided ADR is frozen. When a repository's
ruling no longer holds, it writes a new ADR of its own that supersedes the
first. The instructions block then carries the new decision, and the original text
stays as the record of what was decided before.
