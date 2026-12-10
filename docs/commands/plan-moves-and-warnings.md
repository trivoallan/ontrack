---
title: plan moves and warnings
description: The lines ontrack plan prints after the ADR lines, a contract.
---

After the ADR lines of a track, and after the last track, `plan` prints these
lines when they apply. The ADR lines are in the [plan output contract](plan-output.md).

- A rename, when the track was installed under another alias before: the track has no `docs/adr/<alias>/`, and exactly one other folder of `docs/adr/` (not `local`, not the alias of an installed track) holds at least one file the track ships. The ADRs are classified against that folder, as if the rename were done, and the ADR lines are followed by `rename: docs/adr/<old>/ → docs/adr/<alias>/`. It counts as a change to make: exit code `2`. Two folders that could be the old one for a track, or one folder that could be the old one for two tracks, make `plan` fail with exit code `1`.
- A flat-layout migration (`docs/adr/<file>` that belongs to the track but is not under `docs/adr/<alias>/`) is always shown: `migration: <n> file(s) docs/adr/ → docs/adr/<alias>/`, then one `move` line per file.
- Your own ADRs live in `docs/adr/local/`. Those still placed directly in `docs/adr/` (the root files no track ships) are shown the same way, after the last track: `migration: <n> file(s) docs/adr/ → docs/adr/local/`, then one `move` line per file.
- The last line of a track whose `ontrack` key declares `"visibility": "private"` (see [File formats](../file-formats/visibility.md)): `  visibility: private track, public repository` when your `package.json` declares `"ontrack": { "visibility": "public" }`, which counts as a change to make (exit code `2`); `  visibility: private track; declare this repository's visibility in its package.json` when it declares none, which does not change the exit code. Nothing when your repository declares `private`, or the track does not declare `private`. With or without `--all`.
- After the last track, the `supersedes:` entries of your `accepted` ADRs that designate no ADR: `supersedes: <n> reference(s) to no ADR`, then one line per entry, sorted by reference: two spaces, `unresolved` in the 12-character column, two spaces, the reference of the ADR that holds it, ` supersedes `, and the entry as written. An entry designates an ADR by its `adr:` identifier, or else its file name without `.md`, prefixed by `<namespace>/` when it is not in the same folder: `ADR-0022` or `local/ADR-0022`, not `ADR-0022-a-package-of-questions-is-called-a-track`. Each one counts as a change to make: exit code `2`.

  ```
  supersedes: 1 reference to no ADR
    unresolved    local/ADR-0027-a-track-ships-conventions supersedes ADR-0022-a-package-of-questions-is-called-a-track
  ```

- Then the ADRs whose `status:` is not `proposed`, `accepted` or `rejected`, a misspelling or a missing key, which every command ignores: `status: <n> ADR(s) ignored, not proposed, accepted or rejected`, then one line per ADR, sorted by reference: two spaces, `unknown` in the 12-character column, two spaces, its reference, then `(status: <value>)`, or `(no status)`. Each one counts as a change to make: exit code `2`.

  ```
  status: 1 ADR ignored, not proposed, accepted or rejected
    unknown       engineering/ADR-0001-record-architecture-decisions (status: acepted)
  ```

- Then the trait keys that ADRs of more than one track declare, which the repository would meet as [E203](../error-messages.md#e203) once it accepts them both: `traits: <n> key(s) declared by more than one track, rule on them together`, then one line per key, sorted: two spaces, `shared` in the 12-character column, two spaces, the dotted key, ` in `, and the references of the ADRs, sorted and separated by `, `. The keys are read from the track's copy; a leaf of one ADR clashes with any key path of the other, as in E203. An ADR whose copy you `rejected` is left out, and so is a key every ADR of which you `accepted`. A warning: the exit code does not change.

  ```
  traits: 1 key declared by more than one track, rule on them together
    shared        forge.vendor in engineering/ADR-0011-forge, platform/ADR-0004-forge
  ```

Any change to this format goes through this page first.
