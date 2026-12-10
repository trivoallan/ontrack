## Context

`E203` is found in `resolve` (`src/instructions.ts`), over the traits of the ADRs in force: a leaf of one ADR that is a key path of another. `plan` holds every track's ADRs, and their local status.

## Decisions

- **Read the keys from the track's copy**, the traits the track ships, whatever the status of the repository's copy: a `new` ADR counts, so the warning comes before the import.
- **Find clashes as `E203` does**, a leaf of one ADR against a key path of the other, so the warning names exactly what `E203` would.
- **Only across tracks.** Two ADRs of one track that share a key are the track's own matter.
- **Leave out a rejected copy, and a key every holder of which is accepted.** The first cannot clash any more; the second is `E203`'s, or settled by a supersession.
- **A warning, not a pending change.** `plan` exits as before: two `proposed` ADRs do not conflict yet.
- **`review` adds lines only when a key is shared.** The prompts are unchanged otherwise, so their contract examples stand.

## Risks

- A track whose ADR writes `traits:` inline is skipped here; `E202` reports it once the ADR is accepted.
