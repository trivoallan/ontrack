## 1. Contract and code

- [x] 1.1 Document the exit code line in `docs/commands/plan.mdx` and `apply.mdx`, and the output in a track's own directory
- [x] 1.2 Write the exit code line in the `plan` and `apply` handlers
- [x] 1.3 Recognise a track's own directory and print the `file:` install, shared with `init --track`

## 2. Tests

- [x] 2.1 Cover both lines in `test/plan.test.ts` and `test/apply.test.ts`
- [x] 2.2 Run the tests, `openspec validate explain-plan-apply-exit-code --strict` and `npx ontrack check`
