---
title: plan output contract
description: The format of what ontrack plan prints, a contract.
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
- A `check` line is followed by the `check:` line that would go (four spaces, `- `) and the one that would come (four spaces, `+ `), so you read the command before `apply` writes it:

  ```
  trivoallan: 1 check, 13 unchanged
    check         ADR-0006-commits
      - check: exit 0
      + check: npx commitlint --last
  ```

  The `check:` line is the first one at column zero in the frontmatter. Only an ADR that is up to date can be `check`: a `revised` ADR gets its check once you have ruled again.
- When the `instructions:` lines differ, the ADR line is followed, after any `check:` lines, by each instruction of your copy (four spaces, `- `), then each instruction of the track (four spaces, `+ `). An ADR whose `check:` line and instructions both differ is `check`, and shows both:

  ```
  engineering: 1 instructions, 26 unchanged
    instructions  ADR-0002-localization
      - Write in French.
      + Write in French from the first draft.
      + Restate the idea, do not follow the source sentence.
  ```

  The lines compared are the `instructions:` line and its `- ` items, as written; the lines shown are the instructions they hold.
- A rename, when the track was installed under another alias before: the track has no `docs/adr/<alias>/`, and exactly one other folder of `docs/adr/` (not `local`, not the alias of an installed track) holds at least one file the track ships. The ADRs are classified against that folder, as if the rename were done, and the ADR lines are followed by `rename: docs/adr/<old>/ → docs/adr/<alias>/`. It counts as a change to make: exit code `2`. Two folders that could be the old one for a track, or one folder that could be the old one for two tracks, make `plan` fail with exit code `1`.
- A flat-layout migration (`docs/adr/<file>` that belongs to the track but is not under `docs/adr/<alias>/`) is always shown: `migration: <n> file(s) docs/adr/ → docs/adr/<alias>/`, then one `move` line per file.
- Your own ADRs live in `docs/adr/local/`. Those still placed directly in `docs/adr/` (the root files no track ships) are shown the same way, after the last track: `migration: <n> file(s) docs/adr/ → docs/adr/local/`, then one `move` line per file.
- The last line of a track whose `ontrack` key declares `"visibility": "private"` (see [File formats](../file-formats.md#visibility)): `  visibility: private track, public repository` when your `package.json` declares `"ontrack": { "visibility": "public" }`, which counts as a change to make (exit code `2`); `  visibility: private track; declare this repository's visibility in its package.json` when it declares none, which does not change the exit code. Nothing when your repository declares `private`, or the track does not declare `private`. With or without `--all`.
- With `--all`, the unchanged ADRs get a line too, so every ADR has one, sorted by name whatever its category. Each ADR line then carries a status between the category and the name: the category in its 12-character column, two spaces, the verdict in a 10-character column, two spaces, then the name and the rest of the line as above. The summary line, the `- ` and `+ ` lines, the migration lines and the exit code do not change.
- The status is the `status:` of your copy, never the track's: the first `status:` line at column zero in its frontmatter, without a trailing `# comment`. It is `-` when you have no copy yet (a `new` ADR), when the copy has no recognizable frontmatter, or when it states no status.
- After the last track, the `supersedes:` entries of your `accepted` ADRs that designate no ADR: `supersedes: <n> reference(s) to no ADR`, then one line per entry, sorted by reference: two spaces, `unresolved` in the 12-character column, two spaces, the reference of the ADR that holds it, ` supersedes `, and the entry as written. An entry designates an ADR by its `adr:` identifier, or else its file name without `.md`, prefixed by `<namespace>/` when it is not in the same folder: `ADR-0022` or `local/ADR-0022`, not `ADR-0022-a-package-of-questions-is-called-a-track`. Each one counts as a change to make: exit code `2`.

  ```
  supersedes: 1 reference to no ADR
    unresolved    local/ADR-0027-a-track-ships-conventions supersedes ADR-0022-a-package-of-questions-is-called-a-track
  ```

- Then the ADRs whose `status:` is not `proposed`, `accepted` or `rejected`, a misspelling or a missing key, which every command ignores: `status: <n> ADR(s) ignored, not proposed, accepted or rejected`, then one line per ADR, sorted by reference: two spaces, `unknown` in the 12-character column, two spaces, its reference, then `(status: <value>)`, or `(no status)`. Each one counts as a change to make: exit code `2`.

  ```
  status: 1 ADR ignored, not proposed, accepted or rejected
    unknown       engineering/ADR-0001-record-architecture-decisions (status: acepted)
  ```

- When there is nothing to do, one line per track (`platform: 14 unchanged`), and the exit code is `0`. Any other category, or a migration, gives `2`.
- With no track at all, `plan` prints `no track found` and exits with `0`, or prints the migration of your own ADRs after that line and exits with `2`. It then names the next step on standard error, so that standard output keeps this format: `next: install a track, for instance the public engineering track`, then `  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`. `apply` names the same step when there is no track.

Any change to this format goes through this page first.
