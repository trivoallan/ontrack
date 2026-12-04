## 1. Instructions

- [x] 1.1 `src/instructions.ts`: keep in `decided` the ADRs in force with traits or instructions; skip the ones without traits in the conflict check; print the YAML block only with traits
- [x] 1.2 `src/json.ts`, `src/documents.ts`, `schema/instructions.schema.json`: `traits` is empty when the ADR has none
- [x] 1.3 `src/decide.ts`, `src/suggest.ts`: an ADR with neither traits nor `instructions:` does not reach AGENTS.md
- [x] 1.4 Tests: a section without YAML, no conflict without traits, the JSON entry, the prompt wording
- [x] 1.5 `docs/commands.md`: the `instructions` section, the JSON table and the prompts
- [x] 1.6 Run `openspec validate instructions-without-traits --strict`
