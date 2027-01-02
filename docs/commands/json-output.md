---
title: JSON output
description: What ontrack prints under --json, and the schema of each document.
---

`--json` is an option of `ontrack`, not of each command: `ontrack --json
<command>`. Every command then prints one JSON document on standard output, in
place of the text, with the same facts, and every error one on standard error,
a usage error included. `ontrack <command> --json` is read the same way.

These documents are the only output a script may depend on. The text form,
and the text of a prompt, are written for people and coding agents, and a
minor version may change them: parse the document, not the text.

- A document starts with `$schema`, the address of its own schema (see the
  table below). A validator or an editor finds the schema from the document
  alone, and each key's meaning is in its schema.
- Every key is always present. Where the text prints nothing, the value
  is `null`, or an empty list.
- A path is relative to the repository, with forward slashes.
- The exit codes do not change.
- Nothing else is printed, except warnings on standard error: those of `apply`
  and `add` on visibility and on a
  [mistyped key](../file-formats/on-demand-import.md#errors-and-schema), and
  that of `add` on a requirement. The lines the text form writes on standard error
  (the next step of `apply` and of `plan`, the `nothing to review` line of
  `review`) are keys of the document.
- A key may be added in a later version. A key is not removed or given
  another meaning without a breaking change.

Each document has a JSON Schema, published in the repository and shipped in
the package under `schema/`:

| Document | Schema |
| --- | --- |
| [`ontrack --json plan`](plan.mdx#json-output) | [`schema/plan.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/plan.schema.json) |
| [`ontrack --json apply`](apply.mdx#json-output) | [`schema/apply.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/apply.schema.json) |
| [`ontrack --json add`](add.md#json-output) | [`schema/add.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/add.schema.json) |
| [`ontrack --json check`](check.mdx#json-output) | [`schema/check.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/check.schema.json) |
| [`ontrack --json instructions`](instructions.mdx#json-output) | [`schema/instructions.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/instructions.schema.json) |
| [`ontrack --json review`](review.md#json-output) | [`schema/review.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/review.schema.json) |
| [`ontrack --json suggest`](suggest.md#json-output) | [`schema/suggest.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/suggest.schema.json) |
| [`ontrack --json decide`](decide.md#json-output) | [`schema/decide.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/decide.schema.json) |
| [`ontrack --json init --track`](init.md#json-output) | [`schema/init.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/init.schema.json) |
| An error | [`schema/error.schema.json`](https://github.com/trivoallan/ontrack/blob/main/schema/error.schema.json) |

A validator reads one from
`https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/<name>.schema.json`,
or from `node_modules/@trivoallan/ontrack/schema/`, which is the one of the
version you run. A schema requires every key of its table and refuses none: a
document of a later version, with a key more, is still valid.

```bash
npx -p @trivoallan/ontrack ontrack --json plan
```

## An ADR of a track

`plan` and `apply` describe an ADR of a track the same way:

| Key | Value |
| --- | --- |
| `name` | The file name without `.md` |
| `title` | The title, or `null` |
| `domain` | The domain the track's copy declares, or `null` |
| `requires` | The ADRs of the track that its copy requires, each by its file name without `.md` |
| `unknownRequires` | The `requires:` entries that designate no ADR of the track, or several, as written |
| `requiredBy` | For a `new` ADR that only a requirement selects, the ADR that requires it; else `null` |
| `category` | `revised`, `carried`, `new`, `removed`, `undetermined`, `unreadable`, `check`, `instructions`, `available` or `unchanged` |
| `status` | The status of your copy, as `plan --all` prints it; `null` where it prints `-` |
| `revision` | `{ "from", "to" }` for a `revised`, `carried` or `undetermined` ADR, each a number or `null`; else `null` |
| `check` | `{ "from", "to" }` for a `check` ADR, or a `carried` one whose line differs: the line of your copy and the line of the track, each `null` when absent; else `null` |
| `instructions` | `{ "from", "to" }` for a `check`, `instructions`, `revised` or `carried` ADR whose instructions differ: the instructions of your copy and of the track, each a list, empty when there is none; else `null` |
| `invalidYaml` | For an `accepted` `revised` ADR whose trait keys decide the category, the copies whose frontmatter is not valid YAML, each `{ "path", "error" }`: the copy from the repository root and the parser's message. Empty otherwise |
| `ruleAgain` | For an `accepted` `revised` ADR, the revisions after yours for which the track asks for a new ruling. Empty otherwise |
| `invalidRuleAgain` | The `rule_again:` entries that are no revision of the ADR after the first, as text |
| `changes` | For a `carried` ADR, what the track says changed at each revision from yours to its own, each `{ "revision", "note" }`; `note` is `null` when the track does not describe the revision. Empty otherwise |

A track also holds `domains`, the domains its ADRs declare, and
`unknownDomains`, those the repository subscribes to that no ADR declares. The
`rejectedRequired` of `plan` lists the ADRs you rejected while an accepted one
requires them, each `{ "ref", "requiredBy" }`. It leaves out those that an
accepted ADR supersedes.

## An ADR of the repository

`add`, `check`, `instructions` and `review` describe an ADR under `docs/adr/` the
same way:

| Key | Value |
| --- | --- |
| `ref` | The reference: `<namespace>/<file name without .md>` |
| `title` | The title, or `null` |
| `status` | The `status:` of the file, or `null` |
| `path` | The file |

## An error

On exit code `1`, standard output is empty and standard error holds one
document:

```json
{
  "$schema": "https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/error.schema.json",
  "error": {
    "code": "E105",
    "message": "dependency \"platform\" is not installed; run npm install",
    "docs": "https://trivoallan.github.io/ontrack/error-messages/#e105"
  }
}
```

`code` is the [code of the error](../error-messages.md), and `docs` the address
of its row. Both are `null` for a failure ontrack did not foresee.
