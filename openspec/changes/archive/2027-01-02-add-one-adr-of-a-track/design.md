## Decisions

- **The copy is the selection.** No configuration records it, so nothing can disagree with the files.
- **`add` reuses the import of `apply`.** Both write the same bytes, and the next change to an import reaches both.
- **The name rules are shared, the errors are not.** `review` looks among the ADRs the repository holds, `add` among those the track ships. What to do next differs, so each has its codes.
- **A reference is compared with the whole alias.** It is never split on a `/`, which an alias may come to hold.
- **The rename is checked before the name.** Any import into a track that waits for a rename would hide it.
- **The visibility warning stays on standard error under `--json`.** `apply` does the same, and a private ADR in a public repository must not go unseen.

## Alternatives

- An option of `apply`, such as `--only`: `apply` exits with `2` when other ADRs are pending, which would read as a failure here.
- Moving the old folder from `add`: a rename concerns every ruling of the track, which the user did not ask about.
