---
title: Set up the propose and apply workflows
description: Give the workflows access to the model provider, let them open pull requests, create the labels and call the workflows.
---

Part of [Draft a change from a labelled issue](../draft-a-change-from-an-issue.md).

## 1. Let the workflow reach the model provider

The agent step stores no key. It exchanges the job's OIDC token for a
short-lived provider token, and the provider decides which workflow may do
so.

In the provider's console, register GitHub Actions as an issuer, create a
service account, and create a federation rule limited to your repository.
Use pattern matching, with the subject GitHub sends, which carries the
numeric identifiers of the owner and of the repository:

```text
repo:<owner>@<owner id>/<repo>@<repo id>:ref:refs/heads/main
```

`gh api repos/<owner>/<repo> -q '"\(.owner.id) \(.id)"'` prints both
identifiers. In a called workflow the subject names your repository, not
ontrack. A rule written as `repo:<owner>/<repo>:…` matches nothing, and the
first run fails on its first call.

Do not add a `job_workflow_ref` condition. Extra conditions are exact matches,
and that claim carries the SHA you pin, which changes at every update.

Then set four repository variables (Settings, Secrets and variables,
Actions, Variables). They are identifiers, not credentials:

| Variable | Value |
| --- | --- |
| `ANTHROPIC_FEDERATION_RULE_ID` | The federation rule |
| `ANTHROPIC_ORGANIZATION_ID` | The organization |
| `ANTHROPIC_SERVICE_ACCOUNT_ID` | The service account the rule targets |
| `ANTHROPIC_WORKSPACE_ID` | The workspace. Required as soon as the service account belongs to several: the exchange is refused without it |

## 2. Let GitHub Actions open pull requests

In Settings, Actions, General, Workflow permissions, tick "Allow GitHub
Actions to create and approve pull requests". Without it the proposal is
drafted, the branch is pushed, and the run fails when it opens the pull
request.

## 3. Create the labels

```sh
gh label create ontrack:propose --description "Draft a change proposal for this issue"
gh label create ontrack:apply --description "Start the apply session for this approved pull request"
```

Whoever can add a label can start a run, and each run costs one agent
session. On GitHub that means people with triage rights or more. You can use
other names: pass them as `label`.

## 4. Call `propose`

```yaml
# .github/workflows/propose.yml
name: propose

on:
  issues:
    types: [labeled]

permissions: {}

jobs:
  propose:
    # A called workflow can only lower the permissions it is given, so this
    # job grants what both of ontrack's jobs need. ontrack narrows them: the
    # job that runs the agent keeps `contents: read` and the identity token,
    # and the job that writes runs no agent.
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
    uses: trivoallan/ontrack/.github/workflows/propose.yml@<commit sha> # vX.Y.Z
    with:
      # Catalog entries, by name: `openspec`, `adr`, or both (the default).
      frameworks: openspec
      # label: ontrack:propose
```

`frameworks` enables entries of a closed catalog: the agent may only write
what they write. The [catalog](../propose-and-apply-workflows.md#the-catalog)
says what each entry lets it add.

## 5. Call `apply`

Create a Claude Code routine for your repository, put its identifier in a
variable and the token that fires it in a secret, and commit a
`.github/apply-session.md` that tells the session how to work.

```yaml
# .github/workflows/apply.yml
name: apply

on:
  pull_request_target:
    types: [labeled]

permissions: {}

jobs:
  apply:
    permissions:
      pull-requests: write
    uses: trivoallan/ontrack/.github/workflows/apply.yml@<commit sha> # vX.Y.Z
    with:
      routine_id: ${{ vars.APPLY_ROUTINE_ID }}
      # label: ontrack:apply
    secrets:
      # Name the secret: never `secrets: inherit`.
      fire_token: ${{ secrets.APPLY_FIRE_TOKEN }}
```

`pull_request_target` is safe here because ontrack's workflow checks out
nothing and runs nothing from the pull request. It reads the reviews, and
starts the session only when a person with write access approved the head
commit.

On a public repository, GitHub blocks `pull_request_target` unless an
Actions policy allows it, and every `apply` run ends in "Startup failure".
In Settings, Actions, Policies, add a policy that allows the event
`pull_request_target` for the workflow `.github/workflows/apply.yml` only.
The same policy through the API:

```sh
gh api -X POST repos/<owner>/<repo>/actions/policies --input - <<'JSON'
{"name": "apply: allow pull_request_target", "enforcement": "active",
 "conditions": {"workflow_path": {"include": [".github/workflows/apply.yml"], "exclude": []}},
 "rules": [{"type": "restrict_action_events", "parameters": {"allowed_events": ["pull_request_target"]}}]}
JSON
```

## Keep it up to date

Pin both calls to a commit SHA, with the tag in a comment, and let
Dependabot propose the updates: the
[reference](../propose-and-apply-workflows.md#the-files-in-full) gives the
`dependabot.yml`.
