---
title: Find a track
description: Find a track someone else published, judge it before you install it, and install it.
---

This guide shows how to find a track that someone else wrote, and what to
look at before you install it. Use it to adopt a track, or to read one
before you [write your own](write-your-own-track.md).

## Search the npm registry

Authors mark a published track with the keyword `ontrack-tracks`:

[Search npm for `keywords:ontrack-tracks`](https://www.npmjs.com/search?q=keywords%3Aontrack-tracks)

The search shows the tracks published to the registry with that keyword. A
track published by git URL only does not appear in it.

A track was called a source before ontrack 0.5. A package published then
may still carry the earlier keyword:
[search npm for `keywords:ontrack-source`](https://www.npmjs.com/search?q=keywords%3Aontrack-source).

[`@trivoallan/ontrack-engineering`](https://www.npmjs.com/package/@trivoallan/ontrack-engineering)
is the track ontrack uses on itself. Its ADRs are in
[trivoallan/ontrack-engineering](https://github.com/trivoallan/ontrack-engineering);
[Use the ontrack-engineering track](ontrack-engineering/use-it.md) shows how
to install it and follow its releases.

> [!WARNING]
> ontrack does not review the tracks the search returns. A track is a
> dependency: decide on it as you decide on any other.

## Read it before you install it

By default a repository imports a whole track. Each of its conventions then
waits for a ruling. Before you install, read in the README and in the ADRs of the
track:

- how many conventions it ships, and on which subjects;
- which conventions carry a `check` key. The command it names runs in your
  repository, with [`ontrack check`](commands/check.mdx), once you
  accept the ADR;
- how often its conventions are revised.

## Install it

Install the package under its own name. Its namespace is that name without
the scope: the ADRs of `@acme/platform` land in `docs/adr/platform/`.

```bash
npm i -D <package>
npx -p @trivoallan/ontrack ontrack plan
```

`plan` lists the conventions and changes no file. Then
[rule on the track's conventions](rule-on-a-tracks-conventions.md).

### When two tracks have the same name

`@acme/platform` and `@other/platform` would share one folder: ontrack stops
with [`E116`](error-messages.md#e116). Install one of them under an npm
alias, which then is its namespace:

```bash
npm uninstall @other/platform
npm i -D other-platform@npm:@other/platform
```

The alias must be unscoped. It cannot be `local`, the namespace of your own
ADRs. Dependabot does not update a dependency installed under an alias.

## Keep what applies, reject the rest

You rule on each convention the repository imports:

- Every convention arrives as `proposed`, and is listed in `AGENTS.md` under
  "Not yet decided" until you rule.
- `rejected` is a full ruling: the convention does not apply here, and the ADR
  says what stands in for it.
- When the author revises a convention you rejected, it comes back for a ruling.
  One you accepted comes back only when its trait keys change, or when it has
  none.

To import only some of them,
[import the track on demand](file-formats/on-demand-import.md).

[How ontrack works](how-it-works/the-life-of-one-convention.md) follows a
convention from its arrival to its revision. A repository may install
[several tracks](how-it-works/over-time.md#several-tracks), each under its own
namespace.
