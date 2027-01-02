---
summary: >-
  In a repository with no practice to read, the user adopts the unconditional recommendations from one list, and discusses only the rest. A repository with a practice still rules every ADR one at a time.
---

Issue served: trivoallan/ontrack#430 (adopt unconditional recommendations from one list)

## Why

In the trial recorded in trivoallan/ontrack#254 (rule a new repository from recommendations), 11 of 30 answers took under 10 seconds. They only confirmed the recommendation. Those rulings fit on one screen, and the user's attention belongs to the others.

## What Changes

- On a repository with no practice to read, the sequence prompt first asks for one list of the ADRs whose every value has an unconditional recommendation.
- The user agrees to the list, or takes ADRs out of it. Nothing is written before.
- Each ADR adopted from the list says that its values were adopted from the track's recommendation.
- The order by dependency then covers the ADRs left to rule, one at a time.

The survey and the prompt for one ADR keep their text. No JSON key, error code or exit code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the list of recommendations, and the order by dependency limited to the ADRs left to rule.

## Impact

- `src/review.ts`, its tests and the `sequence` fixture.
- The glossary, which says when a recommendation is unconditional, and the pages on the review.
