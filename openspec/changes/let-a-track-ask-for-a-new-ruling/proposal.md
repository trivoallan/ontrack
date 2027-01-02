---
summary: >-
  A track lists, under `rule_again:`, the revisions that ask for a new ruling although no trait key changes. `plan` then reports the ADR as `revised` and exits with `2`.
---

Issue served: trivoallan/ontrack#445 (let a track ask for a new ruling when no trait key changes)

## Why

A track can change a recommendation without touching a trait key. Every accepted ruling is then carried over and `plan` exits with `0`, so a CI job sees nothing. The track has no way to ask repositories to check that their reasons still hold.

## What Changes

- An ADR of a track accepts a new key, `rule_again:`, a list of its own revisions.
- A repository that ruled before a listed revision sees the ADR as `revised`, and `plan` exits with `2`.
- `plan` and the prompts of `review` say which revisions ask for it.
- An entry that is no revision of the ADR after the first is reported, and nothing is carried over while it is there.
- `--json` holds both lists in new keys, `ruleAgain` and `invalidRuleAgain`.

A track that lists nothing behaves as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `adr-revision`: reading the new key.
- `plan`: the `carried` category and the new lines.
- `review`: the reason given in the prompts to rule again.
- `json-output`: the two new keys.

## Impact

- The ADR, `plan`, `review` and JSON modules under `src/`, two published schemas and the tests.
- The guide for track authors, and the pages that say when a ruling is carried over.
