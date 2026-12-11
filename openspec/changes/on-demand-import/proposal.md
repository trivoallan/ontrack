# Proposal

## Why

Importing a track is all or nothing. `plan` reports every ADR the track
ships and the repository holds no copy of as `new`, and exits with `2` until
`apply` copies it. A repository that wants none of an ADR keeps a `rejected`
copy forever, or the ADR comes back as `new`.

That costs three groups of users:

- Tooling repositories reject ADRs written for products, one by one, in each
  repository (ontrack-engineering#267).
- A brownfield repository, such as the client track's first adopters, wants
  to adopt a few conventions, pass their checks, then widen. Today it must
  rule 28 ADRs on day one.
- Every imported ADR is read and ruled by an agent, so a large track costs
  review time and tokens before it brings anything.

`rejected` now mixes two meanings: "we decided no, for these reasons" and
"not our subject, or not now". The second one needs a state of its own,
one that does not block CI.

## What Changes

- A repository can switch a track to **on-demand import** in the `ontrack`
  key of its own `package.json`, per track. Without that entry, a track
  imports everything, as today. Not breaking.
- In on-demand mode, the selection is twofold:
  - **domains**, listed in the same entry. Every ADR of a listed domain is
    imported, including those the track ships later.
  - **single ADRs**, added with a new command, `ontrack add <alias> <ADR>`.
    It copies the file as `apply` would. The copy itself is the selection,
    and no configuration records it.
- An ADR the track ships as `accepted` is always imported. In
  ontrack-engineering that is ADR-0001, which says how the others are ruled.
- An ADR that is neither selected nor present gets a new category,
  **`available`**. It is a lasting, legitimate state, and it does not count
  toward the exit code. `plan` counts it on the summary line and lists it
  with `--all`, and `--json` carries it. `rejected` stays reserved for an
  argued "no".
- A track ADR can declare two new frontmatter keys:
  - `domain:` names its domain as a single value. Today the domains live only
    in the track README's table, which the catalogue reads.
  - `requires:` lists other ADRs of the same track that it presumes.
- `ontrack add` imports the ADRs an added ADR requires, transitively, as
  `proposed`. A subscribed domain pulls in what its ADRs require too.
- `plan` reports a required ADR that the repository holds as `rejected` and
  that an accepted ADR requires. It does not re-import that ADR.
- A repository already holding copies can switch to on-demand without
  migration. Its copies stay selected, and only the absent ADRs become
  `available`.

## Capabilities

### New Capabilities
- `add`: the `ontrack add` command, which imports one ADR of a track and
  what it requires.

### Modified Capabilities
- `tracks`: the repository's `package.json` declares, per track, the
  on-demand mode and its subscribed domains. A track ADR may carry `domain:`
  and `requires:`. The published schema describes both.
- `plan`: adds the `available` category, which a selection derives from the
  mode, domains, `requires:` and present copies. It adds the line for a
  rejected requirement, and both go into the summary, `--all` and the exit
  code.
- `apply`: imports the `new` ADRs of the on-demand selection. It never
  imports an `available` one.
- `json-output`: the `available` category and the rejected-requirement
  entries in the plan document. Adds an `add` document.
- `cli`: lists `add` in the help and its error codes.

## Impact

- `src/tracks.ts`, `src/plan.ts`, `src/apply.ts`, a new `src/add.ts`,
  `bin/ontrack.ts`, their tests, `schema/` (regenerated), and the commands
  and file-format pages of `docs/`.
- ontrack-engineering adds `domain:` to its 28 ADRs and `requires:` where an
  ADR presumes another, in a change of its own. Until then, on-demand works
  with `ontrack add` alone.
- Out of scope:
  - profiles a track declares (`product`, `tooling`), until #267 shows that
    rejections cluster;
  - moving the catalogue from the README table to `domain:`;
  - `suggest` or `review` pointing at `available` ADRs.

## Open questions

- The exact shape of the `package.json` entry, for example
  `"ontrack": { "import": { "<alias>": { "domains": ["workflow"] } } }`,
  where an entry under `import` makes the track on-demand.
- Whether `requires:` may name an ADR of another track.
- Whether a domain name must match a row of the README table, or is free
  text that the README follows.
