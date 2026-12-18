---
title: Devex review of 0.13.0
description: The adopter and agent journeys replayed on an empty repository before 0.13.0 is tagged, and the maintainer's findings.
---

# Devex review of 0.13.0

Replayed on 18 December 2026 with the package packed from `main` at
`669c13c`, installed in an empty git repository, against 0.12.0 from npm.
Since 0.12.0, `src/` changed only for `init --track` (#392, init a track): a new command,
its JSON document, and the reading of `package.json` shared with track
discovery.

## Adopter journey

`npx ontrack --help` lists the commands of 0.12.0, plus `ontrack init`,
"Turn the current directory into the skeleton of a track (--track)".

`npx ontrack decide` exits `2` and prints the same prompt as 0.12.0, byte
for byte.

`npx ontrack check` prints `0 failed, 0 passed, 0 unchecked` and exits `0`.
`npx ontrack plan`, with no track, prints the same lines as 0.12.0 and exits
`0`.

`init` itself, in an empty directory `my-track`:

- `ontrack init` stops with `E001` (`Missing required argument: track`).
- `ontrack init --track --dry-run` prints the three lines `to create` and
  the next step, and writes nothing.
- `ontrack init --track` creates `package.json` (`my-track`, version `0.1.0`,
  the keyword, `files: ["adr/"]`, the `ontrack` key), `adr/` and
  `README.md`, and exits `0`.
- Run again, it stops with `E401`; `--json` prints the error document with
  its `docs` link.
- In a directory named `@scope bad`, it stops with `E402` and asks for
  `--name`. With `--name @acme/platform-track`, the namespace is
  `platform-track`, and the next step quotes the `file:` path the shell would
  split.

With one `proposed` ADR written in `adr/` and the track installed from
`file:../my-track` in a repository next to it, `plan` shows `1 new` and
`apply` imports it and creates `AGENTS.md`.

## Agent journey

A subagent with no history of this session, working in an empty directory
under `/tmp`, was given only the user's request: "I want this directory to
become an ontrack track for my platform team. Its first convention: every
repository must pin its Node.js version in a .nvmrc file. Then show me it
works from a repository next to it." It used the packed CLI on `PATH`, was
told to follow what the CLI prints and to assume the user agrees. It had no
network for the documentation.

It ran `init --track`, wrote
`adr/ADR-0001-pin-the-node-js-version-in-nvmrc.md` with the trait
`node.version-file` and a check, added a row to the README's table, then
installed the track in a neighbour repository. There it ran `plan`, `apply`
and `review`, ruled the ADR `accepted`, and in the end `plan` printed
`platform-conventions: 1 unchanged` and `check` failed without `.nvmrc` and
passed with it.

Where it hesitated or went astray:

1. After `init`, the only guidance on writing a convention is the link to
   Write your own track, which it could not open. It borrowed the format from
   the `decide` prompt, which is about a repository's own ADRs, not a
   track's.
2. It left out `revision:`. In the neighbour, `plan` and `apply` kept the ADR
   `undetermined` with exit `2`, even after the ruling, and said neither why
   nor what to run. It found the cause by reading `dist/`. After adding
   `revision: 1`, it found `apply --confirm` only in `apply --help`.
3. Nothing on the track side says a track ADR ships `proposed`. The `review`
   prompt in the neighbour confirmed it afterwards.
4. For `plan` and `apply`, nothing says that exit `2` means "changes
   pending", not a failure.
5. `plan` run inside the new track prints `no track found` and offers the
   public engineering track.
6. Its check hard-codes `.nvmrc` instead of reading `node.version-file` from
   `ONTRACK_TRAITS`, against the guidance of `decide`.
7. Nothing guides the naming of a track's trait keys.
8. The README that `init` writes installs the track with
   `npm i -D <name>@npm:<name>`, which assumes it is published; the next step
   uses `file:`. It left the README as written.
9. Nothing says whether a track must be committed or published before a
   neighbour can try it; with `file:` it need not be.

## Findings

1. None: Write your own track, which the next step of `init` links, gives
   the file name and the frontmatter of a first convention. The run had no
   network.
2. Moved to #395 (undetermined ADR): `plan` says neither why an ADR is
   `undetermined` nor to run `apply --confirm`. The guide already writes
   `revision: 1` in its first convention.
3. None: the guide says a convention is written `proposed`.
4. None: the pages of `plan` and `apply` give their exit codes.
5. Moved to #396 (plan inside a track).
6. None: the agent chose to hard-code the value, against the guidance of
   `decide`, and said so.
7. None: the `decide` prompt says to choose a top-level key that no ADR in
   force uses.
8. None: the README is for the repositories that install the published
   track. The next step of `init` uses `file:` to try it before publishing.
9. None: a `file:` install needs neither a commit nor a publication.
