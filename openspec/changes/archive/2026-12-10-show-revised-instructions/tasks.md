## 1. Contract

- [x] 1.1 Say in `plan-sync-lines.md` and `plan-output.md` that a `revised` line is followed by its instructions lines
- [x] 1.2 Say in `json-output.md` and the zod model that `instructions` is set for a `revised` ADR, and regenerate `schema/`

## 2. Code and tests

- [x] 2.1 Read the instructions of a `revised` ADR in `src/plan.ts`
- [x] 2.2 Synchronize only `check` and `instructions` ADRs in `src/apply.ts`
- [x] 2.3 Cover a revised ADR with and without instruction changes in `test/plan.test.ts`, and the JSON entry
- [x] 2.4 Run the tests, `openspec validate show-revised-instructions --strict` and `npx ontrack check`
