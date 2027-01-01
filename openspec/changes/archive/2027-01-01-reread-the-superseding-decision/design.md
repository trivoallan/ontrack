## Decisions

- **The decision in force is named, not the first one.** ontrack follows the chain of `supersedes:` to its end. When two decisions in force supersede the same ADR, both are named.
- **The copy takes the revision number alone.** It is out of force, so there is no ruling to write in it. `apply` then brings the track's check and instructions, as it does for any up-to-date copy. This is what carrying a ruling over already does.
- **The agent writes that number, after the answer.** ontrack cannot know the user answered. `apply` therefore still leaves a `revised` copy alone.
- **Changing the decision goes through the existing supersession prompt.** The new prompt sends the agent to `review <reference>` and repeats none of its steps.
- **The re-read comes last.** Without an argument, `review` first prints the ADRs to rule again, then the decisions to re-read on the next run, as it does for `proposed` ADRs.
- **A `carried` ADR stays `carried`, superseded or not.** Its revision changes no trait key, which is how a track says that nothing is to rule again. Named as the argument, it gives the re-read prompt when it is superseded.
- **`plan` reports the decisions after the tracks.** The categories and the ADR lines do not change, so a reader of `category` still finds `revised`.

## Alternatives

- A new category in `plan`: every reader of `category` would meet an unknown value, for an ADR that is still behind its track.
- An `apply` option that takes the revision: one more command to learn, for one line the agent can edit.
- Replacing the copy with the track's: it would lose the ruling the local decision refers to.
