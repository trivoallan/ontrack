## 1. Fixtures

- [x] 1.1 Merge `main` and the branch of PR #363 (still open) into this branch, which stacks on it
- [x] 1.2 Create `test/fixtures/{plan,check,instructions,apply}/output.txt` and `test/fixtures/plan/sync-lines.txt` from the examples of `plan-output.md`, `check-output.md`, `instructions-output.md`, `apply-output.md` and `plan-sync-lines.md`, exactly as the CLI prints them
- [x] 1.3 Create `test/fixtures/review/{import,sequence,one-adr,revision,revisions,supersession}.txt` from the `~~~` blocks of the five `review-*.md` pages
- [x] 1.4 Repoint `test/plan.test.ts`, `test/check.test.ts`, `test/instructions.test.ts`, `test/apply.test.ts` and `test/review.test.ts` to the fixtures with `assert.equal` on the whole file, and keep the `optional:` no-track assertion of `plan.test.ts` inline
- [x] 1.5 Run `npm test`: green, with coverage still at 95 % or more, while `docs/` is still unchanged

## 2. Command pages

- [x] 2.1 Rewrite `docs/commands/plan.md` as `plan.mdx`: what it does, the categories in one list, the example included from `test/fixtures/plan/output.txt?raw` with `<Code>`, and a "JSON output" section that links to `schema/plan.schema.json`, within 400 words
- [x] 2.2 Do the same for `apply`, `check` and `instructions`, each with its fixture and schema
- [x] 2.3 Rewrite `docs/commands/review.md`: when to run it, what it prints, a link to the new explanation page, and a link to `schema/review.schema.json`
- [x] 2.4 In `decide.md` and `suggest.md`, replace the table of JSON keys with the link to their schema
- [x] 2.5 In `docs/commands/json-output.md`, add that the `--json` documents are the only output contract and that the text form may change in a minor version, and drop "Like the text"
- [x] 2.6 If `astro dev` refuses the `?raw` import from `test/fixtures/`, add that directory to `vite.server.fs.allow` in `site/astro.config.mjs`

## 3. Review explanation page

- [x] 3.1 Write `docs/how-it-works/what-the-agent-does-during-a-review.md`: the table of which prompt in which case, what the agent does in each (survey, propose, wait for the user, write), and links to the fixtures on GitHub, within 400 words and with the terms of `docs/glossary.md`
- [x] 3.2 Add it to the How it works group of the sidebar

## 4. Remove, redirect, reorder

- [x] 4.1 Delete the 13 pages: `plan-output`, `plan-all`, `plan-sync-lines`, `plan-moves-and-warnings`, `apply-output`, `check-output`, `instructions-output`, `review-prompt`, `review-import`, `review-sequence`, `review-revision`, `review-one-adr`, `review-supersession`
- [x] 4.2 Add their redirects to `redirects` in `site/astro.config.mjs`, as the `docs-site` delta lists them
- [x] 4.3 Reduce Reference › Commands to Overview and exit codes, JSON output, `plan`, `apply`, `instructions`, `review`, `decide`, `suggest`, `check`
- [x] 4.4 Update the links in `docs/rule-on-a-tracks-conventions.md`, `docs/change-a-ruling.md`, `docs/features.md` and `docs/architecture/arc42/01-introduction-and-goals.md`, and leave the frozen ADRs to the redirects

## 5. Verify

- [x] 5.1 Build the site: internal links checked, no error, and the 9 entries in order
- [x] 5.2 Open `/ontrack/commands/plan-all/` and `/ontrack/commands/review-sequence/` on the built site and land on their targets
- [x] 5.3 `npm test`, `npm run typecheck` and `npx ontrack check`: the check of ADR-0037 now passes
- [x] 5.4 `openspec validate commands-reference-redesign --strict`
