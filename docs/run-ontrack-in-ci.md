---
title: Run ontrack in CI
description: Fail a build when a repository is behind its track or breaks a decision, and get told when the track itself has moved.
---

This guide shows how to run ontrack in a repository's CI. It sets up three
things: a build that fails when the repository is behind the track it has
installed, a build that fails when the work breaks a decision, and a weekly
job that notices when the track has moved.

The examples are GitHub Actions workflows. The commands are the same on any
CI. ontrack exits with `2` when something is pending, which fails a job
without any parsing of its output.

You need ontrack and a track in the repository's `devDependencies`.

## 1. Fail when the repository is behind its track

Add `plan` to the workflow that runs on pull requests:

```yaml
      - run: npm ci
      - run: npx -p @trivoallan/ontrack ontrack plan
```

`plan` fails the job when the installed track ships a convention the
repository has not imported, or has revised one it ruled on. A ruling that is
[carried over](file-formats/status-and-revision.md#how-revision-is-compared)
fails it only when the convention's check or instructions changed. A track that
needs every repository to rule again [asks for it](revise-a-convention.md#3-ask-for-a-new-ruling-when-one-is-needed),
and the job then fails.

The job fails on the pull request that updates the track, and keeps failing
until the conventions are imported and ruled.

## 2. Fail when the work breaks a decision

Add `check` after it:

```yaml
      - run: npx -p @trivoallan/ontrack ontrack check
```

`check` runs the command each accepted ADR names, and fails the job when one
of them does. These commands are yours or your track's: give the job what
they need. A check that reads the commit history, for instance, needs a full
checkout:

```yaml
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
```

## 3. Notice when the track has moved

`plan` reads the track as it is installed. It cannot see a convention revised
upstream until the dependency is updated. Add a second workflow that updates
it in a throwaway checkout, once a week:

```yaml
name: track-updates

on:
  schedule:
    - cron: '0 6 * * 1'
  workflow_dispatch:

permissions:
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      # Each track the repository imports.
      - run: npm i -D @acme/platform@latest
      - run: npx -p @trivoallan/ontrack ontrack plan
```

The job fails when the updated track has something new for the repository.
It changes nothing: the checkout is discarded. The failed run is the notice.
A carried over ruling gives no notice, with the same exception as in step 1:
`plan` lists it in the log, and the job passes.

## 4. Show the drift in the README

A failed weekly run is easy to miss. To show it where maintainers look, put
the badge GitHub draws for that workflow in the README. With the workflow
saved as `.github/workflows/track-updates.yml`:

```markdown
![ontrack](https://github.com/<owner>/<repo>/actions/workflows/track-updates.yml/badge.svg)
```

The badge reads `passing` while every convention of the track, as published,
is ruled, whether accepted or rejected. A ruling that is carried over counts,
with the same exception as in step 1. The badge says nothing about whether the
work follows them: that is `check`, which already fails on pull requests.

It reads `failing` when the track has something for the repository to do. It
also does when the job itself errors, such as when the registry is down: open
the run to tell which.

Name each track in the weekly job as `devDependencies` does. Write one
installed under an alias as `<alias>@npm:<package>@latest`. Do not replace the
install with `npm update`: it ignores a name it does not know, and below 1.0 it stops at the current minor version. In both
cases the badge stays `passing` whatever the track does.

## When a job fails

| Job | It means | Do |
| --- | --- | --- |
| `plan`, on a pull request | The installed track is ahead of the repository | Rule with `review`: its prompt has the agent run `npx -p @trivoallan/ontrack ontrack apply` first when the track ships new conventions |
| `check` | The work breaks a decision | Fix the work, or supersede the decision |
| The weekly job | The track has moved upstream, and there is something to rule on or apply | Follow [Revise a convention](revise-a-convention.md#in-each-repository), from step 5 |

## Related

- [Commands](commands.md) lists the exit codes of each command.
- [Error messages](error-messages.md) says what to do about an error, when a
  job exits with `1`.
- [Require an approval on AGENTS.md](require-an-approval-on-agents-md.md)
  has a named person approve each change to the instructions block before it
  lands.
