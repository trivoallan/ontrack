---
title: The instructions block in AGENTS.md
description: The lines ontrack writes in AGENTS.md, and their format.
---

Part of [File formats](../file-formats.md).

`ontrack apply` keeps the block printed by `ontrack instructions` current in
the `AGENTS.md` at the root of the repository, and `ontrack plan` reports its
state. [`ontrack add`](../commands/add.md) updates it after an import, as
`apply` does. The block holds, in this order:

1. the ontrack commands an agent runs, and when;
2. for each decided ADR, its traits as YAML, then its instructions as a list,
   when it has any;
3. under "Not yet decided", the ADRs that are still `proposed`.

The text between `<!-- ontrack:begin -->` and `<!-- ontrack:end -->`
belongs to ontrack and is overwritten; everything outside the markers is
yours and is never touched.

- `apply` replaces the block when the file holds one marker pair, appends it after an empty line when the file has no marker, and creates `AGENTS.md` when there is none. It prints `AGENTS.md: instructions block updated` or `AGENTS.md: instructions block created`. With `--dry-run` it prints `AGENTS.md: instructions block to update` or `AGENTS.md: instructions block to create` and writes nothing.
- `plan` prints `AGENTS.md: instructions block missing` or `AGENTS.md: instructions block out of date` and exits with `2`, like any other pending change.
- The block is needed as soon as one ADR is decided or pending. With none, and no marker in `AGENTS.md`, nothing is printed and no file is created.
- When the block cannot be written (a marker without its pair, more than one pair, two decided ADRs sharing a trait key, or traits that are not valid YAML), only this step is skipped: the ADRs are still handled, `AGENTS.md` is left untouched, and the commands print `AGENTS.md: skipped, <reason>` and exit with `2`.
- Claude Code reads `AGENTS.md` on its own only when the repository has no `CLAUDE.md` and no `CLAUDE.local.md`. When one of them exists and `CLAUDE.md` holds no line `@AGENTS.md`, the commands print `AGENTS.md: not read by Claude Code while CLAUDE.md exists; add a line "@AGENTS.md" to CLAUDE.md`. ontrack never writes `CLAUDE.md`; this warning does not change the exit code.
