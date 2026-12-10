---
adr: ADR-0038
slug: only-the-json-output-is-a-contract
title: Only the --json output is a contract
status: accepted
date: 2026-12-10
authors: [Tristan Rivoallan]
supersedes: []
check: "! grep -rlE 'output contract|prompt contract' docs/commands"
instructions:
  - Never call the text output of an ontrack command, or the text of a prompt it prints, a contract. Send a script or an agent that parses output to `ontrack --json <command>` and its schema under `schema/`.
---

# Only the --json output is a contract

## Status

Accepted

## Context

ontrack prints two forms of the same facts. `--json` prints one document per
command, with a JSON Schema derived from its zod model (`src/documents.ts`)
and published under `schema/`. The text form is lines for a person, or a
prompt for a coding agent.

Both are called contracts today. `docs/commands/json-output.md:8` says "Like
the text, the document is a contract", and nine pages under `docs/commands/`
are titled "output contract" or "prompt contract". The specs send each output
requirement to one of those pages, and the tests compare the CLI with the
example on the page, byte for byte (`test/check.test.ts:181`,
`test/plan.test.ts:194`, `test/review.test.ts:347`).

That promise has a cost. Every wording fix to a prompt, every aligned column,
reads as a breaking change. The Reference › Commands menu holds 22 entries,
15 of which are not commands. And nobody needs the text form as a machine
interface: the `--json` documents carry the same facts and are versioned for
that purpose.

## Decision

The `--json` documents and their schemas are the only output of ontrack a
script may depend on. The text output of a command and the text of a prompt
are for people and coding agents, and a minor version may change them. The
tests keep comparing them with fixtures under `test/fixtures/`, as a guard
against regressions and not as a promise. The documentation calls neither
form of the text a contract.

## Consequences

### Positive

- A prompt or a report can be reworded in a minor version.
- The commands reference holds one page per command. The exact rules live in
  the specs, and the examples in fixtures the tests read.

### Negative

- A script that parses the text output may break in a minor version. The
  release highlights say so when the text changes.

### Neutral

- The check fails until change `commands-reference-redesign` removes the
  contract pages.

## Alternatives Considered

- **Keep the text format stable until the next major version.** Rejected:
  `--json` already serves the scripts, and the promise freezes the prompts,
  which have to keep improving as agents change.

## References

- Change `commands-reference-redesign`
- `docs/commands/json-output.md`
- [ontrack-engineering/ADR-0016](../ontrack-engineering/ADR-0016-changes.md)
