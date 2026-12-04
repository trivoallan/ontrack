## Context

ontrack copies a track's ADRs whole into each repository that imports it (`apply`). A track's visibility is that of its package or git repository; an importing repository's visibility is its own. ontrack knows neither today. `plan` is read-only and offline (spec `plan`, "Read-only and offline"), so it cannot ask a forge whether a repository is public.

In-force ADRs read: engineering/ADR-0003 (monolithic), ADR-0005 (zod at the boundary, JSON Schema for data files), ADR-0016 (changes through OpenSpec), local/ADR-0025 and local/ADR-0026. None constrains this choice; ADR-0005 says the new key is modelled with zod and published as JSON Schema, as `ontrackKey` already is.

## Goals / Non-Goals

**Goals:**
- A repository that imports a private track and is public learns it from `plan`, before it publishes the track's ADRs.
- A track author can say that the track is private, in one place, without a new file.
- Nothing changes for a track or a repository that declares nothing.

**Non-Goals:**
- Filtering or redacting ADR content (leads 3 and 4 of the issue).
- Blocking `apply`: it warns, then writes what the user asked.
- Covering the repository's own rulings (the issue's second open question): a rejection's reason is the repository's own text, under its own visibility.
- Detecting a repository's visibility.

## Decisions

### One key, `ontrack.visibility`, on both sides
The track declares it in the `ontrack` key it already has. The repository declares it in an `ontrack` key in its own `package.json`. The meaning is the same on both sides: who can read this package's content. A repository that is itself a track, and imports others, declares it once.

Alternatives considered:
- A separate `.ontrack.json` or a field outside `ontrack` for the repository: one more file or key to learn, for one value.
- A trait in an ADR, such as `docs.audience`: governance reads traits without interpreting them, and the track that would carry it is not ontrack's.

### Named `visibility`
It is the word GitHub and GitLab use for a public or private repository, so a maintainer meets it at the moment that matters: when they make a repository public. Its values are theirs.

Alternatives considered: `audience`, which echoes the engineering track's `docs.audience` but reads as an intended readership rather than a confidentiality; `readers`, exact but unusual; `confidentiality`, which calls for other values (`internal`, `confidential`).

### Values `public` and `private`, anything else undeclared
Two values cover the question, which is whether content can leave the organisation. Like `namespace`, a value that is not one of them counts as undeclared rather than failing discovery, so a typo cannot stop `plan`.

Alternative considered: `internal` as a third value. It reads like `private` for this check, and adds a value nobody compares yet.

### The repository's visibility is declared, never guessed
`"private": true` in `package.json` only stops `npm publish`; many public applications set it. A licence says who may reuse, not who can read. A git remote needs the network to tell its visibility. A wrong guess would either warn every public application or stay silent on the case that matters.

### A private track in a public repository exits with `2`; an undeclared repository does not
`2` is how `plan` already says "a human must look", and a blocking `plan` job then stops the publication the issue fears. An undeclared repository only gets a line asking it to declare: making it exit `2` would turn red every pipeline that imports a track the day its author marks it `private`, before anyone could act.

### `apply` warns, and does not block
`apply` is the command that copies the ADRs, and someone can run it without ever running `plan`. It writes the visibility line to stderr, first among its next steps, so that the warning comes at the moment the files are created, not at the next `plan`, possibly after a push. It still copies: a repository declared `public` by mistake must not be kept from importing, and stdout and the exit code stay the contract they are.

Alternatives considered: leaving `apply` silent, as for `plan`'s other findings, which leaves the case of someone who runs `apply` alone; refusing to copy unless forced, the only place ontrack would refuse a write the user asked for.

### A local ADR: a repository's properties are declared, not guessed
The rule above is broader than this change: any later property ontrack needs about a repository (who can read it, where it is published) is read from what the repository declares, and `plan` stays offline. It is recorded as an ADR of `docs/adr/local/`, through `npx ontrack decide`, rather than only in this archived design. It carries no instruction: it guides ontrack's own design, not the agents working in the repository.

### The line comes last in the track's lines
It is about the whole track, not one ADR, and appears after the ADR, check, instructions, rename and migration lines so that the summary line stays first and unchanged.

## Risks / Trade-offs

- [A repository declares `private` and is later made public] → `plan` cannot see it. The docs say to change the key when the visibility changes, and a public track's visibility costs nothing to declare.
- [Tracks do not declare a visibility] → nothing changes for them. `docs/file-formats.md` recommends declaring it, and the engineering track can lead by example.
- [The line asking an undeclared repository to declare is ignored] → it is printed on every run. If it proves too easy to ignore, a later change can make it exit `2`.

## Migration Plan

None: both keys are optional, and their absence keeps today's behaviour.

## Open Questions

None: the name, the warning in `apply` and the local ADR were settled in review.
