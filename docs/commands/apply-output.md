---
title: apply output
description: The format of what ontrack apply prints, a contract.
---

The output lists the actions, then every Markdown link a migration or a
rename breaks (links to a moved file, and links held by a moved file to a
file left in place), then, after a rename, every `supersedes:` entry that
names the old namespace. It lists them, it does not rewrite them. Then comes
what still needs a human, in the `plan` format:

```
dry run: nothing written
platform: 1 imported, 2 moved
  imported      ADR-0015  Observability
  moved         ADR-0006.md
  moved         ADR-0010.md
links to update:
  docs/arc42.md:12  adr/ADR-0006.md → adr/platform/ADR-0006.md
remaining:
platform: 1 revised, 2 unchanged
  revised       ADR-0010  Forge and CI (revision 3 → 4)
```

After a rename, the actions start with the `renamed` line, and the
`supersedes:` entries follow the links:

```
engineering: 1 renamed
  renamed       docs/adr/trivoallan/ → docs/adr/engineering/
links to update:
  docs/adr/local/ADR-0001-propose.md:20  ../trivoallan/ADR-0014-work-tracking.md → ../engineering/ADR-0014-work-tracking.md
supersedes to update:
  docs/adr/local/ADR-0024-cooldown.md:8  trivoallan/ADR-0018 → engineering/ADR-0018
```

Until those entries are edited, they match no ADR, so the ADRs they named are
in force again; when they decide a trait the replacing ADR decides too, the
instructions block is skipped. Fix the entries and run `apply` again.

The first line only appears with `--dry-run`. With nothing to do, `apply`
prints the same output as `plan`.

When ADRs are `proposed` in `docs/adr/` after the run (the ones it imported,
and any left from an earlier run), `apply` names the next step on stderr, as
a shell command and as a prompt to give a coding agent. `proposed` ADRs
make neither `plan` nor `check` fail, so the hint says the repository works
with them open. Standard output and the exit code are unchanged.

```
next: 3 proposed ADRs, ruled when you choose: the repository works as it is
  check runs only the decided ADRs. Start with a few:
  from a shell:  claude "$(npx -p @trivoallan/ontrack ontrack review)"
  as a prompt:   Run `npx -p @trivoallan/ontrack ontrack review` and follow its output.
```

Once no ADR is `proposed`, the first line counts the ruled ADRs that remain
`revised` instead, without the `check` line: `next: 2 revised ADRs to rule again`.

Before anything else, `apply` warns on stderr about each track that declares
`"visibility": "private"` while your repository declares `public`, or nothing
(see [File formats](../file-formats/visibility.md)). It still copies the ADRs,
in a dry run too, and standard output and the exit code are unchanged:

```
warning: platform: private track, public repository
```
