---
adr: ADR-0043
slug: the-issue-holds-the-request-and-the-change-its-specs
title: The issue holds the request, and the change its specs
status: accepted
date: 2027-01-02
authors: [Tristan Rivoallan]
supersedes: [ontrack-engineering/ADR-0016]
check: sh scripts/changes.sh
traits:
  changes:
    framework: openspec
    schema: specs-and-tasks
---

# The issue holds the request, and the change its specs

## Status

Accepted

## Context

[ADR-0016, changes](../ontrack-engineering/ADR-0016-changes.md) ruled the
`spec-driven-with-adr` schema here. Each change then holds a proposal, a
design, an ADR step, its spec deltas and its tasks.

Since January 2027, issues carry what is wanted and why before any change
opens. The proposal says it a second time.

[The change of #481 (on-demand import)](https://github.com/trivoallan/ontrack/pull/481)
was written without proposal or design, as a trial. Outside its specs it holds 139
words, against 495 to 719 for seven other changes of January. Its review
compared the code with the spec deltas, and found a crash.

## Decision

`changes.framework` stays `openspec`. `changes.schema` becomes
`specs-and-tasks`, a schema of this repository, in
`openspec/schemas/specs-and-tasks/`.

- **The issue holds the request**: what is wanted, and why.
- **The change holds its spec deltas and its `tasks.md`.** The tasks open with
  the choices the issue left open. Without an issue, they open with the reason
  for the change.
- **A durable decision gets an ADR**, through `ontrack decide`, before the
  tasks are written.
- **The `Issue served` line** of
  [ADR-0014, work tracking](../ontrack-engineering/ADR-0014-work-tracking.md)
  starts `tasks.md`. ADR-0016 places it in the first artifact, here the spec
  deltas, but OpenSpec warns of any text above their first heading.

The rest of ADR-0016 still holds: when a change opens, when it is archived,
and its three rules on schemas. `scripts/changes.sh` checks what its command
did, on the value decided here: the installed track, 0.15.0, reads the value
of ADR-0016.

## Consequences

### Positive

- The reason for a change is written once.
- `openspec/specs/` still describes what ontrack does.

### Negative

- The reason lives on GitHub, outside the repository. A reader of an archived
  change follows its `Issue served` line.
- No artifact asks for a design. An agent that misses a durable decision
  records nothing.
- The summary budget of ADR-0028 reads `proposal.md`, so it measures nothing
  in a new change.

### Neutral

- The schema `spec-driven-with-adr` leaves the repository. The archived changes
  that used it stay as they are.
- A review planned for February 2027 looks at whether the specs helped.

## Alternatives Considered

### Keep `spec-driven-with-adr`

Each change says why in the repository, and has an ADR step. It repeats the
issue.

### The `minimalist` schema

It writes specs as user stories, where `openspec/specs/` holds requirements.

### No change framework

The issues would be enough to build from, but nothing would then describe the
current behavior of ontrack.

## References

- [ADR-0016, changes](../ontrack-engineering/ADR-0016-changes.md): the decision this one supersedes.
- [#479 (on-demand import)](https://github.com/trivoallan/ontrack/issues/479): the issue of the trial.
