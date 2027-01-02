---
title: How the frontmatter is read
description: How ontrack reads the frontmatter of an ADR, and which keys belong to the track.
---

Part of [File formats](../file-formats.md).

ontrack reads the frontmatter line by line, which sets a few rules a YAML
parser would not. It reads the block under `traits:` and the value of
`rule_again:` as YAML. `plan` also parses the whole frontmatter as YAML, to
compare the trait keys of a revised ADR, unless the track asks for a new ruling.
Keep the frontmatter valid YAML, and quote a `check:` value that holds `: `,
such as `check: "node -e '…'"`. Otherwise `plan` reports the copy and asks to
rule the ADR again.

- The file starts with a `---` line, and the frontmatter ends at the next
  one.
- A key is read at column zero, with its value on the same line. Only
  `instructions`, `requires`, `rule_again`, `supersedes` and `traits` continue on
  the lines below.
- A value can be quoted, except `revision`. For `adr`, `domain`, `status`, `check`,
  `requires` and `supersedes`, a `#` that follows a space starts a comment and ends the
  value. This holds inside a `check` command too.
- `traits` must be an indented block. `traits: {}` and an absent key both
  mean no trait. Any other value on the `traits:` line is an error.
- The block under `traits` is a YAML mapping. Once the ADR is in force, any
  other content is an error, [`E210`](../error-messages.md#e210).
- Trait values are never interpreted. ontrack copies the block, with its
  indentation removed.
- `instructions` is a list of `- ` lines, at column zero or indented. Each
  item is one instruction, copied as written: one pair of surrounding quotes
  is removed, and a `#` stays part of the sentence. `instructions: []` and an
  absent key both mean no instruction. Any other value on the
  `instructions:` line is an error. An instruction is never templated: when
  it depends on a trait, it names the trait's key, such as
  `localization.language.documentation`, and the agent reads the value from
  the traits printed above it.
- `rule_again` is read as YAML, like the block under `traits`. `plan` reports
  each entry that is no revision of the ADR after the first.
- An entry of `supersedes` is the `adr` value of another ADR in the same
  namespace, or `<namespace>/<adr>` for one in another namespace.
- Between the two `---` lines, ontrack accepts blank lines, `#` comments,
  `key:` lines, list items and indented lines. Anything else makes the
  frontmatter unreadable: `plan` reports the ADR as `unreadable`, and the
  other commands ignore it.

## What the track decides

ontrack never checks that an ADR is well formed beyond the keys above. Which
other keys exist, which sections the body has, and which values a trait
accepts are the track's to define and to check.
[trivoallan/ontrack-engineering](https://github.com/trivoallan/ontrack-engineering) does it
with one schema file shipped next to its ADRs,
[`adr/.mdschema.yml`](https://github.com/trivoallan/ontrack-engineering/blob/main/adr/.mdschema.yml),
which lists the accepted values of every trait.
