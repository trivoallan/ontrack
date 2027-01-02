---
title: Introduction and Goals
---

# Introduction and Goals

ontrack is a command-line tool that imports shared architecture decision
records (ADRs) into a repository. The ADRs come from *tracks*: npm
dependencies whose `package.json` carries an `ontrack` key. Each ADR carries a
convention and recommends its values; the repository rules on it in its own
copy, and ontrack writes the rulings to `AGENTS.md` so that coding agents
follow them. The
[documentation site](../../index.mdx) is the user's guide;
this document describes how the tool is built.

## Requirements overview

Behaviour is specified per capability under
[`openspec/specs/`](https://github.com/trivoallan/ontrack/tree/main/openspec/specs),
one directory per capability. This document links to those specifications
and does not repeat them.

| Command | What it is for | Specification |
| --- | --- | --- |
| `ontrack plan` | say what importing the tracks would change, without writing | [plan](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/plan/spec.md), [tracks](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/tracks/spec.md), [adr-revision](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/adr-revision/spec.md) |
| `ontrack apply` | do what `plan` reports, and keep the instructions block of `AGENTS.md` current | [apply](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/apply/spec.md), [agents-file](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/agents-file/spec.md) |
| `ontrack add` | import one ADR of a track, and update the instructions block | [add](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/add/spec.md) |
| `ontrack instructions` | print the instructions block: the commands to run, the decided traits and their instructions, and the conventions not yet decided | [instructions](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/instructions/spec.md) |
| `ontrack review` | print a prompt asking a coding agent to rule proposed ADRs, or to supersede an accepted one | [review](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/review/spec.md) |
| `ontrack suggest` | print a prompt asking a coding agent to find the decisions the repository never recorded, once, when it adopts ontrack | [suggest](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/suggest/spec.md) |
| `ontrack decide` | print a prompt asking a coding agent to record, with the user, a new decision of the repository | [decide](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/decide/spec.md) |
| `ontrack check` | run the check command each decided ADR declares | [`ontrack check`](../../commands/check.mdx) |

The entry point and the exit codes every command shares are specified in
[cli](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/cli/spec.md).

## Quality goals

| Priority | Goal | Statement |
| --- | --- | --- |
| 1 | No silent overwrite of a ruled ADR | No ontrack command changes a ruling. In an ADR the repository already holds, `apply` changes only the lines the track owns. These are `check:` and `instructions:`, and `revision:` when it carries a ruling over or is given `--confirm`. Only `--prune` deletes an ADR, ruled or not, once its track no longer ships it. |
| 2 | Repeatable imports | Running `ontrack apply` a second time on an unchanged repository writes no file and prints what `ontrack plan` prints. |
| 3 | Few dependencies | The installed package has three runtime dependencies, `yargs`, `zod` and `yaml`, and no command makes a network call. |

[Quality Requirements](10-quality-requirements.md) turns each goal into
scenarios.

## Stakeholders

| Who | What they expect from ontrack |
| --- | --- |
| Repository maintainer | to see which shared ADRs are new or need a ruling again, to import them in one command, and to rely on an exit code in CI |
| Track author | that a track is a plain npm package with an `ontrack` key, and that raising an ADR's `revision:` reaches every repository that installs the new release, as a ruling to take again or one carried over |
| Coding agent | to read the repository's instructions in `AGENTS.md`, and to receive a prompt that says how to propose a ruling |
