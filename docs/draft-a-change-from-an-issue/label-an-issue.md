---
title: Label an issue
description: Ask for a change by labelling an issue, and read the pull request the workflow opens.
---

Part of [Draft a change from a labelled issue](../draft-a-change-from-an-issue.md).

Pick an open issue that says what it asks for, and add the label. The label
is removed when the run ends, whatever the outcome: adding it again is how
you start another run.

| What you see | It means | Do |
| --- | --- | --- |
| A draft pull request on `feat/<issue>-<name>` | The proposal was written | Read every file, the task list included, before running an agent or a command on the branch |
| "No change was opened" on the issue | The work is already done, or the issue does not say what it asks for | Read the agent's reasons in the run summary; rewrite the issue and label it again |
| "A proposal branch already exists" | A branch `feat/<issue>-*` is on the remote | Delete the branch to start over |
| "This issue is closed" | A proposal is only drafted for an open issue | Reopen it first |
| "The proposal run failed" | See below | |

The pull request is opened with the job's token, so no workflow starts on its
first commit. Your required checks run on the first push a person makes.

The text the agent reads is the title and body the issue had when the label
was added, without its HTML comments. An edit made afterwards is not read.
