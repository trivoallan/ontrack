---
summary: >-
  One module reads the text of an ADR. Conflicts are found on the keys a YAML parser reads, and traits that are not valid YAML are refused by every command that uses them.
---

Issue served: trivoallan/ontrack#415

## Why

Several readers of an ADR's frontmatter disagree (#415 (one module to read an ADR)). `E203`, the conflict between two decisions, misses a quoted trait key, so `check` silently keeps one value of two. It also refuses two ADRs that decide different keys when one writes `commits: { tool: x }`.

A traits block that is not valid YAML reaches `AGENTS.md` with exit code `0`, and only `check` then fails.

## What Changes

- Trait keys are those a YAML parser reads, for conflicts and for keys shared between tracks.
- Traits of an ADR in force that are not valid YAML are refused everywhere with `E210`. `instructions` fails as `check` does. `plan` and `apply` leave `AGENTS.md` as it is, give the reason and exit with `2`.
- The `E210` message gives the parser's reason and the line, instead of "no check ran".
- A trailing comment on a `supersedes:` item is removed, as the documentation already says.
- `apply` lists the `supersedes:` entries of a renamed track in a CRLF file, and after a blank line, as its spec already asks.
- An ADR with CRLF line endings no longer leaves the instructions block out of date for ever.

- An empty `status:` counts as no status everywhere: `plan --json` gives `null` for it, not an empty text.
- A traits block that holds comments only no longer fails `check`.
- `plan` no longer compares the keys of a track's ADR whose traits are not valid YAML, nor lists the `supersedes:` of an unreadable frontmatter after a rename.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: trait key paths, `supersedes:` items, and traits that are not valid YAML.
- `plan`: a track's copy with invalid traits declares no shared key.
- `agents-file`: one more reason to skip the block.

## Impact

- Code: a new `src/adr-document.ts`, which `plan`, `apply`, `instructions`, `check` and the site use. `src/revision.ts` keeps the revision notes only.
- Docs: error messages, file formats and the architecture pages.
- Tests: `test/adr-document.test.ts` replaces `test/revision.test.ts`.
- `adrsInForce` and `decidedTraits` keep their name and file: the engineering track's checks import them.
