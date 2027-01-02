---
summary: >-
  A track installs under its scoped name, which Dependabot can update. Its namespace is that name without the scope, and the npm alias stays for a name clash.
---

Issue served: trivoallan/ontrack#447 (accept a track installed under its scoped name)

## Why

ontrack refuses a track installed as `@scope/name`, so the documentation installs every track under an npm alias. Dependabot looks that alias up on the registry as if it were the package, and its run fails. A repository that relies on Dependabot therefore misses new and revised conventions.

## What Changes

- A track installed as `@scope/name` has the namespace `name`. An alias still sets the namespace, whatever the package's name.
- Two tracks with the same namespace stop every command with a new error, `E116`. It names both packages and suggests an alias.
- A scoped package whose short name is `local` is refused with `E108`, as the alias `local` is.
- `E107`, which refused the scoped name, is retired. Its number is not given to another failure.
- The commands that `plan` and `init` print, and the documentation, install a track under its own name.
- This repository installs its track that way, in `package.json`, the Dependabot configuration and the weekly track update.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tracks`: the namespace of a scoped dependency, the clash, and the reserved name.
- `plan`: the install commands of a run without a track.
- `init`: the install commands of the README and of the next step.
- `track-catalogue`: the name the page "Use it" installs under.

## Impact

- Code: `src/tracks.ts`, `src/init.ts`, `src/plan.ts` and the site's `track.mjs`.
- A repository that goes from the default alias to the scoped name keeps its folder, its rulings and its references.
- Two local ADRs are proposed, for the maintainer to accept in the pull request. They supersede ADR-0032 (default namespace) and ADR-0033 (the track skips the cooldown).
- Out of scope: the same switch in other repositories, and Dependabot's handling of aliases.
