## 1. Contract

- [x] 1.1 Describe the `carried` category, line and exit code in `docs/commands/plan.mdx`
- [x] 1.2 Describe the `carried` action in `docs/commands/apply.mdx`, and the carried-over ADRs in `docs/commands/review.md`
- [x] 1.3 Say in `json-output.md` and the zod models that `carried` is a category and an action, and regenerate `schema/`
- [x] 1.4 Update `revise-a-convention.md`, `status-and-revision.md` and the glossary

## 2. Code and tests

- [x] 2.1 Compare trait keys in `src/revision.ts` (`sameTraitKeys`)
- [x] 2.2 Classify `carried` in `src/plan.ts`, and count it as pending only with a check or instructions change
- [x] 2.3 Carry the ruling over in `src/apply.ts`
- [x] 2.4 Leave carried ADRs out of the default `review`, list them, and rule one again when named
- [x] 2.5 Cover each in `test/{revision,plan,apply,review}.test.ts`
- [x] 2.6 Run the tests, `openspec validate carry-over-rulings --strict` and `npx ontrack check`
