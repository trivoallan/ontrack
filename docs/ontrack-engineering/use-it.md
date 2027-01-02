---
title: Use the ontrack-engineering track
description: Install the ontrack-engineering track, check where it was built, take its new releases, and reject a convention that does not fit.
---

This guide shows how to install `@trivoallan/ontrack-engineering` in a
repository, how to take its new releases, and how to reject one of its
conventions. It assumes ontrack is installed: see the
[tutorial](../tutorial.mdx), step 1.

## Install it

### 1. Install the track

```bash
npm i -D @trivoallan/ontrack-engineering
```

The track's namespace is its package name without the scope: its conventions
land in `docs/adr/ontrack-engineering/`, and `AGENTS.md` names them
`ontrack-engineering/ADR-…`. If another track you install has the same name,
give one of them [an alias](../find-a-track.md#when-two-tracks-have-the-same-name).

### 2. Check where it was built

```bash
npm audit signatures
```

The track is published by its release workflow, with provenance. This
command checks that the package you installed is the one that workflow
built.

### 3. Import and rule on its conventions

```bash
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack apply
claude "$(npx -p @trivoallan/ontrack ontrack review)"
```

[Rule on a track's conventions](../rule-on-a-tracks-conventions.md) takes
these steps one at a time.

## Take a new release

A release of the track can add a convention, revise one, or change how one is
checked. Update it, then see what moved:

```bash
npm i -D @trivoallan/ontrack-engineering@latest
npx -p @trivoallan/ontrack ontrack plan
```

`npm update` is not enough here: below 1.0, the range npm saves stops at the current minor version
(`^0.15.0` never reaches `0.16.0`), and npm says nothing about it.

`plan` says, for each convention, what changed and what to do: rule a `new`
or `revised` convention with `npx -p @trivoallan/ontrack ontrack review`, then run
`npx -p @trivoallan/ontrack ontrack apply`. [Revise a convention](../revise-a-convention.md#in-each-repository)
walks through a revised convention, from step 4.

To be told when the track moves, rather than remember to update it, see
[Run ontrack in CI](../run-ontrack-in-ci.md#3-notice-when-the-track-has-moved).

> [!NOTE]
> If you accept the track's
> [ADR-0018](https://github.com/trivoallan/ontrack-engineering/blob/main/adr/ADR-0018-dependencies.md), its cooldown also delays the track's
> own releases. ontrack exempts the track from it in
> [local/ADR-0033](../adr/local/ADR-0033-the-engineering-track-skips-the-cooldown-under-its-package-name.md).

## Go from an alias to the package name

Earlier versions of ontrack needed an npm alias, which Dependabot cannot update.
If your `package.json` holds `npm:@trivoallan/ontrack-engineering`, install
the track under its own name instead. Uninstall the alias first:

```bash
npm uninstall ontrack-engineering
npm i -D @trivoallan/ontrack-engineering
npx -p @trivoallan/ontrack ontrack plan
```

With the alias `ontrack-engineering`, the namespace stays the same. Your
folder, your rulings and your references do not change. Another alias, `eng`
for example, gives the track a new namespace, and ontrack moves the folder.
When you [import the track on demand](../file-formats/on-demand-import.md),
first rename its entry in `package.json`:

```bash
npm uninstall eng
npm i -D @trivoallan/ontrack-engineering
npx -p @trivoallan/ontrack ontrack plan
npx -p @trivoallan/ontrack ontrack apply
```

`plan` reads the old folder as the track's and ends with
`rename: docs/adr/eng/ → docs/adr/ontrack-engineering/`. `apply` moves it as a
whole, so your rulings stay. It then lists the links and the `supersedes:`
entries that still name `eng`: edit them, and run
`npx -p @trivoallan/ontrack ontrack apply` again to write `AGENTS.md`.

## Reject a convention

A convention that does not fit your repository is ruled on by rejecting it: a
rejection is a full ruling. Ask the agent to rule on it:

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0013)"
```

It proposes `rejected` only on evidence that the convention does not apply.
Once you agree, it sets the status, removes the `traits:` block, writes in
the ADR what stands in for the convention, and runs `npx -p @trivoallan/ontrack ontrack apply`.
`AGENTS.md` then carries no instruction for it, and `plan` no longer lists it as
pending.

When something stands in for the convention, the agent also proposes a local
decision that records it, with its traits. Agree to it, and `AGENTS.md` carries
it like any other decision. You can decline it and keep the rejection.

## Related

- [Conventions](conventions.mdx): the conventions of the installed release, by
  domain.
- [Concepts](../concepts/a-ruling-and-its-instructions.md#a-ruling): what a ruling is.
