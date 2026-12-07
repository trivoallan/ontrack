---
title: When a run fails
description: What to do when a propose or apply run fails, and how to keep the workflows up to date.
---

Part of [Draft a change from a labelled issue](../draft-a-change-from-an-issue.md).

Open the run linked in the comment.

| Where | What it shows | Likely cause |
| --- | --- | --- |
| The `catalog` step | `not in the catalog`, or a trait the run does not enable | `frameworks` names an unknown entry, or your `changes` trait names a framework you did not enable |
| The agent step fails at once, and the next step prints a provider error | The token exchange was refused | The subject of the federation rule, the service account it targets, or a missing `ANTHROPIC_WORKSPACE_ID` (step 1) |
| The step after the agent lists `denied:` lines | A tool call the permission rules refused | The agent needed a command or a path outside the rules; the run summary says what stopped it |
| `refused: <status> <mode> <path>` in `publish` | The agent wrote something other than a new file of an enabled entry | Nothing to fix: the filter did its job. Label again, or write the proposal by hand |
| `publish` fails on `gh pr create` | Actions may not open pull requests | Step 2 |
| The `apply` run ends in "Startup failure", with no job and no comment | GitHub blocks `pull_request_target` on a public repository | The policy of step 5 |

## Keep it up to date

Pin both calls to a commit SHA, with the tag in a comment, and let
Dependabot propose the updates: the
[reference](../propose-and-apply-workflows.md#the-files-in-full) gives the
`dependabot.yml`.
