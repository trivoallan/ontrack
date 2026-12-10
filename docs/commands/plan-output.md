---
title: plan output contract
description: The format of what ontrack plan prints for each ADR, a contract.
---

`plan` never modifies a file and makes no network call. Its output follows
this format, one block per track, tracks sorted by alias:

```
platform: 2 revised, 1 new, 3 unchanged
  revised       ADR-0006  Commits (revision 1 → 2)
  revised       ADR-0010  Forge and CI (revision 3 → 4)
  new           ADR-0015  Observability
migration: 5 files docs/adr/ → docs/adr/platform/
  move          ADR-0001.md
  move          ADR-0003.md
  move          ADR-0006.md
  move          ADR-0008.md
  move          ADR-0010.md
```

- Line 1, per track: `<alias>: <count per category>`, in the order revised, new, removed, undetermined, unreadable, check, instructions, unchanged. Zero counts are omitted, except "unchanged".
- Then one line per ADR that is not unchanged, sorted by name: two spaces, the category in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title, unless the name already carries a slug (`ADR-0006-commits`). A `revised` line ends with `(revision <local> → <upstream>)`.
- The title is the frontmatter `title:` key, or else the first `# ` heading, without a leading `<name>: ` that repeats the file name. It comes from the track's copy (the local copy for a `removed` ADR). An ADR without a title shows its name only.
- Categories: `new` (not imported yet), `revised` (the convention moved upstream), `removed` (no longer shipped by the track), `undetermined` (no usable `revision:` to compare), `unreadable` (no recognizable frontmatter), `check` (up to date, but the track's `check:` line differs from yours), `instructions` (up to date, same `check:` line, but the track's `instructions:` lines differ from yours).
- A `check` or `instructions` line is followed by the lines that would change, and a `revised` line by the instructions its new revision brings, in the format of [plan check and instructions lines](plan-sync-lines.md).
- Then, for a track, a rename, a migration and a visibility line when there are some; after the last track, the migration of your own ADRs, the `supersedes:` entries that designate no ADR and the ADRs with an unknown status. [plan moves and warnings](plan-moves-and-warnings.md) gives their format.
- With `--all`, every ADR gets a line, with its status: see [plan output with --all](plan-all.md).
- When there is nothing to do, one line per track (`platform: 14 unchanged`), and the exit code is `0`. Any other category, or a migration, gives `2`.
- With no track at all, `plan` prints `no track found` and exits with `0`, or prints the migration of your own ADRs after that line and exits with `2`. When nothing else follows, it adds what it knows, so that nothing to do reads as a state: `local: 1 ADR of this repository, nothing to change` when the repository holds ADRs, and `AGENTS.md: instructions block up to date` when its block is. It then offers a track on standard error, as an option rather than a step, so that standard output keeps this format: `optional: a track can rule conventions for this repository, for instance the public engineering track`, then `  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`. `apply` offers the same when there is no track.

Any change to this format goes through this page first.
