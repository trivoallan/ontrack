---
title: Why you call ontrack's workflows
description: Why a repository calls ontrack's propose and apply workflows by commit SHA instead of copying them, and what that costs.
---

The `ontrack:propose` and `ontrack:apply` labels run two workflows that live
in ontrack. Your repository calls them with a few lines of YAML, pinned to a
commit. These pages explain why they are not copied into each repository, and
what that choice costs. [ADR-0004](adr/local/ADR-0004-other-repositories-call-the-propose-and-apply-workflows.md)
records the decision.

## Most of a workflow is its security posture

`propose` turns the text of an issue, which anyone can write, into a branch
of your repository. The text is untrusted; what keeps it from reaching more
than planning files is how the workflow is cut:

- the agent runs in a job whose token can only read, and stores no key: it
  exchanges the job's identity token for a short-lived token of the model
  provider;
- the agent may only write what the frameworks you enabled write;
- the job that pushes runs no agent, and accepts only new planning files.

`apply` does even less with the pull request: it checks out nothing, reads
the reviews, and starts a session only when a person with write access
approved the head commit.

```mermaid
flowchart TD
  issue["Issue, written by anyone"] -- "a maintainer adds ontrack:propose" --> caller1["Your propose.yml"]
  caller1 -- "uses: …/propose.yml@sha" --> draft
  subgraph ontrack_propose["ontrack's propose workflow"]
    draft["draft job: the agent, read-only token,<br/>writes only what the catalog enables"]
    publish["publish job: no agent,<br/>accepts only new planning files"]
    draft -- "patch" --> publish
  end
  draft -. "OIDC token exchange" .-> provider["Model provider"]
  publish -- "pushes the branch" --> pr["Draft pull request"]
  pr -- "a person with write access<br/>approves the head commit" --> approved["Approved pull request"]
  approved -- "a maintainer adds ontrack:apply" --> caller2["Your apply.yml"]
  caller2 -- "uses: …/apply.yml@sha" --> gate
  subgraph ontrack_apply["ontrack's apply workflow"]
    gate["gate: checks the approval,<br/>checks out nothing"]
  end
  gate -- "fires your routine" --> session["Claude Code session<br/>implements the change with you"]
```

Copied into each repository, that posture would drift copy by copy: a fix
made in one would not reach the others. Called, it is maintained in one
place, and a fix reaches every caller as a Dependabot pull request.

## Read on

- [What a caller decides](why-you-call-ontracks-workflows/what-a-caller-decides.md): names, a pin, the cost, and the other ways.

## Related

- [Draft a change from a labelled issue](draft-a-change-from-an-issue.md)
  sets them up.
- [Propose and apply workflows](propose-and-apply-workflows.md) lists their
  inputs, and what a calling repository holds.
