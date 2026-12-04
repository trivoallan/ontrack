## 1. Review

- [x] 1.1 `src/revision.ts`: `revisionNotes` reads the `- Revision N:` items of a track's copy between two revisions
- [x] 1.2 `src/review.ts`: `revisedAdrs` reads the notes; `formatRevision` prints them before the steps
- [x] 1.3 Tests: items, continuation, missing revision, first item wins, place in the prompt, absent from the prompt for every revised ADR
- [x] 1.4 `docs/commands.md`: the example and the sentence above it; `docs/file-formats.md`: the list for track authors
- [x] 1.5 Run `openspec validate review-what-changed --strict`
