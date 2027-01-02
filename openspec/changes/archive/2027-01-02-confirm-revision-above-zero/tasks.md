## 1. Source

- [x] 1.1 Keep one definition of an ADR that can be confirmed, in `src/plan.ts`, and use it in `src/apply.ts`

## 2. Tests and documentation

- [x] 2.1 Test `--confirm all` and `--confirm <name>` with an upstream `revision: 0`
- [x] 2.2 Correct the cause and the remedy of `E205` in `docs/error-messages.md`

## 3. Checks

- [x] 3.1 Run the tests, the lint, `ontrack check` and `openspec validate confirm-revision-above-zero --strict`
