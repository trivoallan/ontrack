## Why

Nine requirements of five specs are over 500 characters, and `openspec validate --strict` flags each of them: `Each catalogued track has its pages` (1,736) and `A catalogue page shows the blank convention` (715) in `track-catalogue`; `Output format` (860), `Running the commands` (755) and `ADRs carrying a check` (514) in `check`; `Published schema for the ontrack key` (710) in `tracks`; `The header shows the documented version` (556) and `Renamed pages redirect` (538) in `docs-site`; `Classifying an imported ADR` (521) in `adr-revision`. The long requirements of the `review`, `suggest` and `decide` specs were split the same way in the previous changes.

## What Changes

- Each of the nine requirements is removed and its content moves, word for word where possible, into requirements that each state one thing. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of their 48 scenarios moves under the requirement it tests. The scenario `Grouped by domain` tested both the page "Conventions" and the track page: it is split in two. Five scenarios are added so that every new requirement has one of its own, each checked against `src/check.ts`, `src/instructions.ts`, `docs/ontrack-engineering.mdx` or `site/src/components/SiteTitle.astro`.
- No behaviour changes: the catalogue, `ontrack check`, the published schema, the site and the classification of imported ADRs stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `track-catalogue`: the `Each catalogued track has its pages` and `A catalogue page shows the blank convention` requirements are split into requirements that each state one thing.
- `check`: the `Output format`, `Running the commands` and `ADRs carrying a check` requirements are split into requirements that each state one thing.
- `tracks`: the `Published schema for the ontrack key` requirement is split into requirements that each state one thing.
- `docs-site`: the `The header shows the documented version` and `Renamed pages redirect` requirements are split into requirements that each state one thing.
- `adr-revision`: the `Classifying an imported ADR` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/track-catalogue/spec.md`, `openspec/specs/check/spec.md`, `openspec/specs/tracks/spec.md`, `openspec/specs/docs-site/spec.md` and `openspec/specs/adr-revision/spec.md`. No code, test or docs change.
