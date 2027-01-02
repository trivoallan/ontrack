---
title: ontrack add
description: Imports one ADR of a track, with those it requires, and updates AGENTS.md, with the names it accepts and its exit code.
---

Imports one ADR of a track, with those it requires, and leaves the others where
they are. A repository
can then adopt one convention, pass its check, and add the next. It makes no
network call and never commits.

```bash
npx -p @trivoallan/ontrack ontrack add ontrack-engineering ADR-0006
```

| Argument | Value |
| --- | --- |
| `<alias>` | The track's namespace: its package name without the scope, or its alias when it is installed under one |
| `<adr>` | One ADR the track ships: an `adr:` identifier (`ADR-0006`), a file name without `.md` (`ADR-0006-commits`), or a reference (`ontrack-engineering/ADR-0006-commits`) |

`add` copies the file, byte for byte, into `docs/adr/<alias>/`, then updates
the instructions block of `AGENTS.md`. It does nothing else that
[`apply`](apply.mdx) would do. The copy is the selection: no configuration
records it.

```text
ontrack-engineering: 1 imported
  imported      ADR-0006-commits
AGENTS.md: instructions block updated
```

The next step follows on standard error: rule the ADR with
[`review`](review.md). Only a `proposed` ADR has a ruling to take: one the
track ships as `accepted` gets no next step.

Ruling ends with `apply`, which imports the rest of a track you do not import
on demand. `add` then says so first, and gives
[the entry](../file-formats/on-demand-import.md) that leaves the others out:

```text
note: `npx -p @trivoallan/ontrack ontrack apply` would import 31 other ADRs of ontrack-engineering, and a ruling ends with it
  to leave out those you do not pick, write in package.json:  "ontrack": { "import": { "ontrack-engineering": {} } }
```

## The ADRs it requires

When the ADR [requires](../file-formats/on-demand-import.md#required-adrs)
others of its track, `add` imports those the repository does not hold, and
those they require in turn:

```text
platform: 2 imported
  imported      ADR-0001-tests
  imported      ADR-0005-pipeline (required by ADR-0001-tests)
```

A required ADR you already hold stays as it is, a `rejected` one included. A
warning on standard error names a requirement that designates no ADR of the
track, or several: tell the track's author.

## What it does in each case

| The ADR | `add` |
| --- | --- |
| `available`, in a track [imported on demand](../file-formats/on-demand-import.md) | Imports it |
| `new`, in a track that imports everything | Imports it, ahead of the others |
| No longer shipped by the track, even when the repository holds a copy | Stops: no ADR of the track has that name |
| Already in the repository, whatever its status | Changes no file, and gives its status. When the instructions block is missing or out of date, says to run `apply` |
| Of a track whose folder waits for a `rename:` in `plan` | Stops: run `apply` first, which moves your rulings to the new folder |

Before it imports an ADR of a private track, `add` gives the same warning as
`apply` when the repository is public or declares no
[visibility](../file-formats/visibility.md).

**Exit code.** `0` when the ADR and the instructions block are in place,
whatever `plan` still reports on other ADRs. `2` when the ADR is in place and
the block could not be updated: the output
[says why](../error-messages.md#lines-about-agentsmd). `1` on error, with
nothing written: [`E501` to `E505`](../error-messages.md#add).

## JSON output

`ontrack --json add <alias> <adr>` prints one document, which follows the rules of
[JSON output](json-output.md). Its keys are those of
[`schema/add.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/add.schema.json).
`result` is `imported`, or `held` when the repository already had the ADR:
`agents` then tells only whether the instructions block is missing or out of
date.
`required` lists the ADRs imported with it, each with `requiredBy`, the
reference of the ADR that requires it.
