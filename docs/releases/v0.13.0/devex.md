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

## Since the replay

Replayed again on 18 December 2026 with the package packed from `main` at
`7db9159`. Since `669c13c`, `src/` changed in `init`, `plan` and `apply`
for findings 1 to 9 (#398, exit 2 and a track's own directory; #399, from
`file:` to published; #400, a first convention).

The adopter journey, in the same empty directory `my-track`:

- `init --track` prints the frontmatter of a first convention, one line per
  key, the `file:` install and the guide that says how to publish. The
  README gains "Try it before publishing".
- `plan` in the track prints `no track found`, then says the directory is
  the track `my-track`, with the `file:` install.
- With a convention that has no `revision:`, `apply` in the neighbour
  prints `! the track's copy has no usable revision` and ends with
  `exit code 2: ... this is not a failure`.
- Once the track adds `revision: 1`, `plan` prints `! your copy has no
  revision` and the next step `apply --confirm ADR-0001-commits`. `apply
  --confirm` confirms it, and `plan` exits `0`.

The agent journey, from a new subagent with the same request and the same
limits, in a new directory. It did not read ontrack's code. It wrote
`revision: 1` and `status: proposed` from the first time, and a check in
`node -e` that reads `ONTRACK_TRAITS`. In the neighbour, `plan`, `apply`
and `review` went through with no `undetermined` ADR. `check` failed
without `.nvmrc`, failed on a different version, and passed on `22`.

Where it hesitated or went astray:

10. The template shows only `<domain>: <key>:`. It made up the trait
    `node.version`.
11. `init` says to leave the values empty, while `review` speaks of the
    values the track recommends. It could not tell whether a track
    recommends one, nor where.
12. It guessed that `check:` goes in the frontmatter, the shell and the
    directory it runs in, and the shape of `ONTRACK_TRAITS`.
13. The `review` prompt does not list the statuses. It guessed `accepted`.
14. The `review` prompt does not say under which heading the reason of a
    ruling goes. It made up `## Ruling`.
15. A failing `check` exits `2`, like a prompt, and says nothing of it.
16. After it edited the imported ADR to rule it, `plan` said `1
    unchanged`. Nothing says that `apply` keeps the ruling.
17. It had no user: it stood in for one and skipped the follow-up list of
    the `review` prompt.
18. It could not open the guides, with no network.
19. `AGENTS.md` and the next steps print `npx -p @trivoallan/ontrack`,
    which needs the network.
20. `find -type f` hid the empty `adr/`: its own mistake.
21. Its neighbour repository was new and empty, so the review never
    observed a practice.

## Findings

1. Moved to #395 (track-side guidance from the CLI), with 2, 3, 6 and 7.
2. Moved to #395: `plan` says neither why an ADR is `undetermined` nor to
   run `apply --confirm`.
3. Moved to #395.
4. Moved to #396 (exit 2 of `plan` and `apply`, `plan` inside a track),
   with 5.
5. Moved to #396.
6. Moved to #395: the track-side guidance does not say a check reads
   `ONTRACK_TRAITS`.
7. Moved to #395.
8. Moved to #397 (from `file:` to published), with 9.
9. Moved to #397.
10. Moved to #401 (recommended values and a worked check), with 11 and 12.
11. Moved to #401.
12. Moved to #401.
13. Moved to #402 (statuses, ruling, exit code of check), with 14 to 16.
14. Moved to #402.
15. Moved to #402.
16. Moved to #402.
17. None: the run was told to assume the user agrees.
18. None: the run had no network.
19. None: `npx -p` runs ontrack before it is installed (0.11.0).
20. None: not the CLI.
21. None: the run chose a new repository.
