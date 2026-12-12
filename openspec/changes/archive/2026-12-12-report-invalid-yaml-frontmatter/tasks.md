## 1. Contract

- [x] 1.1 Describe the `! ` lines in `docs/commands/plan.mdx` and the review note in `docs/commands/review.md`
- [x] 1.2 Describe `invalidYaml` in `json-output.md` and the zod model, and regenerate `schema/`
- [x] 1.3 Say in `how-the-frontmatter-is-read.md` that `plan` parses the frontmatter as YAML

## 2. Code and tests

- [x] 2.1 Report the parser's message in `src/revision.ts` (`yamlError`)
- [x] 2.2 Set `invalidYaml` on an accepted `revised` ADR in `src/plan.ts`, and print its lines
- [x] 2.3 Name those copies in the prompts to rule again in `src/review.ts`
- [x] 2.4 Say how to write `check:` in the `decide` and `suggest` prompts
- [x] 2.5 Cover each in `test/{revision,plan,review}.test.ts` and the prompt fixtures
- [x] 2.6 Run the tests, `openspec validate report-invalid-yaml-frontmatter --strict` and `npx ontrack check`
