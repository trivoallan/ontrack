---
title: Highlights of 0.11.0
description: What ontrack 0.11.0 brings to adopters, and what they must do after upgrading.
---

**`AGENTS.md` now runs ontrack in a fresh checkout.** Agents read `AGENTS.md` before anything is installed, where `npx ontrack` downloads an unrelated package from the registry. Every command ontrack prints, in the instructions block, its prompts, the next step of `apply` and its errors, now says `npx -p @trivoallan/ontrack ontrack`, installed or not.

**`plan` shows more before you rule.**

- Under a `revised` ADR, `plan` prints the instructions the new revision adds and drops (`+ ` / `- `), and `plan --json` carries them. `apply` still writes them to `AGENTS.md` only once you rule again.
- After the last track, `plan` warns about each trait key that ADRs of more than one track declare, so you rule on them together. A warning: the exit code does not change.
- With no track, `plan` offers one as optional instead of as the next step.

**`decide` and `suggest` work in a repository with no ADR yet.** The prompts give the file name, the slug and the frontmatter keys with their shape inline, ask for the title under `title:`, say which language the new ADR is written in, and say what to do with a check the existing history would fail. Every prompt also says that exit code `2` means "a prompt to follow", not a failure.

## What you must do

- **Run `npx ontrack apply` after upgrading.** The instructions block changed: until you apply, `plan` reports `AGENTS.md: instructions block out of date` and exits with `2`.
- Nothing else: no ADR of yours changes.

This release ships no ADR for other repositories. ontrack records one new decision of its own, [local/ADR-0034](https://github.com/trivoallan/ontrack/blob/main/docs/adr/local/ADR-0034-each-release-records-a-devex-review.md): each release records a devex review, the first being [devex.md](https://github.com/trivoallan/ontrack/blob/main/docs/releases/v0.11.0/devex.md).
