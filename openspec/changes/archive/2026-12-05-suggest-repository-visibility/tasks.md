## 1. Suggest

- [x] 1.1 `src/suggest.ts`: `suggestInputs` returns the private tracks when the repository declares no visibility; `formatSuggest` adds the visibility paragraph before the steps
- [x] 1.2 `test/suggest.test.ts`: the paragraph with one track and with two, none when the repository declares a visibility or no track is private, and in `--json`
- [x] 1.3 `docs/commands.md`: the visibility paragraph in the `suggest` prompt contract
- [x] 1.4 Run `openspec validate suggest-repository-visibility --strict`
