---
title: Highlights of 0.13.0
description: What ontrack 0.13.0 brings to adopters, and what they must do after upgrading.
---

**Start a track with one command.** `ontrack init --track` turns the current directory into the skeleton of a track:

```sh
npx -p @trivoallan/ontrack ontrack init --track
```

It writes three things, and keeps what is already there:

| File | What `init` does |
| --- | --- |
| `package.json` | Creates or completes it: the `ontrack-tracks` keyword, and an `ontrack` key with the namespace: the one already declared, or by default the package name without its scope |
| `adr/` | Creates it, empty |
| `README.md` | Writes an install snippet and an empty table of domains |

It writes no convention, CI, release setup or check. `--name` names the package when `package.json` has none, and `--dry-run` writes nothing. The next step, on standard error (in the `next` field with `--json`), shows the frontmatter of a first convention, then how to try the track from a repository next to it with a `file:` install, and when to publish it. The README says the same. See [ontrack init](https://trivoallan.github.io/ontrack/commands/init/) and [Write your own track](https://trivoallan.github.io/ontrack/write-your-own-track/).

`init` without `--track` stops with `E001`: a later version may give `init` alone another use. A directory that is already a track, or whose name or `package.json` does not fit, stops with [`E401` to `E406`](https://trivoallan.github.io/ontrack/error-messages/#init---track) and nothing written. `ontrack --json init --track` prints a document that follows [`schema/init.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/init.schema.json).

**`plan` and `apply` say more about what they leave pending.**

- Under an `undetermined` ADR, a `! ` line names the copy that has no usable `revision:`. When it is yours, the next step is the `apply --confirm` command.
- When they exit with `2`, a last line on standard error says it is not a failure.
- Run in a track's own directory, they say it is a track and how to try it from a repository next to it, instead of offering the public engineering track.

## What you must do

- Nothing: no ADR of yours changes, the instructions block of `AGENTS.md` is the same, and `--json` documents keep their shape.
- **If a script reads `--json` errors, accept the new codes `E401` to `E406`.**

This release ships no ADR for other repositories, and records no new decision of its own. ontrack now imports ontrack-engineering 0.15.0. It revises ADR-0015, ADR-0017, ADR-0020 and ADR-0028, and adds ADR-0029, ADR-0030 and ADR-0031. ontrack ruled them in #386 (track update) and #388 (pipeline and task runner). This release's devex review is [devex.md](https://github.com/trivoallan/ontrack/blob/main/docs/releases/v0.13.0/devex.md).
