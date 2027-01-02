---
title: Status and revision
description: What the status of an ADR decides, how its revision is compared with the track's, and how a track lists what changed.
---

Part of [File formats](../file-formats.md).

## What `status` decides

| `status` | Instructions block | `review` | `check` |
| --- | --- | --- | --- |
| `proposed` | Listed under "Not yet decided" | Prepares a ruling | Not run |
| `accepted` | Its traits and instructions are written, unless it is superseded | Drafts an ADR that supersedes it | Run, unless it is superseded |
| `rejected` | Absent | Refused, with an error | Not run |

With any other value, or without a `status`, the ADR is neither decided nor listed as pending, and `check` does not run it. `plan` lists it with `unknown` and exits with `2`, so that a misspelling such as `acepted` does not go unnoticed.

`check`, `instructions`, `supersedes` and `traits` are read only when the
status is `accepted`.

## How `revision` is compared

`plan` compares the `revision` of the repository's copy with the track's.

| Repository's copy | Track | Category in `plan` |
| --- | --- | --- |
| Lower than the track's | An integer | `revised` |
| Equal or higher | An integer | Up to date |
| Absent, `0`, or not an integer | Any | `undetermined` |
| Any | Absent or not an integer | `undetermined` |

A `revised` copy that is `accepted`, and whose trait keys are those of the
track's copy, is `carried` instead: no key added, removed or renamed, at any
depth, and at least one key. The values never count. `apply` then writes the
track's `revision`, `check` and `instructions` into the copy, and keeps the
ruling. The track can [ask for a new ruling](#when-the-track-asks-for-a-new-ruling)
instead.

A `revised` copy that one of your decisions supersedes is not ruled again:
`review` has the agent re-read that decision, then set the copy's `revision`.

Nothing else decides whether a ruling must be taken again: not the text. `apply --confirm` writes the track's
`revision` into an `undetermined` copy. With carrying a ruling over, it is
the only case where ontrack writes this key.

When the copy is up to date, `plan` also compares the two keys the track
owns. A different `check` line makes the ADR `check`. Otherwise, different
`instructions` lines make it `instructions`. `apply` copies the track's
lines in both cases, without a new ruling.

## When the track asks for a new ruling

A track can change a recommendation, or the reason for it, without touching a
trait key. To have each repository check that its ruling still holds, the
track lists that revision in its copy:

```yaml
revision: 4
rule_again: [4]
```

A copy ruled before a listed revision is `revised`, never `carried`, even when
it jumps over that revision to a later one. A copy ruled on it, or after it, is
not asked again. Keep the earlier entries when you add one: a repository may be
several revisions behind.

An entry must be a revision of the ADR, from 2 to its current `revision`. `plan`
names any other entry on a `rule_again:` line, and carries no ruling over for
that ADR until the track corrects it. Only the track's copy counts.

ontrack 0.13.0 and earlier ignore this key, and carry the ruling over.

## What changed at each revision

When a track raises `revision`, the repository needs to know what moved: to
rule again, or to decide whether a ruling carried over still fits. A track says
it in the body of its copy, with one list item per revision, at the start of a
line:

```markdown
**Revisions.** What changed in the convention at each revision, and what
a repository that already ruled must rule on again.

- Revision 2: a new key, `delivery.release_notes` (`changelog`, `highlights`
  or `none`, recommended `highlights`). Rule on it.
- Revision 3: …
```

`ontrack review <adr>` prints, for a revised ADR, the items between the
revision the repository ruled and the one the track asks, before the steps of
its prompt. An item starts with `- Revision <N>:` (or `* Revision <N>:`) at
column zero; the indented lines that follow it continue it. The heading above
the list is free. A revision with no item is printed as one the track's copy
does not say.

`plan` and `apply` print the same items under a `carried` ADR, and say which
revisions the track does not describe. Nothing else reads these items: an item
that says "rule on it again" has no effect without `rule_again`.
