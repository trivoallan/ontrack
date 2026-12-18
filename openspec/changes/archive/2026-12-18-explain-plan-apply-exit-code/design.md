## Decisions

- **On standard error, last.** Standard output keeps its format, as for the `next:` lines. The note comes last, where a reader of the exit code looks.
- **Two wordings.** For `plan`, `2` means changes are pending. For `apply`, it means something left still needs a person.
- **A track is its `ontrack` key.** A `package.json` with a name and an `ontrack` key that has `adr` is the test track discovery uses for a dependency. The commands reuse the `file:` install that `init --track` prints, with the same quoting.
