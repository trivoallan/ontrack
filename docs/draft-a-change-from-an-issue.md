---
title: Draft a change from a labelled issue
description: Call ontrack's propose and apply workflows from your repository, so that a label on an issue drafts a change proposal and a label on an approved pull request starts its implementation.
---

This guide sets up, in your own repository, the two labels ontrack uses on
itself:

- `ontrack:propose` on an issue: a coding agent drafts a change proposal from
  the issue and opens it as a draft pull request.
- `ontrack:apply` on that pull request, once a person with write access has
  approved its last commit: a Claude Code session starts and implements the
  change with you.

Both are reusable workflows that live in ontrack: your repository calls
them by commit SHA, and does not copy them.
[Why you call ontrack's workflows](why-you-call-ontracks-workflows.md)
explains why, and what the security posture is.
[Propose and apply workflows](propose-and-apply-workflows.md) lists their
inputs and everything this guide adds to your repository.

You need:

- a repository on GitHub with an `AGENTS.md` written by `ontrack apply`, and
  a `changes` trait. The run checks that the trait names a framework you
  enabled;
- for OpenSpec, the framework's skill for proposing a change, committed under
  `.claude/`. The agent drafts the change with it;
- `commits` and `branching` traits that accept what the workflow writes: a
  commit `docs(openspec): propose <name>`, a branch `feat/<issue>-<name>` and
  a pull request titled `feat: <name>`;
- an account with the model provider that supports workload identity
  federation, and the right to create a service account in it;
- admin rights on the repository.

## Read on

- [Set up the propose and apply workflows](draft-a-change-from-an-issue/set-it-up.md): steps 1 to 5, once per repository.
- [Label an issue](draft-a-change-from-an-issue/label-an-issue.md): step 6, for each change.
- [Label the approved pull request](draft-a-change-from-an-issue/label-the-approved-pull-request.md): step 7, once the change is approved.
- [When a run fails](draft-a-change-from-an-issue/when-a-run-fails.md): what to do when a run fails, and how to keep the workflows up to date.

## Related

- [Propose and apply workflows](propose-and-apply-workflows.md) lists the
  inputs, and the files in full.
- [How ontrack works](how-it-works.md) explains the traits the workflow reads
  from `AGENTS.md`.
- [Run ontrack in CI](run-ontrack-in-ci.md) sets up the checks that run on
  the pull request once a person pushes to it.
