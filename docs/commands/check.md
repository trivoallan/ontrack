---
title: ontrack check
description: Runs the check command of each decided ADR, with its statuses and its exit code.
---

Runs the check command of each decided ADR and reports one line per ADR.
ontrack judges nothing itself: an ADR names the command that does, in the
`check:` key of its frontmatter.

```bash
npx -p @trivoallan/ontrack ontrack check
```

The `check:` key is a top-level key of the ADR's frontmatter:

```yaml
---
adr: ADR-0006
title: Commits
status: accepted
check: npx commitlint --from origin/main
traits:
  commits:
    scopes: [api, cli, docs]
    tool: commitlint
---
```

| Status | Meaning |
| --- | --- |
| `pass` | The command exited with `0` |
| `fail` | The command exited with anything else, including a program that is not installed |
| `unchecked` | The ADR has decided traits and no `check:`, or its command exited with `78` |

- An ADR carries a check when it is `accepted`, is not superseded, and has a
  non-empty `check:` value.
- Commands run through the shell, from the project root, with your
  environment, one at a time. A failure does not stop the run.
- Each command gets `ONTRACK_ADR`: the path of its ADR's file, relative to
  the project root, and `ONTRACK_TRAITS`: the decided traits of every ADR in
  force, merged into one JSON object, `{}` when none is decided. A traits
  block that is not valid YAML stops the run with
  [`E210`](../error-messages.md#e210). It also gets `npm_config_loglevel=warn`, unless you set
  that variable yourself, so that the notices of `npx` stay out of a failure.
- Only ADRs committed under `docs/adr/` are read, never `node_modules`. A
  track's command runs only once `apply` has written it into your copy and
  your repository holds the ADR as `accepted`.

**Exit code.** `2` when at least one check failed, `0` otherwise, `1` on an
error. `unchecked` ADRs do not change it.

## JSON output

`ontrack --json check` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `results` | One entry per ADR checked: the ADR of the repository, then `check` (the command, or `null`), `result` (`pass`, `fail` or `unchecked`) and `output` (the lines a failed command printed) |
| `counts` | `{ "fail", "pass", "unchecked" }` |
