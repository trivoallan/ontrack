---
title: Commands
description: Every ontrack command, with what it reads and writes, and the exit codes they share.
---

ontrack has nine commands. Only `apply` and `add` write to a repository, and `init` to a new track.

| Command | What it does | Writes |
| --- | --- | --- |
| [`add`](commands/add.md) | Imports one ADR of a track, with those it requires, and updates `AGENTS.md` | `docs/adr/`, `AGENTS.md` |
| [`apply`](commands/apply.mdx) | Imports the ADRs and updates `AGENTS.md`, as `plan` reports | `docs/adr/`, `AGENTS.md` |
| [`check`](commands/check.mdx) | Runs the check command of each decided ADR | Nothing itself |
| [`decide`](commands/decide.md) | Prints a prompt asking a coding agent to record a new decision with you | Nothing |
| [`init`](commands/init.md) | Turns the current directory into the skeleton of a track | `package.json`, `adr/`, `README.md` |
| [`instructions`](commands/instructions.mdx) | Prints the instructions block of `AGENTS.md` | Nothing |
| [`plan`](commands/plan.mdx) | Shows what importing the tracks would change | Nothing |
| [`review`](commands/review.md) | Prints a prompt asking a coding agent to import the new ADRs and rule on them | Nothing |
| [`suggest`](commands/suggest.md) | Prints a prompt asking a coding agent to find the decisions the repository never recorded | Nothing |

The files these commands read and write are described in
[File formats](file-formats.md).

Every command accepts `-h`, `--help` and `-v`, `--version`.

Every command ontrack prints, in its prompts, in the next step of `apply`,
in its errors and in the instructions block, names the package:
`npx -p @trivoallan/ontrack ontrack`. A bare `npx ontrack` would download and
run the unrelated `ontrack` package where the repository does not install
ontrack, and one form spares an agent wondering whether two forms differ.
Only the ontrack repository itself prints `npx ontrack`, to run its own bin;
the prompt examples on these pages show that short form.

The page of each command says what it does and what it prints. The exact
format of each output is a contract, on a page of its own when it is long:
scripts, CI jobs and agents rely on it, and it changes in these pages before
it changes in the code.

## Exit codes

Every command shares the same exit codes.

| Code | Meaning |
| --- | --- |
| `0` | Nothing to do |
| `2` | Changes pending, or a check failed |
| `1` | Error (unknown command, unreadable track…) |

A CI job can detect an out-of-date repository on `2` without parsing the
output.

The meaning of `2` depends on the command, so a script reads it with the
command it ran:

| Command | `2` means | A failure |
| --- | --- | --- |
| `check` | At least one check failed | Yes |
| `review`, `decide`, `suggest` | A prompt was printed, to follow | No |
| `plan`, `apply`, `add` | Something is pending, for a person or for `apply` | No |

On `1`, standard error holds one line that starts with `ontrack[E<nnn>]:`.
The code between the brackets is a contract, like the exit codes: it names the
same failure from one version to the next, whatever the sentence after it
becomes. [Error messages](error-messages.md) lists every code.

Every error a command prints on `1` is listed, with what to do about it, in
[Error messages](error-messages.md).
