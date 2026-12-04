## Why

An accepted ADR with `instructions:` and no `traits:` never reached `AGENTS.md`: `resolve()` kept only the ADRs whose traits are in force (trivoallan/ontrack#288). Not every decision has a value to fill: a rule can be prose plus a `check:`, such as "this package stays in `devDependencies`". Its author had to invent a trait to get the instructions to an agent, and that trait's key must still be unique across ADRs (E203).

## What Changes

- An ADR in force gets a section in the instructions block when it carries decided traits, instructions, or both.
- A section prints its fenced YAML block only when the ADR carries decided traits. An ADR with instructions only gets its heading, an empty line, then its instructions, with no sentence saying it decides no value: the missing YAML block already says so.
- An ADR without traits takes no part in trait conflicts.
- `instructions --json` lists such an ADR in `decided`, with `traits` as an empty text.
- The `decide` and `suggest` prompts say that an ADR with neither traits nor `instructions:` does not reach AGENTS.md.
- `check` is unchanged: such an ADR is reported only when it has a `check:`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: which ADRs get a section, and the YAML block only with traits.
- `json-output`: `traits` is empty for an ADR with instructions only.
- `decide`, `suggest`: the sentence on what reaches AGENTS.md.

## Impact

- `src/instructions.ts`, `src/json.ts`, `src/documents.ts`, `schema/instructions.schema.json`, `src/decide.ts`, `src/suggest.ts`, their tests, `docs/commands.md`.
