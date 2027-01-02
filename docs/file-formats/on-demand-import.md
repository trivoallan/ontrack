---
title: On-demand import
description: How a repository imports only some ADRs of a track, and what becomes of the others.
---

Part of [File formats](../file-formats.md).

By default a repository imports every ADR of a track. It can import a track
on demand instead: an ADR it has not selected is then `available`, and stays
so for as long as you like.

Add an entry for the track's alias under `import`, in the `ontrack` key of the
repository's own `package.json`:

```json
{
  "name": "my-service",
  "ontrack": {
    "import": { "ontrack-engineering": {} }
  }
}
```

The entry is an empty object. A track without an entry imports everything.

## Which ADRs are imported

| ADR of an on-demand track | In `plan` | `apply` |
| --- | --- | --- |
| The repository holds a copy, whatever its status | As for any other track | As for any other track |
| No copy, and the track ships it as `accepted` | `new` | Imports it |
| No copy, and the track ships it with another status | `available` | Leaves it out |

An ADR shipped as `accepted` says how the others are ruled, so it always
comes.

An `available` ADR does not make `plan` exit with `2`, and `review` does not
offer it. It differs from a `rejected` one, which is a ruling: the convention
does not apply here, for the reasons the copy gives.

## Select an ADR

The copy is the selection: no configuration records it. To select an
`available` ADR, import it with [`add`](../commands/add.md):

```bash
npx -p @trivoallan/ontrack ontrack add ontrack-engineering ADR-0006
```

`npx -p @trivoallan/ontrack ontrack plan --all` lists the ADRs you can name.

## Switch an existing repository

Add the entry: nothing else changes. The copies the repository holds stay
selected, and only the ADRs it does not hold become `available`. Remove the
entry, and they are `new` again.

## Errors and schema

An entry of the wrong shape is [`E114`](../error-messages.md#e114). An alias
that is not an installed track is [`E115`](../error-messages.md#e115).

ontrack publishes a JSON Schema for the `ontrack` key of a repository,
[`schema/repository.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/repository.schema.json).
It applies to a whole `package.json`, as
[the one for a track](visibility.md) does.
