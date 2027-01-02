---
summary: >-
  In a repository with no practice to read, `ontrack review` has the agent order the ADRs by dependency, foundations first. A repository with a practice keeps today's survey.
---

Issue served: trivoallan/ontrack#429 (review a new repository's ADRs in dependency order)

## Why

The review orders the ADRs by the evidence the repository holds. A new repository holds none, so the two groups of the survey mean little there. In the trial recorded in trivoallan/ontrack#254 (rule a new repository from recommendations), the agent found a better order on its own. The recommendations chain, so an ADR is easier to rule once those it depends on are ruled.

## What Changes

- On a repository with no practice to read, the sequence prompt asks for an order by dependency in place of the survey.
- The agent reads the dependencies in the ADRs. The prompt names no convention of a track.
- The agent says why each foundation comes first, and the user agrees to the order or gives another.
- On such a repository, an earlier ruling settles the conditions that rest on it. This changes step 3, so the prompt for one ADR too.

The survey keeps its text and its two groups for every other repository. No JSON key, error code or exit code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the order by dependency, and the survey limited to a repository with a practice to read.

## Impact

- `src/review.ts`, its tests and the `sequence` fixture.
- The glossary, which gains "foundation", and three pages on the review.
