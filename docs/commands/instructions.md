---
title: ontrack instructions
description: Prints the instructions block of AGENTS.md, with what it holds and its exit code.
---

Prints the traits decided in the repository's ADRs, and their instructions, as
the instructions block of `AGENTS.md`. It is a preview: you do not paste it, `apply` writes it. It
never writes a file and makes no network call.

```bash
npx -p @trivoallan/ontrack ontrack instructions
```

- It reads the ADRs of every `docs/adr/<namespace>/`: the imported ones, and
  the repository's own in `docs/adr/local/`. Own ADRs still placed directly
  in `docs/adr/` are read too, as `local/<name>`; the same file name in both
  places is an error. It does not read the tracks in `node_modules`: a
  shipped ADR holds a convention, not a ruling.
- An ADR carries decided traits when it is `accepted`, is not superseded, and
  has a `traits:` block.
- A decided ADR's instructions are printed under its traits. An ADR in force
  with instructions and no traits gets its heading and its instructions,
  without a YAML block.
- `proposed` ADRs are listed under "Not yet decided".
- Two decided ADRs that share a top-level trait key are an error that names
  both.

**Exit code.** `0`, or `1` on an error. It never returns `2`.

## JSON output

`ontrack --json instructions` prints one document, which follows the rules of [JSON output](json-output.md).

| Key | Value |
| --- | --- |
| `hint` | The sentence that sends an agent to `review` |
| `decided` | The ADRs in force that decide traits or give instructions: the ADR of the repository, then `traits`, its YAML as one text (empty when it has none), and `instructions` |
| `pending` | The ADRs not yet decided |
| `block` | The whole block, as the text form prints it |
