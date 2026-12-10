---
title: ontrack plan
description: Shows what importing the tracks would change, with its options and its exit code.
---

Shows what importing the tracks would change in the repository. It never
modifies a file and makes no network call.

```bash
npx -p @trivoallan/ontrack ontrack plan
```

Each ADR that is not up to date falls in one category:

| Category | Meaning |
| --- | --- |
| `new` | Not imported yet |
| `revised` | The convention moved upstream; the line ends with `(revision <local> → <upstream>)` |
| `removed` | No longer shipped by the track |
| `undetermined` | No usable `revision:` to compare |
| `unreadable` | No recognizable frontmatter |
| `check` | Up to date, but the track's `check:` line differs from yours |
| `instructions` | Up to date, same `check:` line, but the track's `instructions:` lines differ from yours |

`plan` also reports files to move from a flat `docs/adr/` layout: a track's
ADRs to `docs/adr/<alias>/`, your own to `docs/adr/local/`. It reports the `supersedes:` entries that designate no ADR, the trait keys that ADRs of two tracks declare, the state of the instructions block in `AGENTS.md`
(`missing` or `out of date`), and a private track imported into a repository that is public or does not declare its
[visibility](../file-formats/visibility.md).

**Exit code.** `0` when every ADR is unchanged, or when there is no track at
all. `2` for any other category, a migration, a rename, a `supersedes:` entry that designates no ADR, an instructions block to write, or a private track in a public repository.

**Options.**

| Option | Effect |
| --- | --- |
| `--all` | Lists every ADR, the unchanged ones too, each with your status, then your own ADRs of `docs/adr/local/` |

```bash
npx -p @trivoallan/ontrack ontrack plan --all
```

```
trivoallan: 1 revised, 2 unchanged
  unchanged     accepted    ADR-0005-validation
  revised       accepted    ADR-0006-commits (revision 2 → 3)
  unchanged     rejected    ADR-0013-frontend
local: 1 ADR of this repository
  own           accepted    ADR-0001-a-track-ships-conventions
```

Your own ADRs come after the last track: `local: <n> ADR(s) of this repository`,
then one line per ADR, sorted by file name: two spaces, `own` in the
12-character column, two spaces, its status in a 10-character column (`-`
when it has none), two spaces, and its file name without `.md`, followed by
its title when the name carries no slug. No track ships them, so they never
count as a change.

The exit code is the same with and without `--all`.

## JSON output

`ontrack --json plan` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `tracks` | One entry per track, then one for `local` when your own ADRs have to move: `namespace`, `adrs` (every ADR of the track, the unchanged ones too), `rename` (`{ "from", "to" }`, two folders, or `null`), `migration` (the files to move), `visibility` (`public`, `private`, or `null` when the track declares none) |
| `own` | Your own ADRs, those of `docs/adr/local/` that no track ships, sorted by reference, each [an ADR of the repository](json-output.md#an-adr-of-the-repository) |
| `unresolved` | One entry per `supersedes:` entry that designates no ADR: `ref` (the ADR that holds it), `name` (the entry, as written) |
| `unknownStatus` | One entry per ADR whose status is not `proposed`, `accepted` or `rejected`: `ref` (the ADR), `status` (as written, or `null` when it has none) |
| `shared` | One entry per trait key that ADRs of more than one track declare, sorted by key: `key` (dotted), `refs` (the ADRs, sorted). A warning: it does not change `pending` |
| `agents` | The [lines about `AGENTS.md`](../error-messages.md#lines-about-agentsmd), as the text prints them |
| `visibility` | Your repository's visibility, as the `ontrack` key of its `package.json` declares it: `public`, `private`, or `null` |
| `pending` | `true` when the exit code is `2` |

`--all` changes nothing: the document always holds every ADR. With no track,
`tracks` is empty.
