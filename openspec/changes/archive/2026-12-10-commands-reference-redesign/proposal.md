## Why

Reference › Commands lists 22 pages flat and in alphabetical order. Only 7 of them are commands. The other 15 are output contracts that came from splitting pages to fit the two-minute reading budget (ontrack-engineering/ADR-0028), and they bury the commands. Those contract pages also serve as golden files for the tests, so the published docs carry text-format and prompt rules that only the tests and the maintainer need. The machine contract that scripts actually depend on is already published as JSON Schemas under `schema/`.

## What Changes

- `--json` becomes the only output contract ontrack promises. The text output of every command and the text of every prompt are for people and agents: they can change in a minor version. The golden tests stay as a regression guard, but they are no longer a promise. A local ADR records this.
- **BREAKING** (docs only): the 13 contract pages are removed from `docs/commands/`. Their URLs redirect to the page of their command.
- The expected outputs and prompts the tests compare against move from `docs/commands/*.md` to `test/fixtures/`. The specs point to those fixtures instead of to the doc pages.
- Reference › Commands holds 9 entries: Overview and exit codes, JSON output, then one page per command in the order of the journey (`plan`, `apply`, `instructions`, `review`, `decide`, `suggest`, `check`). Each command page shows one example of its text output, taken from its fixture so the published example is still the tested one, and links to its JSON Schema. The hand-written tables of JSON keys go away, and the schema is the reference.
- The five review prompts become one explanation page, "What the agent does during a review", under How it works.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `json-output`: states that the `--json` documents and their schemas are the only output contract, and that the text form is not one.
- `docs-site`: the Commands navigation lists one entry per command in journey order, and the former contract pages redirect.
- `plan`, `check`, `instructions`: the output requirements point to fixtures under `test/fixtures/` instead of contract pages under `docs/commands/`. (`apply` has no requirement naming its page; only its test moves to a fixture.)
- `review`: the prompt requirements point to fixtures under `test/fixtures/review/` instead of the five `docs/commands/review-*.md` pages.

## Impact

- `docs/commands/`: 13 pages removed. `plan.md`, `apply.md`, `check.md`, `instructions.md`, `review.md` and `json-output.md` are rewritten, and some may become `.mdx` to include their fixture.
- `docs/how-it-works/`: one new page. The guides and arc42 pages that link to the removed pages are updated (`rule-on-a-tracks-conventions.md`, `change-a-ruling.md`, `features.md`, `architecture/arc42/01-introduction-and-goals.md`).
- `site/astro.config.mjs`: the Commands sidebar and the redirects change.
- `test/{plan,check,instructions,apply,review}.test.ts`: the tests read `test/fixtures/` instead of `docs/commands/`.
- `openspec/specs/{json-output,docs-site,plan,check,instructions,apply,review}/spec.md`: updated when this change is archived.
- `docs/adr/local/`: one new ADR.
- No change to `src/` or `bin/`, and none to the CLI's behaviour.
- PR #363 (`--json` as an option of `ontrack`) touches the same pages and lands first, so this change starts from its wording.
