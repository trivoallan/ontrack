---
title: What the agent does during a review
description: Which prompt ontrack review prints in each case, and what the coding agent does with it.
---

`ontrack review` writes nothing itself. It prints a prompt, and a coding agent
follows it with you. In every prompt the agent proposes, you agree, and only
then does it write. Which prompt you get depends on the argument and on the
state of your ADRs:

| Prompt | When | What the agent does |
| --- | --- | --- |
| Import | No argument, and a track ships ADRs not imported yet | Runs `apply`, then `review` again |
| Sequence | No argument, once nothing is left to import | Rules every `proposed` ADR, one at a time; in a new repository, first adopts the unconditional recommendations from one list |
| One ADR | A `proposed` ADR named | Rules that ADR alone |
| Rule again | A revised ADR named, or no argument once no ADR is `proposed` | Rules again where the convention moved |
| Re-read | A revised ADR named that a decision supersedes, or no argument once only such ones are left | Compares the revision with that decision |
| Supersession | An `accepted` ADR named | Writes a new ADR in `docs/adr/local/` that supersedes it |

## Ruling one convention

For each convention, the agent:

1. reads the ADR in full;
2. looks at what the repository does today (files, configuration, CI,
   history) and says so when it does nothing;
3. proposes a value for every trait key, marked `observed`, `absent` or
   `recommended`, each with its evidence;
4. proposes `rejected` only on evidence that the convention does not apply;
5. presents the ruling, says whether its check is expected to fail at
   first, and waits for your agreement;
6. writes it in your copy of the ADR: the trait keys and the status, `accepted`
   or `rejected`. The reason for a rejection, or for every departure from what
   the track recommends, goes at the end of the Decision section.

Your copy is where a ruling lives. `apply` keeps its status, traits and text,
and `plan` does not report them as a change. Only the `check:` and
`instructions:` lines
[follow the track](../file-formats/status-and-revision.md#how-revision-is-compared).

When something stands in for a rejected convention, the agent also proposes to
record it as a local decision. `AGENTS.md` holds nothing of a rejected ADR, so
this is how other agents learn what to do instead. You answer on each
separately: you can reject the convention and decline the local decision. When
an ADR in force already decides it, the agent names that ADR and proposes no
second one.

When the convention requires one you rejected, the agent says so before it
proposes a ruling, with the reason you gave then. You choose: accept it all the
same, decide again on the rejected one, or reject both.

When an ADR says how to rule on it, its own instructions come first.

## Several at once

Without an argument, the agent first sorts the `proposed` ADRs into those the
repository already answers and those that need a discussion, and you agree on
the order. You can skip one, which stays `proposed`, or stop at any time. None
has to be ruled for `plan` or `check` to pass.

In a new repository there is no practice to read, so the agent takes two steps
instead:

1. **One list to adopt.** It lists the ADRs whose every value has an
   [unconditional recommendation](../glossary.md): ADR, key, value. You agree
   to the list, or take ADRs out of it, to discuss them or change a value. The
   agent writes nothing before you agree. Each ADR adopted this way says that its values
   were adopted from the track's recommendation.
2. **The rest, one at a time.** The agent orders the other ADRs by dependency:
   an ADR comes after those its recommendation depends on, which the agent
   reads in the ADRs themselves. The foundations, which others depend on, come
   first, and the agent says why for each. You agree to that order or give
   another.

An ADR you take out takes with it those that depend on it. A ruling you took
earlier answers the conditions that rest on it, and the agent does not ask you
again.

## Over time

When a track revises a convention, `apply` may
[carry your ruling over](../file-formats/status-and-revision.md#how-revision-is-compared).
Otherwise the agent lists what changed, keeps your ruling where nothing moved,
and proposes one where something did. When the track asks for a new ruling, the
agent also checks that the reasons you wrote still hold. Once you agree, the track's copy
replaces yours, with the ruling in it.

When one of your decisions supersedes that convention, the agent compares the
revision with the decision instead. You keep the decision or change it, and the
superseded copy takes the track's revision.

To change your own mind, you do not edit an accepted ruling: the agent writes
a new ADR that supersedes it.

Last, the agent offers a tracking item for each ruling the repository does not
follow yet, in the tracker your `tracking` trait names. The item names the
ruling's check when it fails until then.

In a new repository, nearly every ruling is ahead of the code. Without an
argument, the review then offers the items of the foundations first. The agent
says how many other rulings are left, offers their items only if you ask, and
lists every ruling left without one.

The full text of each prompt is in the repository's
[test fixtures](https://github.com/trivoallan/ontrack/tree/main/test/fixtures/review).
It may change in a minor version: see [JSON output](../commands/json-output.md).
