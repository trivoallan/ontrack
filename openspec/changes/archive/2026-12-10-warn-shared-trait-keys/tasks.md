## 1. Contract

- [x] 1.1 Describe the shared keys lines in `plan-moves-and-warnings.md` and `plan.md`, and the `shared` key of `plan --json`
- [x] 1.2 Describe the shared keys in `review-sequence.md` and `review-one-adr.md`

## 2. Code and tests

- [x] 2.1 Find the shared keys of the tracks' ADRs in `src/instructions.ts`
- [x] 2.2 Print them in `plan`, text and JSON, without changing the exit code; regenerate `schema/`
- [x] 2.3 Name them in the `review` sequence prompt and the prompt for one ADR
- [x] 2.4 Cover new, proposed, rejected and accepted copies, nested keys and keys of one track, and both prompts
- [x] 2.5 Run the tests, `openspec validate warn-shared-trait-keys --strict` and `npx ontrack check`
