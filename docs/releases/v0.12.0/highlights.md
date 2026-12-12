---
title: Highlights of 0.12.0
description: What ontrack 0.12.0 brings to adopters, and what they must do after upgrading.
---

**A check reads the ruling, not the ADR.** `ontrack check` now gives each command `ONTRACK_TRAITS`: the decided traits of every ADR in force, merged into one JSON object, `{}` when none is decided. A check verifies what the repository ruled without parsing frontmatter or following `supersedes:` itself:

```sh
node -e 'const t = JSON.parse(process.env.ONTRACK_TRAITS); process.exit(t.commits?.tool ? 0 : 1)'
```

The `decide` and `suggest` prompts now ask for a check that reads this variable. A traits block that is not valid YAML now stops `check` with [`E210`](https://trivoallan.github.io/ontrack/error-messages/#e210) before any command runs.

**A revision that keeps the trait keys keeps your ruling.** When a track revises a convention you accepted without adding, removing or renaming a trait key, `plan` shows it as `carried`. `apply` takes in the new `revision:`, `check:` and `instructions:` and keeps your ruling, with no `review`. If your copy's frontmatter is not valid YAML, `plan` says so under the ADR instead of silently keeping it `revised`. See [Revise a convention](https://trivoallan.github.io/ontrack/revise-a-convention/).

**Only `--json` is a contract.** The `--json` documents and their schemas under `schema/` are the only output a script may depend on. The text output of a command, and the text of the prompts, are written for people and coding agents and may change in a minor version. `--json` is an option of `ontrack`, written `ontrack --json <command>`. `ontrack <command> --json` still works.

**A shorter commands reference.** Reference › Commands has one page per command, in the order you meet them, and each shows a tested example of its output and links to its schema. The former contract pages redirect to their command, or to [What the agent does during a review](https://trivoallan.github.io/ontrack/how-it-works/what-the-agent-does-during-a-review/).

## What you must do

- **If a script parses the text output of ontrack, move it to `--json`.** Nothing promises it will stay the same.
- **If a script reads `--json plan` or `--json apply`, accept the new category `carried` and the new field `invalidYaml`.**
- Nothing else: no ADR of yours changes, and the instructions block of `AGENTS.md` is the same.

This release ships no ADR for other repositories. ontrack records four decisions of its own:

- [local/ADR-0037](https://github.com/trivoallan/ontrack/blob/main/docs/adr/local/ADR-0037-ontrack-hands-the-decided-traits-to-each-check.md): ontrack hands the decided traits to each check.
- [local/ADR-0038](https://github.com/trivoallan/ontrack/blob/main/docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md): only the `--json` output is a contract.
- [local/ADR-0035](https://github.com/trivoallan/ontrack/blob/main/docs/adr/local/ADR-0035-each-release-commits-its-devex-review-and-highlights.md), superseded by [local/ADR-0036](https://github.com/trivoallan/ontrack/blob/main/docs/adr/local/ADR-0036-each-release-commits-its-highlights-and-a-devex-review-when-the-cli-changed.md): each release commits its highlights, and a devex review when the CLI changed. This release's review is [devex.md](https://github.com/trivoallan/ontrack/blob/main/docs/releases/v0.12.0/devex.md).
