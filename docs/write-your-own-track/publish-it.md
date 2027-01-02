---
title: Publish your track
description: Publish a track to npm, and say what it proposes.
---

Part of [Write your own track](../write-your-own-track.md).

## 4. Publish it

First add the keyword `ontrack-tracks` to its `package.json`. On the public
registry, the keyword is how a person [finds your track](../find-a-track.md):

```json
"keywords": ["ontrack-tracks"]
```

Then publish the track to an npm registry, as you would any package:

```bash
npm publish
```

On the public registry, the first release of a scoped package needs
`npm publish --access public`.

A repository then installs it by its name:

```bash
npm i -D @acme/platform
```

The namespace is that name without the scope: the ADRs land in
`docs/adr/platform/`. A repository that has another track of that name
[installs one of them under an alias](../find-a-track.md#when-two-tracks-have-the-same-name).

In the trial repository, replace the `file:` dependency with this one before
you commit.

A track can also be installed from its git repository, with
`git+https://github.com/<owner>/platform.git`. npm 12
fetches no git dependency by default: each repository then needs
`allow-git=root` in its `.npmrc`.

### Say what the track proposes

A repository that installs your track receives every convention in it. Write
a README, which the registry and the git host both show, so that a person
can judge the track before installing it:

- how many conventions it ships, and on which subjects;
- which conventions carry a `check` command, because that command runs in the
  repository that accepts the ADR.

ontrack does not read the README.
