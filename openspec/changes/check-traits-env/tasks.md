## 1. Dependency

- [x] 1.1 Ask Tristan to approve `yaml` as a runtime dependency before installing it (ADR-0020): approved on 2026-12-10
- [x] 1.2 Add a `yaml` version at least three days old, its name taken from its repository (eemeli/yaml), and declare it in the pull request
- [x] 1.3 Rule `docs/adr/local/ADR-0037-ontrack-hands-the-decided-traits-to-each-check.md` with Tristan

## 2. Merged traits

- [x] 2.1 In `src/check.ts` (`decidedTraits`, so AGENTS.md keeps copying blocks verbatim), parse each decided traits block as YAML and merge them into one object; verify a test with ADR-0003 and ADR-0010 both under `architecture`
- [x] 2.2 Report a block that is not valid YAML as an error naming its file, before any command runs; verify the "Broken traits block" scenario
- [x] 2.3 Verify every ADR ontrack-engineering ships parses (a test over `node_modules/ontrack-engineering/adr/`)

## 3. Environment

- [x] 3.1 In `runChecks`, set `ONTRACK_TRAITS` to the JSON of the merged object; verify the scenarios of "The environment of a command", including superseded, proposed and `{}`

## 4. Contract

- [x] 4.1 Document `ONTRACK_TRAITS` in `docs/commands/check-output.md`, next to `ONTRACK_ADR`; verify the page's example is unchanged

## 5. Verify

- [x] 5.1 Run `npm test`, `npm run typecheck` and `npm run build`; verify all pass and coverage holds at 95 %
- [ ] 5.2 Verify the pull request's checks pass
