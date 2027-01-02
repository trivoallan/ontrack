## Decisions

- **The track lists the revisions in the frontmatter.** A repository can jump over several revisions, so a flag on the current one would lose the earlier requests. A list keeps them all, in one line.
- **ontrack never reads the request in the text.** The `Revision <N>:` items stay prose for people and agents.
- **An invalid entry stops carrying over.** ontrack cannot tell which revision it meant. Asking once too often is safer than staying silent.
- **An invalid entry alone leaves the exit code.** The repository cannot correct the track, as with an unknown entry of `requires:`.
- **The list is read as YAML.** A line by line reading would drop an entry of a list written over several lines.
- **The prompt asks to check the values whose key did not move.** Its steps otherwise keep them, which is what the track wants reviewed.

## Alternatives

- A word in the `Revision <N>:` item: a change of wording would change the exit code.
- A second number, such as the last revision that asks for a ruling: shorter, but it does not say which revisions a repository missed.
- Exit with `2` on every carried revision: a repository would act on changes that ask nothing of it.
