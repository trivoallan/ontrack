---
title: On-demand import
description: How a repository imports only some ADRs of a track, and what becomes of the others.
---

Part of [File formats](../file-formats.md).

By default a repository imports every ADR of a track. It can import a track
on demand instead: an ADR it has not selected is then `available`, and stays
so for as long as you like.

Add an entry for the track's namespace under `import`, in the `ontrack` key of
the repository's own `package.json`. It is the package name without the scope,
or the alias when the track is installed under one:

```json
{
  "name": "my-service",
  "ontrack": {
    "import": { "ontrack-engineering": {} }
  }
}
```

A track without an entry imports everything, on the next `apply`, even after
you picked one ADR with `add`.

## Which ADRs are imported

| ADR of an on-demand track | In `plan` | `apply` |
| --- | --- | --- |
| The repository holds a copy, whatever its status | As for any other track | As for any other track |
| No copy, and the track ships it as `accepted` | `new` | Imports it |
| No copy, in a [domain you subscribe to](#subscribe-to-a-domain) | `new` | Imports it |
| No copy, and an ADR you selected [requires it](#required-adrs) | `new` | Imports it |
| Any other | `available` | Leaves it out |

An ADR shipped as `accepted` says how the others are ruled, so it always
comes. Its line in `plan` gives the reason:

```text
  new           ADR-0001-record (always imported: the track ships it accepted)
```

An `available` ADR does not make `plan` exit with `2`, and `review` does not
offer it. It differs from a `rejected` one, which is a ruling: the convention
does not apply here, for the reasons the copy gives. To postpone a convention,
leave its ADR `available`: you have nothing to write.

## Select an ADR

The copy is the selection: no configuration records it. To select an
`available` ADR, import it with [`add`](../commands/add.md):

```bash
npx -p @trivoallan/ontrack ontrack add ontrack-engineering ADR-0006
```

`npx -p @trivoallan/ontrack ontrack plan --all` lists the ADRs you can name.

## Subscribe to a domain

A track can sort its ADRs by domain. List the domains you want under
`domains`, in the entry of the track:

```json
{
  "ontrack": {
    "import": { "platform": { "domains": ["quality", "security"] } }
  }
}
```

`apply` then imports every ADR of these domains, including those a later
release of the track adds.

`plan --all` shows the domain of each `available` ADR that has one:

```text
platform: 2 available, 1 unchanged
  available: not imported, nothing to do or to record; `apply` leaves them out, `npx -p @trivoallan/ontrack ontrack add platform <adr>` imports one
  available     -           ADR-0001-tests (domain: quality)
  available     -           ADR-0002-hosting
  unchanged     accepted    ADR-0003-commits
```

Write a domain as the track does, case included. `plan` exits with `2` while
the list holds one that no ADR declares:

```text
  domain: no ADR of the track declares "qualty"; use one of quality, security, or remove it
```

Removing a domain from the list removes no copy. To keep one ADR of a domain
out, reject it: if you delete its copy, it is `new` again.

## Required ADRs

An ADR can presume others of its track, which it lists under
[`requires`](the-frontmatter-of-an-adr.md#the-keys-ontrack-reads). Selecting
it, with `add` or through its domain, brings those too, even from another
domain. Each line names the ADR that requires it:

```text
platform: 2 new, 4 available, 0 unchanged
  available: not imported, nothing to do or to record; `apply` leaves them out, `npx -p @trivoallan/ontrack ontrack add platform <adr>` imports one
  new           ADR-0001-tests
  new           ADR-0005-pipeline (required by ADR-0001-tests)
```

An ADR you hold counts as selected, unless you rejected it. When a release of
the track adds a requirement to it, the required ADR is `new`.

A required ADR you rejected is never imported again. Before you rule on the ADR
that requires it, [`review`](../commands/review.md) has the agent tell you. Once
you accept it, [`plan`](../commands/plan.mdx) reports the two rulings.

## Switch an existing repository

Add the entry: nothing else changes. The copies the repository holds stay
selected, and only the ADRs it does not hold become `available`. Remove the
entry, and they are `new` again.

## Errors and schema

`plan`, `apply` and `add` warn about a key of `ontrack` that is one slip away
from `import` or `visibility`, and about an `ontrack` that is not an object.
They ignore both, so the track is still imported whole:

```text
warning: package.json: "ontrack.imports" is not a key ontrack reads; did you mean "import"?
```

Any other unknown key is left alone: another tool may read it.

An entry of the wrong shape is [`E114`](../error-messages.md#e114). A name
that is not an installed track's is [`E115`](../error-messages.md#e115).

ontrack publishes a JSON Schema for the `ontrack` key of a repository,
[`schema/repository.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/repository.schema.json).
It applies to a whole `package.json`, as
[the one for a track](visibility.md) does.
