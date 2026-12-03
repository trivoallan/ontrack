## 1. Spec

- [x] 1.1 Split the requirements over 500 characters of the `track-catalogue`, `check`, `tracks`, `docs-site` and `adr-revision` specs into requirements that each state one thing, moving each scenario under the requirement it tests
- [x] 1.2 Add a scenario to every requirement that has none, checked against `src/check.ts`, `src/instructions.ts`, `docs/ontrack-engineering.mdx` and `site/src/components/SiteTitle.astro`
- [x] 1.3 Run `openspec validate split-catalogue-check-requirements --strict`
