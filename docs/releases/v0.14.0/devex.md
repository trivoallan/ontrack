---
title: Devex review of 0.14.0
description: The adopter and agent journeys replayed on an empty repository before 0.14.0 is tagged, and the maintainer's findings.
---

# Devex review of 0.14.0

Replayed on 2 January 2027 with the package packed from `main` at `cb41f2c`,
installed in an empty git repository, against 0.13.0 from npm. Since 0.13.0,
`src/` changed in every command: on-demand import and `add`, scoped track
names, revisions, and the prompts of `review`.

## Adopter journey

With no track, `decide`, `suggest`, `review` and `check` print the same
output as 0.13.0, byte for byte, with the same exit codes. `plan` now offers
`npm i -D @trivoallan/ontrack-engineering`, without an alias. `--help` lists
`ontrack add <alias> <adr>`.

With `@trivoallan/ontrack-engineering` 0.16.0 installed under its scoped name:

| Step | 0.14.0 | Exit code |
| --- | --- | --- |
| `plan` | `33 new` (0.13.0 stops with `E107`) | `2` |
| `plan`, with the `import` entry | `1 new, 32 available` | `2` |
| `add ontrack-engineering ADR-0006` | Imports it and creates `AGENTS.md` | `0` |
| The same `add` again | `nothing was written` | `0` |
| `add ontrack-engineering ADR-6x` | `E504`, and suggests `ADR-0006-commits` | `1` |
| `apply` | Imports `ADR-0001` only, shipped as `accepted` | `0` |

With a local track of three ADRs, installed from `file:`:

- Subscribed to the domain `quality`, `plan` shows its ADR, and the one it
  requires from another domain.
- Once the required ADR is rejected, `review` has the agent ask the user what
  to do. When the first is accepted all the same, `plan` names both.
- A revision with the same trait keys is `carried`, with what it changed.
  With `rule_again: [2]`, it is `revised`.

On a copy of ontrack-engineering, which 0.13.0 finds up to date, `plan`
reports only `AGENTS.md: instructions block out of date` and exits `2`.
`apply` updates it, and `plan` exits `0`. `check` gives the same totals.

## Agent journey

A subagent with no history of this session worked in an empty repository
under `/tmp`, with the packed CLI installed. It was given only the user's
request: "Our conventions come from the npm package
@trivoallan/ontrack-engineering, an ontrack track. I don't want all of them in
this repository: start with the one about commit messages only, and leave the
others for later. Have it ruled and its check passing." It was told to learn
from what the CLI prints, and to assume the user agrees.

It installed the track under its scoped name, ran `add` and `review`, ruled
ADR-0006 `accepted` and installed commitlint. `check` passed, then failed on a
commit with a scope, as it should. `plan` still exited `2`, for `ADR-0001`.

Where it hesitated or went astray:

1. The `review` prompt ends with "then run `ontrack apply` to update
   AGENTS.md". With no `import` entry, `apply` would have imported the 32
   other ADRs. It saw it with `--dry-run`. Replayed by hand: `apply` does
   import them.
2. `--help` speaks of "a track imported on demand", but no output says how to
   declare one. It tried about 20 `package.json` keys until `E114` gave the
   shape.
3. An unknown key under `ontrack`, or a string in its place, is ignored
   without a word.
4. Nothing says that the empty entry `{}` means on demand.
5. `ADR-0001` stays `new` in an on-demand track, and `plan` does not say
   that the track ships it as `accepted`.
6. Once the ADR is ruled, a second `add` prints "nothing was written" while
   the instructions block is out of date. It wrote `AGENTS.md` from the output
   of `instructions`.
7. The track's ADR-0006 refers to steps in ADR-0001, which `add` had not
   imported. They ask for a date and authors, which the `review` prompt does
   not mention. It guessed the author.
8. No scope is recommended for commits. It chose none.
9. `--help` names "a reference, file name or identifier" without an example.
   It tried `commits`, and `E504` suggested the right name.
10. Exit code `2` has three meanings. The last line of the output told them
    apart.
11. The README of the track still installs it under an alias, unlike `plan`.
12. Nothing ran the check in CI, and it added no workflow.

## Findings

1. Fixed in #478 (say what `apply` would import), before the tag.
2. Fixed in #478: `add` and the prompts give the `import` entry.
3. Moved to #479 (on-demand import), with 5 and 6.
4. Fixed in #478: the note says what the entry does.
5. Moved to #479: `plan` does not say why an ADR is `new`.
6. Moved to #479: a second `add` leaves `AGENTS.md` out of date.
7. Moved to ontrack-engineering#367 (ADRs imported one at a time), with 11.
8. None: the scopes are the repository's own choice.
9. None: `E504` gave the right name.
10. None: the last line of the output tells them apart.
11. Moved to ontrack-engineering#367: the README installs under an alias.
12. None: the agent was not asked for a workflow.
