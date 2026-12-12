## Context

A revised ADR is `revised` whatever moved in the track's copy. Ruling it again replaces the copy with the track's and writes the ruling back, which is mechanical when no trait key moved. #373 asks `apply` to do it.

## Decisions

- **The test is the trait keys.** Keys are compared at any depth; values never count, since the track's are empty and the repository's are its ruling. A value the repository wrote as a list or a mapping under a key the track leaves as a leaf is still that key's value. This answers the first open question of #373: a change of recommendation alone, which lives in the text, does not ask for a ruling. A track that wants one changes a key.
- **No `editorial` flag.** The keys already say whether a ruling can hold, without a new frontmatter key for tracks to maintain. This answers the second open question.
- **Only an `accepted` copy is carried.** A `rejected` copy has removed its `traits:` block, so there is nothing to compare; a `proposed` one has no ruling. Both stay `revised`.
- **An ADR without trait keys is not carried.** Its decision lives in its text and instructions, so equal (empty) keys say nothing of what moved.
- **The copy keeps its text.** #373 says the track's text moves. ontrack cannot merge it mechanically: a ruled copy rewrites the track's body (status section, removed ruling guide, reasons for departures). `apply` moves the `revision:`, the check line and the instructions lines, which the track owns, and leaves the body as ruled. The track's text stays readable in its copy, and `review <adr>` takes the ruling again.
- **The exit code.** A `carried` ADR alone gives `0`, so that importing an editorial release passes CI. It gives `2` when its check or instructions differ, as a `check` or `instructions` ADR does, since those reach `AGENTS.md` and `check`.
- **The keys are read with `yaml`.** The dependency is already approved (ADR-0037 change). A frontmatter it cannot read is "keys differ": the ADR stays `revised`.

## Risks

- A track that changes a recommendation without a key gets no new ruling. `review` lists the carried ADRs before `apply`, and `apply` prints each one.
- A consumer of `plan --json` that switches on `category` meets a new value. The schemas allow it; the text output is not a contract (ADR-0038).
