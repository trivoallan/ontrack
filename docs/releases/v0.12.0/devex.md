---
title: Devex review of 0.12.0
description: The adopter and agent journeys replayed on an empty repository before 0.12.0 is tagged, and the maintainer's findings.
---

# Devex review of 0.12.0

Replayed on 10 December 2026 with the package packed from `main` at
`eda2652`, installed in an empty git repository, against 0.11.0 from npm.
Since 0.11.0, `src/` changed in `check` (`ONTRACK_TRAITS`, #367) and in the
titles of the JSON Schemas (#363).

## Adopter journey

`npx ontrack --help` lists the seven commands and `--json` as a global
option, as in 0.11.0.

`npx ontrack decide` exits `2` and prints the same 17-line prompt as 0.11.0,
byte for byte.

`npx ontrack check` prints `0 failed, 0 passed, 0 unchecked` and exits `0`,
as in 0.11.0. With one accepted ADR whose check reads the ruling instead of
the file:

```text
check: node -e 'const t = JSON.parse(process.env.ONTRACK_TRAITS); process.exit(t.commits?.tool === "commitlint" ? 0 : 1)'
```

0.12.0 reports `pass`. 0.11.0 reports `fail`: the variable is not set there.

`npx ontrack plan`, with no track, prints the same lines as 0.11.0.
`npx ontrack --json plan` and `npx ontrack plan --json` print the same
document (#363).

## Agent journey

A subagent with no history of this session was given only the user's
request: "We lint our commit messages with commitlint, and every commit must
use one of the scopes api, cli or docs. Record that decision." It was told to
follow `npx -p @trivoallan/ontrack ontrack decide` and to assume the user
agrees. It wrote
`docs/adr/local/ADR-0001-commit-messages-are-linted-by-commitlint-and-scoped-to-api-cli-or-docs.md`
with the traits `commits.tool` and `commits.scopes` and a check, and created
`commitlint.config.js` for the check to read. It then ran `apply`, which
created `AGENTS.md`, and `check`: `0 failed, 1 passed, 0 unchecked`. A
negative test, with a fourth scope added to the config, made the check fail.

The run was not fully blind. It started in the ontrack repository's worktree
and loaded its `AGENTS.md`. It says it knew `ONTRACK_TRAITS` and the keys
`commits.*` from that context, not from the CLI.

Where it hesitated or went astray:

1. It could not read the frontmatter page the prompt links to, because the
   run had no network. It guessed the shape of `traits` and the quoting of
   `check`, and `apply` and `check` accepted both. The prompt names the body's
   sections only in passing, so it chose `Context`, `Decision` and
   `Consequences`.
2. Nothing in the prompt says how to name the top-level trait key. It chose
   `commits`.
3. Its check reads `commitlint.config.js` and hard-codes the scope list. It
   does not read the ruling. The prompt never mentions `ONTRACK_TRAITS`, the
   variable this release adds for that purpose.
4. Faced with "fix them, narrow the check, or record none", it chose to fix,
   and created a tooling file, `commitlint.config.js`. It was unsure the
   prompt meant a fix to go that far.
5. The check verifies the configuration, not that commitlint runs. It said so
   in the ADR's consequences.

## Since the replay

Replayed again on 12 December 2026 with the package packed from `main` at
`d4134ec`, the adopter journey only. Since `eda2652`, `src/` changed in the
prompts of `decide` and `suggest` (#370) and in revisions (#377).

`npx ontrack decide` now ends step 5 with "A check reads the decided traits
from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or
parsing an ADR."

A carried revision, with a local track installed from `file:`, one ADR
accepted with `commits.tool` and `commits.scopes`, then revision 2 changing
only an instruction:

- `plan` prints `platform: 1 carried` with the instruction moved, and exits
  `2`. `--json plan` gives `"category": "carried"`.
- `review` prints that nothing is to review, lists the ADR as carried over,
  and exits `0`.
- `apply` writes `revision: 2` and the new instruction, keeps `accepted` and
  the traits, and updates `AGENTS.md`. `plan` then exits `0`, and `check`
  still passes.

Where it went astray:

6. With the check line written unquoted, as above:
   `check: node -e '...; process.exit(t.commits?.tool ? 0 : 1)'`, the
   frontmatter is not valid YAML (`: ` inside a plain scalar). `check` and
   `apply` still read the line and pass, but `plan` shows the ADR as
   `revised`, not `carried`, and says nothing of why. Quoting the whole line
   makes it `carried`.

The agent journey was not replayed again. #382, merged after this replay, changed `src/` for item 6.

## Findings

1. Fixed in #382, before the tag: step 5 of `decide` and `suggest` now
   says to write `check:` as valid YAML, quoting a value that holds `: `.
2. None: step 5 already says to choose a top-level key that no ADR in
   force uses (#354, 0.11.0), and `commits` follows it.
3. Fixed in #370, before the tag: step 5 of `decide` and `suggest` now
   says a check reads the decided traits from `ONTRACK_TRAITS`.
4. None: the prompt lets the user choose to fix, narrow or record no
   check, and the run was told to assume the user agrees.
5. None: a check verifies what the repository holds, and the ADR says so
   in its consequences.
6. Fixed in #382, before the tag: under an accepted `revised` ADR, `plan`
   prints a `! ` line for a copy that is not valid YAML, and the `review`
   prompts ask to fix the repository's copy first.
