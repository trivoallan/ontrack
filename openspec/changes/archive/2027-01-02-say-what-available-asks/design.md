## Decisions

- **On standard output, under the counts.** The agent asks what `available` means where it reads the word. The `next:` lines on standard error announce a step to take, and here there is none.
- **Once per run.** Every track imported on demand has such ADRs for as long as it is installed, so a line per track would repeat itself at each run.
- **The track is named when it is the only one.** With several, one name would pass for the only track concerned, so the command holds `<track>`.
- **"To record" as well as "to do".** The agent that drafted a tracking item knew there was nothing to import. It did not know that postponing leaves nothing to write.
- **Left out of `remaining:`.** After a run, `apply` lists what still needs a person, and an available ADR does not.

## Alternatives

- Explain the category in the instructions block of `AGENTS.md`: each session would load it, for a word only `plan` prints.
- Explain every category: the others name something to do, and `plan` already says what.
