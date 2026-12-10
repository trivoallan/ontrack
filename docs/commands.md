---
title: Commands
description: Every ontrack command, with what it reads and writes, and the exit codes they share.
---

ontrack has seven commands. Only `apply` writes to the repository.

| Command | What it does | Writes |
| --- | --- | --- |
| [`apply`](commands/apply.md) | Imports the ADRs and updates `AGENTS.md`, as `plan` reports | `docs/adr/`, `AGENTS.md` |
| [`check`](commands/check.md) | Runs the check command of each decided ADR | Nothing itself |
| [`decide`](commands/decide.md) | Prints a prompt asking a coding agent to record a new decision with you | Nothing |
| [`instructions`](commands/instructions.md) | Prints the decided traits as the instructions block of `AGENTS.md` | Nothing |
| [`plan`](commands/plan.md) | Shows what importing the tracks would change | Nothing |
| [`review`](commands/review.md) | Prints a prompt asking a coding agent to import the new ADRs and rule on them | Nothing |
| [`suggest`](commands/suggest.md) | Prints a prompt asking a coding agent to find the decisions the repository never recorded | Nothing |

The files these commands read and write are described in
[File formats](file-formats.md).

Every command accepts `-h`, `--help` and `-v`, `--version`.

The commands ontrack prints, in the next step of `apply` and the `review`
prompts, say `npx ontrack`. When the project does not install ontrack (there
is no `node_modules/.bin/ontrack`), they say `npx -p @trivoallan/ontrack ontrack`
instead: there, `npx ontrack` would download and run the unrelated `ontrack`
package from the registry. The instructions block always says
`npx -p @trivoallan/ontrack ontrack`, since agents read `AGENTS.md` in
checkouts where nothing is installed yet. It ends its first paragraph with a
sentence saying that the prompts may print the short form, which runs the
same command.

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

On `1`, standard error holds one line that starts with `ontrack[E<nnn>]:`.
The code between the brackets is a contract, like the exit codes: it names the
same failure from one version to the next, whatever the sentence after it
becomes. [Error messages](error-messages.md) lists every code.

Every error a command prints on `1` is listed, with what to do about it, in
[Error messages](error-messages.md).
