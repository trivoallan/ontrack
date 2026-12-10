---
title: Require an approval on AGENTS.md
description: Have a named person approve each change to AGENTS.md before it lands, with the code owners of your forge.
---

`AGENTS.md` is the file a coding agent reads at the start of every session.
`ontrack apply` writes its instructions block, from the conventions of the
tracks you import. When one of these tracks is public, you may want a named
person to approve each change to that file before it lands.

ontrack has nothing to set for this: the forge does it. You name the person,
or the team, as the code owner of `AGENTS.md`, and the default branch accepts
a change to that file only once they approve it.

## On GitHub

1. Add a `CODEOWNERS` file, in `.github/`, at the root or in `docs/`:

   ```
   /AGENTS.md @your-org/agent-instructions
   ```

   The owner is a user or a team, and needs write access to the repository.

2. Require their review on the default branch, in **Settings → Rules →
   Rulesets**: a ruleset that targets the default branch, with **Require a
   pull request before merging** and **Require review from Code Owners**. A
   branch protection rule has the same option, under the same name. On
   GitHub Free, both apply to public repositories only.

A pull request that changes `AGENTS.md` then waits for an approval from the
owner, whoever opened it and whatever other approvals it has.

## On GitLab

1. Add a `CODEOWNERS` file, at the root, in `docs/` or in `.gitlab/`:

   ```
   /AGENTS.md @your-group/agent-instructions
   ```

2. In **Settings → Repository → Protected branches**, turn on **Code owner
   approval** for the default branch.

Required code owner approval is not in every GitLab edition. Check that
yours has it before you count on it: without it, the `CODEOWNERS` entry
only names reviewers.

## What it covers

The approval covers every change to `AGENTS.md`: the instructions block
`apply` writes, and the lines you write outside it. It does not cover the
ADRs under `docs/adr/`, where the rulings are. Add a line for
`/docs/adr/` to the same file if they need the same approval.

## Related

- [Run ontrack in CI](run-ontrack-in-ci.md) fails the build when the
  repository is behind its track, which leads to the pull request this
  approval guards.
- [Rule on a track's conventions](rule-on-a-tracks-conventions.md) is how a
  repository rules, before `apply` writes the block.
