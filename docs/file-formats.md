---
title: File formats
description: What ontrack reads and writes in the four files it works on - the ontrack key of a track and of a repository, the frontmatter of an ADR, and the instructions block of AGENTS.md.
---

ontrack works on four files. These pages say what it reads in each, what it
writes, and what it leaves to you.

| File | Where | Written by |
| --- | --- | --- |
| [`package.json`](file-formats/the-ontrack-key-of-a-track.md) of a track | The track's repository | The track's author |
| [`package.json`](file-formats/visibility.md) of a repository, its `ontrack` key | Each repository | The repository |
| [An ADR](file-formats/the-frontmatter-of-an-adr.md) | The track, then `docs/adr/` in each repository | The track, then the repository |
| [`AGENTS.md`](file-formats/the-instructions-block-in-agentsmd.md) | The root of each repository | ontrack, between two markers |

## Read on

- [The ontrack key of a track](file-formats/the-ontrack-key-of-a-track.md): what makes an npm package a track.
- [Visibility](file-formats/visibility.md): how a private track and a public repository are told apart.
- [On-demand import](file-formats/on-demand-import.md): how a repository imports only some ADRs of a track.
- [The frontmatter of an ADR](file-formats/the-frontmatter-of-an-adr.md): the keys ontrack reads.
- [Status and revision](file-formats/status-and-revision.md): what the status decides, and how a revision is compared.
- [How the frontmatter is read](file-formats/how-the-frontmatter-is-read.md): the parsing rules, and the keys that belong to the track.
- [The instructions block in AGENTS.md](file-formats/the-instructions-block-in-agentsmd.md): the lines ontrack writes for coding agents.
