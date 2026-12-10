---
title: review prompt contract
description: Which prompt ontrack review prints, and the rules every prompt follows, a contract.
---

An ADR stays `proposed` until someone rules. `review` prints a prompt that
asks a coding agent to rule them with you, one at a time: the agent proposes,
you agree, and only then does it write.

```bash
claude "$(npx -p @trivoallan/ontrack ontrack review)"           # every proposed ADR, in sequence
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0006)"  # this one alone
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0001)"  # an accepted one: supersede it
claude "$(npx -p @trivoallan/ontrack ontrack review ADR-0012)"  # a revised one: rule it again
```

Which prompt `review` prints depends on its argument and on the ADRs:

| Prompt | When |
| --- | --- |
| [Import](review-import.md) | Without an argument, when a track ships an ADR not imported yet |
| [Sequence](review-sequence.md) | Without an argument, once no ADR is new, for every `proposed` ADR |
| [Revision](review-revision.md) | For an ADR whose track revised the convention: named, or without an argument once no ADR is `proposed` |
| [One ADR](review-one-adr.md) | Named, for a `proposed` ADR |
| [Supersession](review-supersession.md) | Named, for an `accepted` ADR |

Every prompt:

- An argument with a `/` is a reference (`trivoallan/ADR-0006-commits`). Any other argument is a file name without `.md` (`ADR-0006-commits`) or an `adr:` identifier (`ADR-0006`), looked up in every directory. It must name exactly one ADR, and that ADR must be `proposed`, or `accepted` and not superseded.
- An ADR without a title is named by its path alone.
- Once the review is ruled, the agent proposes a tracking item for every ruling the repository does not follow yet, skipping those an item labelled `ontrack` already tracks, and creates only those you agree to, in the tracker your `tracking` trait names, with the label `ontrack` and a title that starts with the ruling (`[trivoallan/ADR-0015] secrets.guard: …`). Without a tracker, it lists them.
- `review` never writes a file and makes no network call. Two decided ADRs sharing a trait key do not stop it.
- It exits with `2` when it prints a prompt, because a ruling is pending. With no new, no `proposed` and no revised ADR it exits with `0`, says so on standard error and prints nothing, so that no agent receives that sentence as a prompt. An unknown or ambiguous name, a `rejected` ADR, or one already superseded, is an error, with `1`, unless the ADR is revised.

Any change to a prompt goes through its page first.
