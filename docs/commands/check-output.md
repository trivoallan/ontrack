---
title: check output contract
description: The format of what ontrack check prints, a contract.
---

`check` runs each command and reports one line per ADR:

```
unchecked  Record architecture decisions (trivoallan/ADR-0001-record-architecture-decisions)
fail       Commits (trivoallan/ADR-0006-commits)
  adr: docs/adr/trivoallan/ADR-0006-commits.md
  check: echo "scope may not be empty"; exit 1
  | scope may not be empty
pass       Branching (trivoallan/ADR-0009-branching)
1 failed, 1 passed, 1 unchecked
```

- The ADRs read, their status and their supersession are those of `instructions`. An ADR carries a check when it is `accepted`, is not superseded, and has a non-empty `check:` value. A local ADR that supersedes a track's ADR silences its check and may carry its own.
- The command is the rest of the `check:` line. A trailing ` # comment` is removed, and so is one pair of matching quotes around the whole value. Lines below are not part of it: put a longer command in a script.
- Commands run through the shell, from the project root, with your environment, one at a time, in reference order. A failure does not stop the run.
- Each command also gets `ONTRACK_ADR`: the path of its ADR's file, relative to the project root, with forward slashes, the value of the `adr:` line. A script that reads the ruled traits opens that file instead of searching for it.
- Each command also gets `ONTRACK_TRAITS`: one JSON object that merges the decided traits of every ADR in force, as `instructions` reads them, each value parsed as YAML, such as `{"commits":{"tool":"commitlint","scopes":["cli"]}}`. A superseded or `proposed` ADR adds nothing; with no decided trait the value is `{}`. A check reads its rulings there instead of parsing ADR files. A traits block that is not valid YAML stops the run before any command, with `E210`.
- Each command gets `npm_config_loglevel=warn`, unless your environment already sets that variable: npm 12 prints `npm notice run` lines on every `npx` call, which would bury the line a failed check prints. npm's warnings and errors still show.
- `pass`: the command exited with `0`. `fail`: anything else, including a program that is not installed. `unchecked`: the ADR carries decided traits and no `check:`, or its command exited with `78`, the code reserved for a command that has nothing to verify (a tool the decision does not use, for instance). Like a pass, its output is not printed.
- A `fail` line is followed by the ADR's path, the command, and the command's standard output then standard error, each line after `  | `. The output of a passing command is not printed.
- Lines are sorted by reference. The last line counts each status, and is the only line when there is nothing to report.
- Conflicting traits are an error, as in `instructions`, and no command runs.
- `check` exits with `2` when at least one check failed, `0` otherwise, `1` on an error. `unchecked` ADRs do not change the exit code.
- Only ADRs committed under `docs/adr/` are read, never `node_modules`. A track's command therefore runs only once `apply` has written it into your copy and your repository holds the ADR as `accepted`. `apply` keeps that line in step with the track, so updating a track can change what runs here: `plan` prints the old and new lines first. Read them as you would an npm install script.

Any change to this format goes through this page first.
