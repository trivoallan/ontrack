## Why

A `check:` line written unquoted, such as `check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'`, is not valid YAML: `: ` inside a plain scalar. ontrack reads `check:` line by line, so `check` and `apply` still pass. But `plan` parses the frontmatter as YAML to compare trait keys, fails, and keeps the ADR `revised` instead of `carried`, with no message (#381). The adopter is asked to rule again for nothing and cannot tell why. Nothing in the `decide` and `suggest` prompts says to quote the `check:` value.

## What Changes

- `plan` adds a `! ` line under an accepted `revised` ADR for each copy whose frontmatter is not valid YAML: its path and the parser's message, with the line and column in the file.
- `plan --json` and `apply --json` gain `invalidYaml` on each ADR: those copies as `{ path, error }`, empty otherwise.
- `review` names those copies in the prompts to rule again, and asks to fix the repository's copy and run `review` again before ruling.
- The `decide` and `suggest` prompts say to write the `check:` value as valid YAML, quoting it when it holds `: `.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the invalid-YAML lines under a revised ADR.
- `json-output`: the `invalidYaml` entry of a planned ADR.
- `review`: the invalid-YAML note in the prompts to rule again.
- `decide`, `suggest`: step 5 says how to write the `check:` value.

## Impact

- Code: `src/revision.ts`, `src/plan.ts`, `src/review.ts`, `src/suggest.ts`, `src/documents.ts`, `src/json.ts`, and the generated `schema/`.
- Docs: `docs/commands/{plan.mdx,review.md,json-output.md}`, `docs/file-formats/how-the-frontmatter-is-read.md`.
- Tests: `test/{revision,plan,review,json}.test.ts`, the `decide` and `suggest` prompt fixtures.
