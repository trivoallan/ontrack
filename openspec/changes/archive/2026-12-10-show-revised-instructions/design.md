## Context

`planTrack` reads the instructions lines of both copies only for an up-to-date ADR, and `apply` synchronizes any ADR that carries an `instructions` change.

## Decisions

- **Read the instructions of a `revised` ADR too**, and keep them on the planned ADR when they differ. The check line is left out: #299 asks for the instructions, and a `revised` ADR gets its check once it is ruled again.
- **Reuse `changeLines`**: the `- ` / `+ ` lines are the ones an `instructions` ADR already prints, so the text and the JSON need no new format.
- **Synchronize by category, not by the presence of a change.** `apply` synchronizes only `check` and `instructions` ADRs. Otherwise the instructions of a `revised` ADR would be written before the repository rules, against the `apply` requirement "Revised ADR does not get the new instructions".

## Risks

- A consumer of `plan --json` that took a non-null `instructions` to mean "category `check` or `instructions`" now meets it on a `revised` ADR. The key keeps its meaning, the instructions of both copies, so this is not a breaking change.
