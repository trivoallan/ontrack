---
title: A convention and a track
description: What a convention is, and the track that ships it.
---

Part of [Concepts](../concepts.md).

## A convention

In most uses an ADR records a decision one team already took. ontrack turns
it around: a shared ADR is a **convention**, proposed to every repository
that imports it, with the values it recommends.

"Name the commit scopes, and the tool that enforces them" is such a
convention. The ADR gives the context, recommends values and says why. It
does not decide: each repository does.

The parameters a convention leaves to the repository are its **traits**: a
few keys in the frontmatter of the ADR, shipped empty, which a tool can
read.

```yaml
status: proposed
traits:
  commits:
    scopes:
    tool:
```

A convention also carries a **revision**, an integer. Its author raises it when
the convention changes, so that `ontrack plan` can tell a repository that
ruled on the earlier one, once it has installed the track's new release. When the
repository accepted the convention, and its trait keys did not change, the
ruling is **carried over**, unless the track asks for a new one. Otherwise, or
when the convention has no trait key, the repository rules again.

## A track

A **track** is a set of conventions kept in one place: a repository of ADRs,
published as an npm package. A platform team, a security team or an open
source project owns it.

A repository that wants those conventions installs the track as a dependency,
the way it installs a library. The name it is installed under is its
**namespace**: the ADRs of a track installed as `platform` live in
`docs/adr/platform/`. A repository can install several tracks, and they do
not collide. The ADRs a repository writes for itself live in
`docs/adr/local/`: those are its **local decisions**, which no
track proposed, and they are not conventions.

[Find a track](../find-a-track.md) shows where to look for one, and
[Write your own track](../write-your-own-track.md) how to make one.
