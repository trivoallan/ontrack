---
title: The ontrack key of a track
description: The ontrack key a track's package.json carries, and what ontrack reads in it.
---

Part of [File formats](../file-formats.md).

A track is an npm package whose `package.json` has an `ontrack` object.

```json
{
  "name": "@trivoallan/ontrack-engineering",
  "ontrack": { "adr": "adr", "namespace": "ontrack-engineering" }
}
```

| Property | Type | Required | Meaning |
| --- | --- | --- | --- |
| `adr` | string | Yes | The directory that holds the ADRs, relative to the package. It must stay inside the package. |
| `namespace` | string | No | The namespace the track proposes, for information only. A value that is not a string counts as absent. |
| `visibility` | `public` or `private` | No | Who can read the track's ADRs. Any other value counts as absent. See [Visibility](visibility.md). |

- Unknown properties are accepted and ignored.
- A dependency whose `ontrack` is absent, or is not an object, is not a
  track. ontrack skips it.
- The namespace in effect is the name the repository installs the track
  under, without its scope, whatever `namespace` proposes. A track installed
  as `@scope/name` has the namespace `name`, and one installed under an npm
  alias has that alias.
- Two tracks with the same namespace are [an error](../error-messages.md#e116).
  So is a track whose namespace is `local`, the one of the repository's own
  ADRs.
- Every `.md` file directly in the `adr` directory is an ADR. Subdirectories
  are not read.
