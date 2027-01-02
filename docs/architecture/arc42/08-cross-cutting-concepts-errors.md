---
title: Errors and exit codes
---

# Errors and exit codes

A cross-cutting concept of section 8, [Cross-cutting Concepts](08-cross-cutting-concepts.md).

Every command returns one of three codes: `0` nothing to do, `2` something
is pending or a check failed, `1` error. A module reports an error by throwing an `Error`
whose message names what is wrong (a dependency that is not installed, a
field of an `ontrack` key, a file that already exists). Nothing catches it
on the way up except `main`, which prints `ontrack: <message>` on standard
error and returns `1`. A handler returns `0` or `2` and never calls
`process.exit`. Specified in
[cli](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/cli/spec.md).

One step is allowed to fail without failing the command: the instructions block. A
trait conflict, traits that are not valid YAML or malformed markers skip that
step, are reported on a line of the output, and leave the ADR actions
untouched. Specified in
[agents-file](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/agents-file/spec.md).
