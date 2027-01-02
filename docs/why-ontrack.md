---
title: Why ontrack
description: The problem ontrack is for, how it differs from what you already use, and how it is built under its own conventions.
---

## Conventions are copied, then they drift

You agreed on how to commit, branch, test and deliver. Then the agreement was
copied: into a template repository, a wiki page, thirty repositories.

- Each copy changes on its own, and nothing tells you which ones did.
- When the convention itself changes, nothing tells the repositories.
- A coding agent that finds no instruction invents one: `fix(api)`, then
  `fix(backend)`, then `fix(server)` for the same place.

## Proposed, not imposed

ontrack keeps each convention in one place, a track, and proposes it to
every repository. A repository rules on it: it follows the recommendation,
departs from it, or rejects it, and writes down why. Its rulings become the
instructions coding agents read.

When a convention changes, `ontrack plan` says so once the repository has
installed the track's new release. Its [exit code](commands/plan.mdx) stays
`0` when the ruling is [carried over](file-formats/status-and-revision.md#how-revision-is-compared),
unless the convention's check or instructions changed. When the track asks for
a new ruling, nothing is carried over and the exit code is `2`.

[How it works](how-it-works/proposed-not-imposed.md) says what this costs,
and when a shared configuration does better.

## Next to what you already have

| You have | What it does | What it leaves open |
| --- | --- | --- |
| A template repository | Copies the conventions once, when the repository is created | Nothing links the copy to the original afterwards |
| A generator that updates, such as [Copier](https://copier.readthedocs.io/en/latest/updating/) | Reports a new template version, and updates the generated repository to it | The repository keeps its answers and edits, but has no place to record why it differs |
| A shared configuration (lint rules, presets) | Applies the same values everywhere | A repository that differs has to override or opt out |
| A rules sync tool, such as Ruler or rulesync | Writes one set of agent rules to the file each coding agent reads | Where the rules come from, and whether they still match what was agreed |
| A tool that runs ADRs as checks, such as Archgate | Fails CI when the code departs from a decision | A shared ADR carries the decision, not a proposal: a repository that differs keeps an edited copy |
| A standards platform, such as Packmind | Sends one playbook from a server to every repository and agent | A repository can pin a version or leave a package out, but has no place to record why it differs |
| ontrack | Proposes each convention to each repository and records its ruling | The ruling itself: that is the repository's call |

What sets ontrack apart: the reason for each departure stays on record, next
to the convention.

> [!NOTE]
> ontrack does not replace your linters. An ADR can name the command that
> checks its decision, and `ontrack check` runs it.

## It governs itself

ontrack is built under its own conventions. This repository imports
[ontrack-engineering](ontrack-engineering.mdx), and every ruling it made is
published here, starting with
[how decisions are recorded](adr/ontrack-engineering/ADR-0001-record-architecture-decisions.md).
Its [architecture](architecture/arc42/01-introduction-and-goals.md) is
documented the way those decisions prescribe.

## Next

- [Features](features.md): what ontrack does, by need.
- [Get started](tutorial.mdx): four commands on one repository.
