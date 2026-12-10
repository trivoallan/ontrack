## Context

Reference › Commands in `site/astro.config.mjs` lists 22 pages by hand, in alphabetical order. Fifteen of them are not commands. Thirteen are "contract" pages, born from splitting pages to fit the two-minute budget of ontrack-engineering/ADR-0028. They do two jobs at once:

- **Golden files.** `test/{plan,check,instructions,apply,review}.test.ts` read the example from the page and compare it with the CLI output, byte for byte.
- **Normative text.** The specs say the output "SHALL follow the contract in the commands reference, `docs/commands/<page>.md`".

The rules on those pages already exist as requirements in `openspec/specs/`, which ontrack-engineering/ADR-0016 makes the source of truth for behaviour. The JSON documents already have their contract in `schema/`, derived from the zod models in `src/documents.ts`. The public docs therefore carry a third copy of the rules, for a reader (the tests) who doesn't need a website.

PR #363 lands first. It writes `ontrack --json <command>` and renames each `## <cmd> --json` section to "JSON output". This change starts from that wording.

## Goals / Non-Goals

**Goals:**
- Commands has 9 entries: overview, JSON output, then the 7 commands in the order of the journey.
- Each command page explains the command, shows one tested example, and links to its schema.
- The tests keep comparing the CLI output with a file, byte for byte.
- No published link breaks.

**Non-Goals:**
- Changing any output of the CLI.
- Generating the command pages from `--help` or from the zod models.
- Enabling the reading-time check of ADR-0028 in Vale. That is a separate, pre-existing gap: `plan.md` is already over budget today.
- Bringing the rest of the sidebar back in line with "Navigation follows the directory tree". The whole sidebar is hand-listed today, and this change only reorders one group.

## Decisions

### Fixtures as plain files under `test/fixtures/<command>/`
Each golden output becomes a `.txt` file holding exactly what the CLI prints: `plan/output.txt`, `check/output.txt`, `instructions/output.txt`, `apply/output.txt` and `review/{import,sequence,one-adr,revision,revisions,supersession}.txt`. The tests compare with `assert.equal` against the whole file. Today they fish an example out of a Markdown page with a regex, or with `includes` on five pages joined together.
- *Alternative: fixtures beside the specs in `openspec/specs/<cap>/`.* Rejected. Archiving a change rewrites the specs, and a fixture is test data that changes with the code, not with a requirement.
- *Alternative: snapshot testing (`node --test --test-update-snapshots`).* Rejected. Snapshots are keyed by test name and stored in one file per test file, which a doc page cannot include cleanly.

### Command pages include their fixture through MDX
A page that shows an example becomes `.mdx`, imports `../../test/fixtures/<cmd>/output.txt?raw` and renders it with Starlight's `<Code>`. The example the reader sees is therefore the one the tests check, with no copy to drift. The arc42 pages already use `.mdx`, and "MDX pages use Starlight's components" already holds.
- *Alternative: a remark plugin that expands a `file=` code fence.* Rejected: it is more code for the same result.
- *Risk:* Vite's dev server may refuse a file outside the site root. If so, the site's `vite.server.fs.allow` gets the repository's `test/fixtures/`. The build itself reads it either way.

### JSON keys: link to the schema, no hand-written table
Each command page ends with a "JSON output" section of two lines: `ontrack --json <cmd>` and a link to `schema/<cmd>.schema.json`. The schema's `description`s come from the zod `describe` calls, so the schema is the documentation. `json-output.md` keeps the shared rules and the two shared shapes ("An ADR of a track", "An ADR of the repository") and gains the sentence on the only output contract.
- *Alternative: generate the tables from the models at build time.* Deferred. It is worth doing only if readers ask for keys on the page.

### The five review prompts become one explanation page
`docs/how-it-works/what-the-agent-does-during-a-review.md` explains, within the two-minute budget, which prompt `review` prints in each case (the table of `review-prompt.md`) and what the agent does in each: it surveys, proposes, waits for the user, then writes. It links to the fixtures on GitHub for the full text. `docs/commands/review.md` links to it.

### Journey order, set by hand
The Commands group stays an explicit list in `astro.config.mjs`, because its order is the journey, not the alphabet. The redirects of the 13 removed pages go in the same `redirects` map as the earlier renames.

## Risks / Trade-offs

- [A guide or an ADR links to a removed page] → the links between pages are checked at build time ("Internal links are checked"), and the redirects cover outside links. The known sources are `rule-on-a-tracks-conventions.md`, `change-a-ruling.md`, `features.md` and `arc42/01-introduction-and-goals.md`. Ruled ADRs under `docs/adr/` are frozen: a link there stays and goes through the redirect.
- [Readers lose the detail of the text format] → that is intended. A script uses `--json`, and the detail stays in the specs for whoever maintains the CLI.
- [Adopters already parse the text output] → the JSON form has been documented as the machine interface since it shipped. The local ADR and the release highlights say it plainly.
- [`.mdx` pages are harder for agents to read raw on GitHub] → only the example is imported, and the prose stays plain Markdown.

## Migration Plan

1. Merge PR #363.
2. Move the examples into fixtures and repoint the tests: everything stays green, and the docs are unchanged.
3. Rewrite the command pages, add the explanation page, remove the 13 pages, add the redirects, and reorder the sidebar.
4. Update the specs on archive.

To roll back, revert the change. The CLI is untouched.

## Open Questions

- None on the in-force ADRs. The change is coherent with ontrack-engineering/ADR-0008 (Starlight, docs in `docs/`), ADR-0016 (the specs are the source of truth) and ADR-0028 (reading budget). The decision that text output is not a contract is new, and the adr step records it.
