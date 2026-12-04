## 1. Visibility in discovery

- [ ] 1.1 `src/schemas.ts`: add `visibility` (`public` | `private`, any other value undeclared) to `ontrackKey`; regenerate `schema/ontrack.schema.json`
- [ ] 1.2 `src/tracks.ts`: return each track's visibility; read the repository's from its own `package.json`
- [ ] 1.3 Tests: a private track, an unknown value, a public repository, nothing declared, a root `ontrack` key that is not a track

## 2. Plan

- [ ] 2.1 `src/plan.ts`: the visibility line as step 6 of a track's lines, and the exit code for a private track in a public repository
- [ ] 2.2 `src/json.ts`, `src/documents.ts`, `schema/plan.schema.json`: `visibility` on each track and on the document
- [ ] 2.3 Tests: one per scenario of `plan` and `json-output`

## 3. Apply

- [ ] 3.1 `src/apply.ts` (or the `apply` command): the visibility warning on stderr, first among the next steps, in a dry run too
- [ ] 3.2 Tests: one per scenario of `apply`

## 4. Decision record

- [ ] 4.1 Run `npx ontrack decide` and record in `docs/adr/local/` that ontrack reads what a repository declares about itself and never guesses it, with an instruction for agents; run `npx ontrack apply` to update AGENTS.md

## 5. Documentation

- [ ] 5.1 `docs/file-formats.md`: `visibility` in the `ontrack` key table, the repository's own key, and what a private track exposes once imported (with lead 1: write what a project must do, never what the organisation lacks)
- [ ] 5.2 `docs/commands.md`: the visibility line and its exit code in `plan`, the warning of `apply`, and the JSON keys
- [ ] 5.3 Run `openspec validate track-visibility --strict`
