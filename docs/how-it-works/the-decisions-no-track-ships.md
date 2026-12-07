---
title: The decisions no track ships
description: How a repository records the decisions it takes on its own, beside those of its tracks.
---

Part of [How it works](../how-it-works.md).

A repository that adopts ontrack already holds decisions of its own that
nobody wrote down: a test runner chosen over another, a rule a maintainer
repeats in reviews. No track ships them, so `review` never asks about them.
`ontrack suggest` prints a prompt that has a coding agent find them, once:
it reads the history, the reviews and the configuration, drops what an ADR
already covers, and proposes at most five, each with its evidence. Those you
agree to become ADRs of the repository in `docs/adr/local/`, and reach
`AGENTS.md` like any other decision. From then on, a decision is recorded
by the change that takes it. See
[Record the decisions you never wrote down](../record-the-decisions-you-never-wrote-down.md).

The audit comes after the track's conventions are ruled, for a reason. A
decision that a track's ADR covers belongs to the track: the audit drops it,
or sends it back to `review` while that ADR is still `proposed`. The fewer
open conventions there are, the less it has to set aside.

A decision taken after that has its own prompt. `ontrack decide` has a
coding agent record the one decision you state: it sends a decision an ADR
already covers to `review`, proposes traits and a check, and writes the ADR
in `docs/adr/local/` once you agree. The instructions block of `AGENTS.md`
points an agent to it whenever it is asked to record a decision. See
[Record a decision](../record-a-decision.md).
