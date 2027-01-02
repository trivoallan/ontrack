Issue served: trivoallan/ontrack#479 (say what on-demand import leaves unsaid)

The issue left one choice open: on a held ADR, `add` says that `AGENTS.md` is out of date and writes nothing.

## 1. Code

- [x] 1.1 Warn about a mistyped key under `ontrack`, and about a value that is not an object
- [x] 1.2 Say why `plan` reports an ADR shipped `accepted` as `new`
- [x] 1.3 Name `add` in `plan` when a track was never imported
- [x] 1.4 Name `add` in `E301` for an ADR that a track ships
- [x] 1.5 Say in `add`, for a held ADR, that the instructions block is out of date

## 2. Documentation

- [x] 2.1 Cover the new lines in the pages of `plan`, `add`, on-demand import, JSON output and error messages

## 3. Checks

- [x] 3.1 Run `mise run check` and `openspec validate report-on-demand-slips --strict`
