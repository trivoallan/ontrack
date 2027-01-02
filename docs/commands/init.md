---
title: ontrack init
description: Turns the current directory into the skeleton of a track - its ontrack key, adr/ and a README.
---

Turns the current directory into the skeleton of a track, and nothing more.
Run it once, in the directory of a new track. The guide
[Write your own track](../write-your-own-track.md) starts with it.

```bash
npx -p @trivoallan/ontrack ontrack init --track
```

The option `--track` is required: a later version may give `init` alone another use.

| Option | Effect |
| --- | --- |
| `--name <name>` | The package name, when `package.json` has none. By default, the name of the directory |
| `--dry-run` | Print what `init` would do, and write nothing |

It writes three things, and keeps what is already there:

| File | What `init` does |
| --- | --- |
| `package.json` | Creates it, or completes it. Adds `ontrack-tracks` to `keywords`, and an `ontrack` key with `adr: "adr"` and the namespace, the package name without its scope. Lists `adr/` under `files` when the file is new or already has that list |
| `adr/` | Creates it, empty: your conventions go there |
| `README.md` | Writes it when there is none. It says how to install the track from npm, and how to try it from `file:` before publishing. It ends with an empty table of domains for the [track catalogue](../find-a-track.md) |

It writes no convention, no CI, no release setup and no check command. Those
are your track's own decisions. Your track can rule them by importing a track
such as [ontrack-engineering](../ontrack-engineering.mdx).

```text
package.json: created
adr/: created
README.md: created
```

The next step follows on standard error. It shows a first convention to save as
is, the same as in [Write your own track](../write-your-own-track.md#2-write-a-first-convention),
and explains it:

- `traits` holds what each repository chooses. A convention with nothing to
  choose needs none.
- A recommended value goes under `## Decision`. The key stays empty in the
  frontmatter.
- `check` is an optional frontmatter key. The command runs in a shell at the root
  of each repository that accepted the ADR. It reads what the repository ruled
  from `ONTRACK_TRAITS`, here `{"commits":{"tool":"commitlint"}}`.

Then it says to
install the track from a repository next to it and run `plan`. A `file:`
install needs no commit and no publish. Publish the track before other
repositories install it from npm.

**Exit code.** `0`. It is `1`, with nothing written, when the directory is
already a track, or when its name or its `package.json` does not fit:
[`E401` to `E406`](../error-messages.md#init---track).

## JSON output

`ontrack --json init --track` prints one document, which follows the rules of
[JSON output](json-output.md). Its keys are those of
[`schema/init.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/init.schema.json).
