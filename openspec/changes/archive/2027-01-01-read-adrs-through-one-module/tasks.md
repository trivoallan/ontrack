## 1. Code

- [x] 1.1 Write `src/adr-document.ts`, tested through its interface in `test/adr-document.test.ts`
- [x] 1.2 Move `instructions` and `check` onto it, and refuse invalid traits with `E210`
- [x] 1.3 Move `plan` and `apply` onto it, and reduce `src/revision.ts` to the revision notes

## 2. Documentation

- [x] 2.1 Update the error messages, the file formats and the architecture pages

## 3. Checks

- [x] 3.1 Run `mise run check` and `openspec validate read-adrs-through-one-module --strict`
