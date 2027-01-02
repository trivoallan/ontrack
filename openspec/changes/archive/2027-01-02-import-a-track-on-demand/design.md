## Decisions

- **The entry is an object, empty for now.** Its presence is the switch. The next changes add keys to it, such as the subscribed domains.
- **An unknown key in an entry is refused.** A typo would otherwise select nothing, and nobody would notice. This departs from local/ADR-0031 (a repository declares its properties), where an unknown value counts as undeclared. The issue asks for the error: a mode read as undeclared would import the whole track.
- **The entry is read where the tracks are discovered.** `plan` and `apply` then report the same errors, and `apply` stops before its first write. The commands that print a prompt treat them as they treat any track they cannot read.
- **`available` is a category, not a flag.** A reader of `category` already sorts ADRs by it. `new` keeps its meaning: what `apply` will import.
- **An `available` ADR shares no trait key.** `plan` warns about keys two tracks declare, to have them ruled together. Nobody is asked to rule an ADR the repository has not selected.
- **The repository's key gets a schema of its own.** The schema of a track requires `adr`, which a repository that only installs tracks does not have.

## Alternatives

- A list of aliases, `"import": ["platform"]`: it leaves no room for what an entry will hold.
- Ignoring an entry for an unknown alias: after a rename, the track would import everything.
- One schema for both keys: `adr` could no longer be required of a track.
