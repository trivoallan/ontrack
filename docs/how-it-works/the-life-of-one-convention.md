---
title: The life of one convention
description: What happens to one convention, from the track that ships it to the instruction an agent reads.
---

Part of [How it works](../how-it-works.md).

**It arrives as `proposed`.** `ontrack apply` copies a new ADR from the
track into `docs/adr/<namespace>/`, byte for byte. It carries the track's
recommendation, and it is listed in `AGENTS.md` under "Not yet decided", so
an agent knows there is no instruction yet. You can run `apply` yourself, or leave
it to `ontrack review`: when `plan` reports `new` conventions, its prompt has the agent run `apply` first.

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
repository's value with the track's. What follows
depends on the convention's trait keys:

- **It has some, they did not change, you accepted it, and the track asks for no
  new ruling.** `plan` reports the ADR
  as `carried`, with what the track says changed. `apply` moves its revision, its
  check and its instructions, and keeps your ruling.
- **Otherwise, a person rules again.** `plan` reports the ADR as `revised`, and
  `apply` leaves it alone. `ontrack review` has the agent prepare the ruling: it
  keeps yours where the convention did not move, and proposes one where it did.
  Once you agree, the track's copy replaces the repository's, with the new
  ruling in it.

A change to a check or to instructions alone is not a revision: `plan` shows
it, and `apply` copies it into your ADR without a new ruling.

`plan` reads the track as it is installed in the repository and makes no
network call. A revision is therefore reported once the repository has
updated the dependency, not before.

**The ruling stops fitting.** Between two revisions of the convention, a ruling
is frozen. When it no longer holds, the repository writes a new ADR of its own
that supersedes the first. The instructions block then carries the new
decision, and the original text stays as the record of what was decided before.
