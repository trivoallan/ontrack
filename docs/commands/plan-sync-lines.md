---
title: plan check and instructions lines
description: The lines ontrack plan prints under an ADR whose check or instructions would change, a contract.
---

Under a `check` or an `instructions` ADR line, `plan` shows what `apply` would
write, so you read it first. The other lines are in the [plan output contract](plan-output.md).

- A `check` line is followed by the `check:` line that would go (four spaces, `- `) and the one that would come (four spaces, `+ `), so you read the command before `apply` writes it:

  ```
  trivoallan: 1 check, 13 unchanged
    check         ADR-0006-commits
      - check: exit 0
      + check: npx commitlint --last
  ```

  The `check:` line is the first one at column zero in the frontmatter. Only an ADR that is up to date can be `check`: a `revised` ADR gets its check once you have ruled again.
- When the `instructions:` lines differ, the ADR line is followed, after any `check:` lines, by each instruction of your copy (four spaces, `- `), then each instruction of the track (four spaces, `+ `). An ADR whose `check:` line and instructions both differ is `check`, and shows both:

  ```
  engineering: 1 instructions, 26 unchanged
    instructions  ADR-0002-localization
      - Write in French.
      + Write in French from the first draft.
      + Restate the idea, do not follow the source sentence.
  ```

  The lines compared are the `instructions:` line and its `- ` items, as written; the lines shown are the instructions they hold.
- A `revised` line is followed by its instructions lines in the same format, when they differ, so that you read the instructions the new revision brings before you rule on it again. No check line follows it, and `apply` writes neither: they reach your copy and `AGENTS.md` once you have ruled.

  ```
  engineering: 1 revised, 26 unchanged
    revised       ADR-0006-commits (revision 1 → 2)
      + Write the commit message in the imperative mood.
  ```

Any change to this format goes through this page first.
