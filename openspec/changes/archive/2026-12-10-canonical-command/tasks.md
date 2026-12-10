## 1. Contract and code

- [x] 1.1 Say in `docs/commands.md` that every printed command names the package, and drop the sentence of the block from the docs
- [x] 1.2 Qualify every printed command in `src/instructions.ts`, and remove `SHORT_FORM`

## 2. Tests

- [x] 2.1 Expect the canonical form in the outputs of apply, decide, review and suggest
- [x] 2.2 Run the tests, `openspec validate canonical-command --strict` and `npx ontrack check`
