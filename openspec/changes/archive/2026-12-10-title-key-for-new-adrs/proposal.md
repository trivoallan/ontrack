## Why

ontrack shows an ADR's title in AGENTS.md and in `check`, read from the frontmatter `title:` key, or else the first `# ` heading as written. The `decide` prompt asks for a title but never says where it goes: a fresh agent wrote `# 1. La documentation est rédigée en français`, and the number reached AGENTS.md (#333, found in the devex review of 0.11.0).

## What Changes

- Step 7 of `decide` and `suggest`, which share its text, asks to write the title under `title:`, and says that AGENTS.md and `check` show it as written.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`: a requirement on the title of the new ADR.
- `suggest`: the same requirement.

## Impact

- Code: `WRITE_ADR` in `src/suggest.ts`.
- Docs: the prompt examples in `docs/commands/decide.md` and `docs/commands/suggest.md`.
- Tests: `test/decide.test.ts`, `test/suggest.test.ts`.
