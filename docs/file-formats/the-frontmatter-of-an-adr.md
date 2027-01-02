---
title: The frontmatter of an ADR
description: The frontmatter keys of an ADR that ontrack reads.
---

Part of [File formats](../file-formats.md).

An ADR is a Markdown file with a frontmatter. ontrack reads eleven keys of it.
Any other key belongs to the track, which decides the rest of the format and
how to check it.

This is an ADR as its track ships it, then the same ADR once a repository
has ruled:

```yaml
---
adr: ADR-0006
title: Commits
status: proposed
revision: 1
check: npx --no-install ontrack-engineering-check ADR-0006
supersedes: []
traits:
  commits:
    scopes:
    tool:
---
```

```yaml
---
adr: ADR-0006
title: Commits
status: accepted
revision: 1
check: npx --no-install ontrack-engineering-check ADR-0006
supersedes: []
traits:
  commits:
    scopes: [api, web]
    tool: commitlint
---
```

## The keys ontrack reads

| Key | Value | Filled by | What ontrack does with it |
| --- | --- | --- | --- |
| `adr` | A string. Defaults to the file name without `.md`. | The track | Identifies the ADR in `review <adr>` and in `supersedes`. |
| `title` | A string. Surrounding quotes are removed. Defaults to the first `# ` heading of the body. | The track | Shows it in `plan` and in the headings of the instructions block. |
| `revision` | An integer, written with digits only. | The track | Compares the repository's value with the track's. See [below](status-and-revision.md#how-revision-is-compared). |
| `rule_again` | A list of revisions of this ADR, from 2 up: `[2, 4]` or one number on the line, or one `- item` per line below. Optional. | The track | Asks for a new ruling from a repository that ruled before one of them, even when no trait key changed. See [below](status-and-revision.md#when-the-track-asks-for-a-new-ruling). |
| `domain` | One domain, as free text, never a list. Optional. | The track | Selects the ADR in a repository that [subscribes to the domain](on-demand-import.md#subscribe-to-a-domain). Changing it needs no new revision. |
| `requires` | A list of ADRs of the same track, written as for `supersedes`, or one name on the line. Each is an identifier or a file name without `.md`. Optional. | The track | Imports these ADRs with this one, in a repository that [selects it](on-demand-import.md#required-adrs). Changing it needs no new revision. |
| `status` | `proposed`, `accepted` or `rejected`. | The repository | Decides how the ADR is treated. See [below](status-and-revision.md#what-status-decides). |
| `check` | A shell command, on one line. | The track | Runs it in `check`, once the ADR is `accepted`. `apply` copies the track's line into the repository's copy. |
| `instructions` | A list of sentences for coding agents, one `- item` per line below. | The track | Writes them under the ADR's traits in the instructions block, once the ADR is `accepted`. `apply` copies the track's lines into the repository's copy. |
| `supersedes` | A list of ADRs: `[ADR-0003]` on the line, or one `- item` per line below. | The repository | Treats each ADR named by an `accepted` ADR as superseded. |
| `traits` | An indented block. | The track ships the keys, the repository fills the values | Copies the block as it is into the instructions block, once the ADR is `accepted`. |
