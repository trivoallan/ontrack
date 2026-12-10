---
title: Devex review of 0.11.0
description: The adopter and agent journeys replayed on an empty repository before 0.11.0 is tagged, and the maintainer's findings.
---

# Devex review of 0.11.0

Replayed on 10 December 2026 with the package packed from `main` at
`f637fdf`, installed in an empty git repository, against 0.10.0 from npm.

## Adopter journey

`npx ontrack --help` lists the seven commands.

`npx ontrack decide` exits `2` and prints a 17-line prompt. Compared with
0.10.0:

- every command it names takes the canonical form,
  `npx -p @trivoallan/ontrack ontrack …` (#350);
- with no ADR, it gives the file name, the slug and the frontmatter keys
  inline, instead of "A decision one of them covers is already recorded"
  (#336, #342, #345);
- step 7 asks for the title under `title:`, says an ADR with no check is
  fine, and names the language of the ADR (#335, #346, #354);
- it ends by saying that exit code `2` is not a failure (#337).

`npx ontrack check` prints `0 failed, 0 passed, 0 unchecked` and exits `0`,
as in 0.10.0.

`npx ontrack plan`, with no track, offers one as optional instead of as the
next step, under its full alias (#343):

```text
no track found
optional: a track can rule conventions for this repository, for instance the public engineering track
  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering
```

With the package installed, the canonical form runs the local copy: no
download.

## Agent journey

A fresh subagent, given only the user's request ("We write our commit
messages following Conventional Commits. Record that decision.") and told to
follow `npx ontrack decide`, wrote
`docs/adr/local/ADR-0001-write-commit-messages-following-conventional-commits.md`
with traits, a check and three instructions, ran `apply`, which wrote
`AGENTS.md`, then `check`: `0 failed, 1 passed, 0 unchecked`.

Where it hesitated or went astray:

1. It could not read the frontmatter page behind the link and guessed the
   shape of `traits`, `check` and `instructions` from the prose. `apply` and
   `check` accepted its guesses.
2. It invented the trait keys `commits.convention`: with no track, nothing
   names them.
3. Its check exempts the first commit by hard-coding its hash, and passes only
   because no commit follows it yet. The prompt gives no guidance on a check
   that existing history would fail.
4. It ran `npx ontrack apply` rather than the canonical form the prompt
   printed, since both run the local copy.

## Findings

Drafted by Claude at the maintainer's request. Numbers refer to the agent
journey.

1. None: since #345 the prompt gives each key's shape, and the guesses held.
2. None: with no track, the keys are the repository's to choose.
3. Moved to #356.
4. None: both forms run the same local copy.
