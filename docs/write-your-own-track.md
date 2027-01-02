---
title: Write your own track
description: Create a track for your own conventions - ontrack init writes its skeleton, you write one ADR - try it against a repository, and publish it.
---

This guide shows how to create a track that holds your own conventions,
try it against one repository, and publish it for the others.

You need Node 22.18 or later, and to have gone through the
[tutorial](tutorial.mdx) once. The examples name the track
`platform-governance` and install it under the alias `platform`.

## 1. Create the package

A track is an npm package. Create its directory, and let ontrack write the
skeleton:

```bash
mkdir platform-governance
cd platform-governance
npx -p @trivoallan/ontrack ontrack init --track
```

```json
{
  "name": "platform-governance",
  "version": "0.1.0",
  "keywords": ["ontrack-tracks"],
  "files": ["adr/"],
  "ontrack": { "adr": "adr", "namespace": "platform-governance" }
}
```

`adr` names the directory of the ADRs. `namespace` is the alias you propose
to repositories; one may pick another, as below with `platform`.
[`ontrack init`](commands/init.md) also writes a README.

## 2. Write a first convention

Add one Markdown file per convention in `adr/`. Write it as a proposal: the
status is `proposed`, the revision is `1`, and the trait keys are empty.

```markdown
---
adr: ADR-0001
title: Commits
status: proposed
revision: 1
supersedes: []
traits:
  commits:
    scopes:
    tool:
---

# Commits

## Context

Without a list of scopes, each commit invents one, and the history cannot be
filtered.

## Decision

We recommend `tool: commitlint`. List the scopes of this repository under
`scopes`.
```

Name each top trait key after its subject, as `commits` here: `plan` warns a
repository when two tracks declare the same key.

To let repositories [subscribe to a domain](file-formats/on-demand-import.md#subscribe-to-a-domain)
of your track, name it in each ADR under `domain:`, such as `domain: quality`.
Use the same names in the table of your README.

When an ADR presumes others of your track, list them under `requires:`, such as
`requires: [ADR-0002]`. A repository that selects it
[imports those too](file-formats/on-demand-import.md#required-adrs).

Save it as `adr/ADR-0001-commits.md`. The file name, without `.md`, is how
`plan` and `apply` name the ADR.

The body is yours. Say what you recommend and why: it is what a person, or
the agent that `ontrack review` briefs, reads before ruling.
[File formats](file-formats/the-frontmatter-of-an-adr.md) lists the keys
ontrack reads and how to write them.

## 3. Try it against a repository

Before you publish, install the track from its directory into a repository
next to it:

```bash
cd ../service
npm i -D @trivoallan/ontrack
npm i -D platform@file:../platform-governance
npx -p @trivoallan/ontrack ontrack plan
```

```
platform: 1 new, 0 unchanged
  new           ADR-0001-commits
```

Then import the convention:

```bash
npx -p @trivoallan/ontrack ontrack apply
```

```
platform: 1 imported
  imported      ADR-0001-commits
AGENTS.md: instructions block created
```

The ADR is now in `docs/adr/platform/`, and `AGENTS.md` lists it under "Not
yet decided". Rule on it with `claude "$(npx -p @trivoallan/ontrack ontrack review)"` to see your
convention the way a repository will.

npm installs a `file:` dependency as a link. Each change you make in the
track shows in the next `npx -p @trivoallan/ontrack ontrack plan`, with no reinstall. The track
needs no commit and no publish for this.

## Next step

- [Publish your track](write-your-own-track/publish-it.md): step 4, and what the README says.
- [Tell agents how to apply a convention](write-your-own-track/tell-agents-how-to-apply-a-convention.md), with instructions beside its traits.
- [Revise a convention](revise-a-convention.md) once repositories have ruled on it.

## Go further

- Read [how ontrack works](how-it-works.md) for the model behind these
  steps: the pieces, the life of a convention, and the cycle.
- Have a convention name the command that verifies its ruling, in a `check`
  key. [`ontrack check`](commands/check.mdx) runs it in each
  repository that accepted the ADR. The command reads what the repository
  ruled from `ONTRACK_TRAITS`, one JSON object, and never parses an ADR:
  `node -e 'const t = JSON.parse(process.env.ONTRACK_TRAITS); process.exit(t.commits?.tool ? 0 : 1)'`.
  It exits with `78` when the ruling leaves it nothing to verify. Write it in
  any language, and see [`ontrack check`](commands/check.mdx).
- Let your editor check the `ontrack` key as you type, with the
  [published JSON Schema](file-formats/the-ontrack-key-of-a-track.md).
- See how a person [finds a track](find-a-track.md) to install, yours
  included.
- Read [trivoallan/ontrack-engineering](https://github.com/trivoallan/ontrack-engineering), a
  track in use.
