---
adr: ADR-0042
slug: the-lab-runs-by-hand
title: The lab runs by hand, never in CI
status: accepted
date: 2027-01-02
authors: [Tristan Rivoallan]
summary: >-
  A lab lets simulated maintainers talk to a coding agent that uses ontrack. A person starts it, on their own Claude subscription. It finds defects, and blocks no pull request or release.
supersedes: []
check: "! grep -rnwi lab .github/workflows"
instructions:
  - "Never run the lab (`mise run lab`) in a workflow, nor with an API key: a person starts it, on their own Claude subscription. Never commit or publish its conversations. An issue on a defect quotes only the passage it needs."
---

# The lab runs by hand, never in CI

## Status

Accepted

## Context

The tests compare the text of ontrack's prompts with fixtures. They say
nothing about what an agent does with that text. The one trial with real
agents played eight requests, once each
([ontrack#420, where the AGENTS.md line fails](https://github.com/trivoallan/ontrack/issues/420)).

## Decision

Simulated maintainers talk to a coding agent in a throwaway repository, which
imports an invented track.

- **A person starts the lab**, on their machine and their Claude subscription.
- **A program checks the files**, then a judge agent reads the conversation.
  The program prevails.
- **The result blocks nothing.** A defect becomes an issue.
- **The conversations stay on the machine** of the person who ran the lab.

## Consequences

### Positive

- A defect in a prompt can be found before a real maintainer meets it.
- There is no API key to pay for or protect.

### Negative

- A pull request can merge without anyone having played the scenes.
- The scenes use the limits of the subscription.

### Neutral

- The lab plays Claude Code only, and proves nothing about other agents.

## Alternatives Considered

- **Run it in CI on each pull request.** It takes a billed API key in the
  workflows, and a judge nobody has shown to be steady would block merges.
- **Publish the conversations in the repository.** Anyone could verify the
  results, but each run would add files to read before publishing.

## References

- [ontrack#462, the lab](https://github.com/trivoallan/ontrack/issues/462)
- [How to play the lab](https://github.com/trivoallan/ontrack/blob/main/lab/README.md)
