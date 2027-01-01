---
title: Proposed, not imposed
description: Why a convention reaches a repository as a recommendation to rule on, and what that costs.
---

Part of [How it works](../how-it-works.md).

A shared rule assumes every repository is the same. A repository that
differs has two ways out: override the rule, or stop importing it. Either
way the difference is silent. Nothing records that the repository departs
from the convention, or why. That is how conventions drift.

A convention is proposed, not imposed. It reaches a repository the way a
question would: with a recommendation, and waiting for that repository to
rule. It expects that rulings differ. A repository that departs from the
recommendation says so in its own ADR, with the reason, and the departure is
reviewed in a pull request like any other change. The difference is on
record, next to the convention it rules on.

This has a cost. A person rules on every convention in every repository, and
rules again on a revision, unless the ruling is
[carried over](../file-formats/status-and-revision.md#how-revision-is-compared).
And nothing makes two repositories rule the same way. When a value must be the
same everywhere, with no exception, a shared configuration does that better, and
ontrack does not replace it.
