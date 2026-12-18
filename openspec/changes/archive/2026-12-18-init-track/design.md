## Context

ontrack reads two things from a track: an `ontrack` key with `adr`, and the directory it names. ADR-0022 adds the `ontrack-tracks` keyword, and ADR-0032 the default namespace. The brainstorm behind #391 chose a minimal skeleton, and to wait for the product and client tracks before extracting a meta-track.

## Decisions

- **`init --track`, not a new command.** One tool to learn. `init` alone stays free for a consuming repository; `--track` is required until then.
- **It writes files, not a prompt.** ADR-0029 makes a command print a prompt when it hands judgement to an agent. Nothing here needs judgement.
- **An existing `package.json` is completed, never reset.** Its fields keep their values and order. `files` gains `adr/` only when the list exists: adding one would stop publishing the rest.
- **The test of "already a track" is `ontrack.adr`.** A repository may hold an `ontrack` key for its own properties (ADR-0031), such as `visibility`, which a track key shares. Those keys are kept.
- **A declared `ontrack.namespace` wins** over the name without its scope.
- **No example convention.** It would be published by mistake. `adr/` stays empty, and the next step says to write one.
- **The manifest errors are shared.** `E102` and `E104` keep their meaning; `tracks.ts` exports the helper both commands use, since a code is written once.
- **`E4nn` for `init`.** The hundreds group codes by what is asked (cli spec).

## Risks

- An empty `adr/` is not committed by git, and a track published without it fails in consumers with `E111`. The next step says to write a first convention.
- The README's domain table is empty: the catalogue shows no domain until the author fills it.
