## 1. Contract

- [x] 1.1 Describe the command in `docs/commands/init.md`, list it in `docs/commands.md` and the site's sidebar
- [x] 1.2 Add the `init` document to the zod models, `json-output.md` and `schema/`
- [x] 1.3 Document `E401` to `E406` in `docs/error-messages.md`
- [x] 1.4 Start `docs/write-your-own-track.md` with `ontrack init --track`

## 2. Code and tests

- [x] 2.1 Plan and write the skeleton in `src/init.ts`, wire `src/commands/init.ts` into `src/cli.ts`
- [x] 2.2 Share the manifest errors of `src/tracks.ts`
- [x] 2.3 Cover each case and error in `test/init.test.ts`
- [x] 2.4 Run the tests, `openspec validate init-track --strict` and `npx ontrack check`
