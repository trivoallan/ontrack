## 1. Check

- [x] 1.1 `src/check.ts`: pass `npm_config_loglevel`, `warn` unless the caller set it, to each command
- [x] 1.2 `test/check.test.ts`: a notice printed only below `warn` is gone by default, and kept when the caller sets the level
- [x] 1.3 `docs/commands.md`: name the variable next to `ONTRACK_ADR`
- [x] 1.4 Run `openspec validate quiet-npm-notices-in-check --strict`
