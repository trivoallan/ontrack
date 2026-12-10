---
title: ontrack apply
description: Imports the ADRs of the tracks and updates AGENTS.md, with its options, its actions and its exit code.
---

Brings the repository in line with what `plan` reports. It is the only
command that writes. It never commits, and it never touches an ADR you
already decided on, except for its `check:` line.

```bash
npx -p @trivoallan/ontrack ontrack apply --dry-run          # print what apply would do, write nothing
npx -p @trivoallan/ontrack ontrack apply                    # import new ADRs, move flat files
npx -p @trivoallan/ontrack ontrack apply --prune            # also delete ADRs the track no longer ships
npx -p @trivoallan/ontrack ontrack apply --confirm ADR-0003 # declare an undetermined ruling still holds
npx -p @trivoallan/ontrack ontrack apply --confirm all      # same, for every undetermined ADR
```

| Option | Effect |
| --- | --- |
| `--dry-run` | Print what `apply` would do, write nothing |
| `--prune` | Also delete ADRs the track no longer ships |
| `--confirm <name>` | Declare that an `undetermined` ruling still holds; `--confirm all` for every one. Without a name, it is a usage error, with `1` |

What it does, per track:

| Action | When | Effect |
| --- | --- | --- |
| `renamed` | A `rename:` line | The old folder moved, as a whole and first, to `docs/adr/<alias>/` (`git mv` in a git repository, a plain rename otherwise); its files are unchanged |
| `imported` | A `new` ADR | Copied, byte for byte, into `docs/adr/<alias>/` |
| `moved` | A flat-layout file | Moved from `docs/adr/` to `docs/adr/<alias>/`, or to `docs/adr/local/` for one of your own ADRs, under a `local:` line (`git mv` in a git repository, a plain rename otherwise) |
| `pruned` | A `removed` ADR, with `--prune` | Deleted |
| `confirmed` | An `undetermined` ADR, with `--confirm` | Gets the upstream `revision:`; nothing else changes |
| `synced` | A `check` or `instructions` ADR | Gets the track's `check:` line and `instructions:` lines, set, replaced or removed; nothing else changes. It needs no option |

The `check:` line and the `instructions:` lines of an imported ADR belong to
its track: to run a different check or give other instructions, supersede
the ADR with one of your own. New instructions are inserted after the
`check:` line, or after `revision:` when there is none.

A `revised` or `unreadable` ADR is never written to or deleted (only moved by
a migration): a person must rule again. For a `revised` one,
[`ontrack review`](review.md) prints the prompt that asks a coding
agent to do it with you.

`apply` also writes the [instructions block](../file-formats/the-instructions-block-in-agentsmd.md) of
`AGENTS.md`. Every check runs before the first write, so an error never
leaves a half-applied repository.

**Exit code.** Computed on what remains after the run: `0` nothing left, `2`
something still needs a person, `1` error.

## JSON output

`ontrack --json apply` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `dryRun` | `true` under `--dry-run`: the document says what would be done |
| `actions` | In the order they ran: `kind` (`renamed`, `imported`, `moved`, `confirmed`, `synced` or `pruned`), `track`, `adr` (the ADR of the track, or `null` for `renamed` and `moved`), `from` (a path, or `null` for `confirmed`, `synced` and `pruned`), `to` |
| `links` | The links to update: `file`, `line`, `old`, `new` |
| `supersedes` | The `supersedes:` entries to update, in the same form |
| `agents` | The lines about `AGENTS.md` |
| `remaining` | What `ontrack --json plan` gives under `tracks`, once the actions are done |
| `next` | `{ "proposed", "revised" }`: how many ADRs are left to rule, and to rule again |
| `pending` | `true` when the exit code is `2` |
