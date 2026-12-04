## Why

When a track revises a convention, the owner rules again (trivoallan/ontrack#226). `ontrack review <adr>` printed only a prompt for a coding agent: without one, the owner had to reread the whole ADR to find what moved. A blocking `plan` job then feels like a cost, and owners route around it.

The two copies cannot simply be compared: the repository's copy holds the ruling and the track's wording at the time, so a diff mixes the ruling with editorial changes. A track already says what changed: ontrack-engineering ends each revised ADR with a `- Revision N:` list that says what changed and what to rule on again.

## What Changes

- `ontrack review <adr>`, for a revised ADR, prints after its opening paragraphs and before the steps: `What changed in the convention, as the track's copy lists it:`, then one line per revision after the one ruled, up to the one the track asks, taken from the track's copy.
- An item is a line starting with `- Revision <N>:` or `* Revision <N>:` at column zero; indented lines below it continue it. A revision with no item prints `the track's copy does not say; read it in full.`
- `docs/file-formats.md` documents the list for track authors.
- Unchanged: `review` without an argument, the keys of `review --json` (its `prompt` carries the list, as the text form does), and the steps.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the prompt to rule one revised ADR again lists what changed.

## Impact

- `src/revision.ts` (`revisionNotes`), `src/review.ts`, their tests, `docs/commands.md`, `docs/file-formats.md`.
