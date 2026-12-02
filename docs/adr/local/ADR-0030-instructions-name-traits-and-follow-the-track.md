---
adr: ADR-0030
slug: instructions-name-traits-and-follow-the-track
title: Instructions name traits and follow the track
status: accepted
date: 2026-12-02
authors: [Tristan Rivoallan]
supersedes: []
---

# Instructions name traits and follow the track

## Status

Accepted

## Context

The instructions block of `AGENTS.md` holds each decided ADR's traits, and
nothing a convention says in prose. A coding agent that sees
`documentation: french` writes French by translating English sentence by
sentence, and the rule that would prevent it has nowhere to go.
trivoallan/ontrack#252 proposed an `instructions:` list in an ADR's
frontmatter, with `{a.b}` placeholders that ontrack resolves against the
traits.

A blind measurement on this repository, posted on that issue, compared
three conditions: no instruction, an instruction quoting the trait's
value, and an instruction naming the trait's key. Each condition had 4
drafts on each of 2 pages, scored by 2 judges.

- The instruction halved the calque, from about 7 to about 3.5 out of 10.
- Naming the key did as well as quoting the value. The agent read the
  value, and the fallback to `default`, from the YAML printed above.

Two questions were open: who may change instructions once a repository has
ruled, and whether ontrack computes them.

## Decision

An ADR's frontmatter may hold `instructions:`, a list of sentences for
coding agents.

- **ontrack copies instructions, never computes them.** They are written
  verbatim under the ADR's traits in the instructions block. A sentence
  that depends on a trait names its key. ontrack does not template them,
  resolve them or check them against the traits. Traits stay read without
  interpretation, as engineering/ADR-0001 says.
- **The track owns instructions, as it owns `check:`.** They are how to
  apply a ruling, not the ruling. When a repository's copy is up to date
  and its instructions differ from the track's, `plan` shows the old and
  new ones and exits with `2`, and `apply` writes the track's without a new
  ruling.

## Consequences

### Positive

- A track can attach and refine instructions in a patch release, and every
  repository that ruled on the convention gets them.
- ontrack gains no template language, no value resolver and no new failure
  mode for an instruction that resolves to nothing.
- What reaches an agent is the text the track wrote, shown in `plan` before
  `apply` writes it.

### Negative

- A track places text in every repository's agent context without a new
  ruling. `plan` makes each change visible, and nothing more.
- An instruction can name a trait key that no longer exists. ontrack does
  not detect it; the track's own checks must.

### Neutral

- `plan` gains a category, `instructions`, next to `check`.

## Alternatives Considered

- **Placeholders resolved by ontrack (`{a.b}`, `{a|b}`).** They require
  parsing trait values and reporting unresolved ones. The measurement shows
  no gain over naming the key.
- **Instructions as part of the ruling.** Any change would need a
  `revision` bump and a new ruling in every repository, for text that
  changes no decision.

## References

- trivoallan/ontrack#252: the proposal and the measurement.
- `openspec/changes/archive/2026-12-02-adr-agent-instructions`: the change that introduces the
  key.
- [ADR-0027](ADR-0027-a-track-ships-conventions.md): "instructions" is what
  coding agents read.
- engineering/ADR-0001: a trait is read without interpretation.
