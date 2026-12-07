---
title: Concepts
description: The few notions ontrack is built on - an ADR, a convention, a track, a ruling, the instructions block - and the names this site borrows from elsewhere, such as arc42 and C4.
---

These pages explain the notions the rest of the documentation takes for
granted, one at a time. They need no prior knowledge of ontrack or of
architecture decision records.

To see them at work in one repository, follow the [tutorial](tutorial.mdx).
For what happens to them over time, read
[how ontrack works](how-it-works.md). The [glossary](glossary.md)
gives each term in one line.

## An ADR

An **architecture decision record** (ADR) is a short document that records
one decision: what was decided, in which context, and what follows from it.
One file, one decision. A team keeps its ADRs in the repository, next to the
code they are about, so that a decision is reviewed and kept like code.

The name says architecture. ontrack, like many teams, uses the format for
any decision a team wants on record: how to commit, which license to ship
under, where secrets live.

The practice predates ontrack, and ontrack does not own it. A common layout,
described by Michael Nygard, has four sections: the status, the context, the
decision and its consequences. ontrack reads only the frontmatter of the
file: the sections below it are yours, or your track's.

An ADR has a **status**. ontrack knows three:

| Status | It means |
| --- | --- |
| `proposed` | The convention is open: nobody has decided yet |
| `accepted` | The decision is taken, and it is in force |
| `rejected` | The convention does not apply here, and the ADR says what stands in for it |

A decision that is taken is not edited afterwards. When it stops fitting, a
new ADR **supersedes** it, and the old one stays as the record of what was
decided before.

## Read on

- [A convention and a track](concepts/a-convention-and-a-track.md): the recommendation a track ships, and the package that ships it.
- [A ruling and its instructions](concepts/a-ruling-and-its-instructions.md): what a repository decides, how agents read it, and how a check verifies it.
- [Names you will meet on this site](concepts/names-you-will-meet-on-this-site.md): arc42 and C4, which the architecture pages use.
