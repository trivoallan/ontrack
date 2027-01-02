---
title: Revise a convention
description: Change a convention in your track, and take each repository that ruled on it through ruling again.
---

This guide shows how to change a convention in a track you maintain, then how
a repository that ruled on the earlier version takes its ruling again.

It follows [Write your own track](write-your-own-track.md) and uses the
same names: the track `@acme/platform`, whose namespace is `platform`.

## In the track

### 1. Change the convention

Edit the ADR: its text, its recommendation, or its trait keys. Leave the
status `proposed` and the trait values empty, as for any shipped convention.

### 2. Raise the revision

Add one to `revision` in the ADR's frontmatter:

```yaml
revision: 2
```

This is what tells a repository that the convention moved. Raise it only when the convention itself moves, so that a repository is never asked
to rule again on a fixed typo.

When the revision adds, removes or renames no trait key, a repository that
accepted the convention does not rule again, unless you ask for it in step 3.
`apply` carries its ruling over, and moves only the revision, the check and the
instructions.

### 3. Ask for a new ruling, when one is needed

List the revision under `rule_again` when no trait key changes, and a ruling
taken before may no longer hold:

```yaml
revision: 2
rule_again: [2]
```

- **List it** when you recommend another value, or when a reason or a
  condition behind the recommendation changed.
- **Do not list it** for a clearer text, a new example, or a change that
  confirms the recommendation. Each repository would rule again for nothing.
- **No need to list it** when a trait key is added, removed or renamed: the
  repository rules again anyway.

Keep the earlier entries: a repository may jump over several revisions. Say
what changed in a [`Revision <N>:` item](file-formats/status-and-revision.md#what-changed-at-each-revision),
which the agent reads before it proposes the new ruling.

### 4. Publish

Commit and push the track, the way you publish any other change to it.

## In each repository

### 5. Update the track

```bash
npm i -D @acme/platform@latest
```

For a track installed under an alias, write
`<alias>@npm:@acme/platform@latest`. Below 1.0, `npm update` stops at
the minor version already installed, without a word.

`plan` reads the track as it is installed. Until this step, the repository
cannot see the revision.

### 6. See what moved

```bash
npx -p @trivoallan/ontrack ontrack plan
```

```
platform: 1 revised, 0 unchanged
  revised       ADR-0001-commits (revision 1 → 2)
```

`plan` exits with `2`. The ruling the repository made on revision 1 stands
until it is taken again: `AGENTS.md` still carries it.

When the repository accepted the convention and revision 2 keeps its trait
keys without asking for a new ruling, the line reads `carried` instead, followed by what the track says of the
revision. Run
`npx -p @trivoallan/ontrack ontrack apply`: it moves the copy's `revision:`,
and the `check:` and `instructions:` lines, and keeps the ruling. Skip step
7, unless you want to take that ruling again: then run `review` with the
ADR's name before `apply`.

No `apply` step comes next. `apply` does not write to a `revised` ADR, so
there is nothing for it to do until the convention is ruled again. The agent
runs it at the end of the next step.

### 7. Rule again

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review)"
```

The agent reads the repository's copy and the track's, keeps your ruling
where the convention did not move, and proposes one where it did. It writes
nothing until you agree. This needs a version of ontrack later than 0.3.0.

Once you agree, the agent replaces the repository's copy with the track's,
which carries the new revision, writes the ruling in it, and runs
`npx -p @trivoallan/ontrack ontrack apply` to update `AGENTS.md`.

`ontrack apply` alone never does this. It does not write to a `revised` ADR:
a person rules.

When one of your decisions supersedes the convention, there is nothing to rule
again. `plan` names the decision on a `reread` line, and the agent compares it
with the revision. Keep it, or change it with a new decision: either way, the
superseded copy takes the new revision.

### 8. Check, then commit

```bash
npx -p @trivoallan/ontrack ontrack plan
```

```
platform: 1 unchanged
```

`plan` exits with `0`. Commit the lockfile, the ADR and `AGENTS.md`
together.

## Other changes to a track

| You | The repository sees in `plan` | What it does |
| --- | --- | --- |
| Add a convention | `new`, or `available` in a track [imported on demand](file-formats/on-demand-import.md), unless the repository subscribes to its domain or an ADR it selected requires it | Rules it with `review`, whose prompt has the agent run `npx -p @trivoallan/ontrack ontrack apply` first. Selects an `available` one with [`add`](commands/add.md) |
| Change the `check` line only | `check` | `npx -p @trivoallan/ontrack ontrack apply` copies the new line |
| Change the instructions only | `instructions` | `npx -p @trivoallan/ontrack ontrack apply` copies them |
| Add an ADR under `requires:` | That ADR as `new`, when a repository that [imports on demand](file-formats/on-demand-import.md#required-adrs) selected the ADR you change and does not hold the required one | `npx -p @trivoallan/ontrack ontrack apply` imports it |
| Remove a convention | `removed` | `npx -p @trivoallan/ontrack ontrack apply --prune` deletes its copy |

None of these needs a new revision.

## Related

- To have a weekly job try the track's latest release, without anyone
  remembering step 5, see [Run ontrack in CI](run-ontrack-in-ci.md#3-notice-when-the-track-has-moved).
  A ruling carried over does not fail that job, unless the convention's check
  or instructions changed.
- [File formats](file-formats/status-and-revision.md#how-revision-is-compared) says how `plan`
  compares two revisions.
