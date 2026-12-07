---
title: What a caller decides
description: What a repository chooses when it calls ontrack's workflows, what it costs, and the other ways.
---

Part of [Why you call ontrack's workflows](../why-you-call-ontracks-workflows.md).

## A caller chooses names, not rules

What the agent may write is a closed catalog in ontrack. A caller enables
entries by name, `openspec` or `adr`. It never passes a path, a pattern or a
tool rule. The filter is the only barrier between an issue and the branch:
a filter supplied by each caller would be reviewed by nobody. A new
framework joins the catalog through a pull request to ontrack, where it is
reviewed once for everyone.

## A pin, not a branch

A caller names a commit SHA, not `main` or a tag: a tag can be moved, and a
branch changes under you. Dependabot proposes the SHA of each new release,
with its tag in the comment, so the pin moves only through a pull request you
merge.

## What it costs

- A caller bumps the pin at each release of ontrack, including releases that
  only change the command line.
- A change to the catalog or to the inputs that breaks callers is a major
  version of ontrack.
- A caller grants the union of the permissions of ontrack's jobs. The
  separation that makes this safe is visible in ontrack, not in your
  repository.
- Each caller needs its own federation rule with the model provider: the
  identity the provider sees is your repository, not ontrack.

## The other ways

- **Copy the workflows.** Each repository can adapt them, and each copy is a
  security posture of its own to maintain.
- **A composite action.** It runs inside one job, and the separation between
  the job that runs the agent and the job that writes needs two.
- **A dedicated repository.** Its own versions, but a second dependency for
  every caller. It becomes worth it the day a repository wants the workflows
  without ontrack.
