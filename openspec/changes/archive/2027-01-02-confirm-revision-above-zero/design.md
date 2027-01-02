## Decisions

- **One definition, in `plan`.** `plan` offers the confirm command, so `apply` accepts exactly what `plan` offers.
- **`E205` stays as it is.** Its message already speaks of an ADR with no upstream revision.

## Alternatives

- Correct the condition in `apply` alone: the two definitions could drift apart again.
- Refuse `revision: 0` when a track is published: tracks already published would keep the problem.
