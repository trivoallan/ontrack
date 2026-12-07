---
title: plan output with --all
description: The ADR lines ontrack plan prints with --all, a contract.
---

`plan --all` lists every ADR, the unchanged ones too. The other lines are in
the [plan output contract](plan-output.md).

- With `--all`, the unchanged ADRs get a line too, so every ADR has one, sorted by name whatever its category. Each ADR line then carries a status between the category and the name: the category in its 12-character column, two spaces, the verdict in a 10-character column, two spaces, then the name and the rest of the line as above. The summary line, the `- ` and `+ ` lines, the migration lines and the exit code do not change.
- The status is the `status:` of your copy, never the track's: the first `status:` line at column zero in its frontmatter, without a trailing `# comment`. It is `-` when you have no copy yet (a `new` ADR), when the copy has no recognizable frontmatter, or when it states no status.

Any change to this format goes through this page first.
