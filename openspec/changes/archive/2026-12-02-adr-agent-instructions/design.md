## Context

The block that `ontrack instructions` writes into `AGENTS.md` holds the traits of each decided ADR, fenced as YAML (`formatInstructions` in `src/instructions.ts`). A convention's prose never reaches an agent unless the agent opens the ADR. trivoallan/ontrack#252 proposed an `instructions:` list in the frontmatter, with `{a.b}` placeholders resolved against the traits and a `{a|b}` fallback.

The measurement posted on the issue settles two points:
- an instruction the agent sees halves the calque it writes, from about 7 to about 3.5 out of 10;
- an instruction that names a trait key does as well as one that quotes its value, and the agent resolves the key, fallback included, from the YAML printed above it.

In-force decisions this design keeps:
- engineering/ADR-0001: a trait "is read without interpretation". `src/instructions.ts` copies trait values verbatim and never parses them.
- local/ADR-0027: what coding agents read is called **instructions**, and the block of `AGENTS.md` is the instructions block. The new key takes that word.
- `check:` (specs `plan` and `apply`): a frontmatter line the track owns, which `plan` reports as `check` with `-`/`+` lines and `apply` synchronizes without a new ruling.

## Goals / Non-Goals

**Goals:**
- A track can attach instructions to a convention, and every repository that ruled on it gets them in `AGENTS.md`.
- A track can change them in a patch release, without asking repositories to rule again, and each repository sees the change in `plan` before `apply` writes it.
- No parsing of trait values.

**Non-Goals:**
- Placeholders, conditions, or any other way of computing an instruction.
- Instructions for an ADR in force that carries no decided traits.
- `review`, `decide` or `suggest` writing instructions.
- Validating that an instruction names a trait that exists.

## Decisions

### Instructions name keys, they are not templated

An instruction is a sentence copied verbatim under its ADR's YAML. When it depends on a trait, it names the key.

The issue's alternative was `{a.b}` and `{a|b}`, resolved by ontrack. It would need:
- a path resolver over trait blocks that ontrack today only splits into keys, in `keyPaths`;
- a fallback syntax;
- a new report in `plan` for placeholders that resolve to nothing;
- interpreting trait values, against engineering/ADR-0001.

The measurement shows it buys nothing an agent cannot do from the YAML right above. If a second consumer that cannot read YAML ever needs the values, templating can be added then.

### The track owns `instructions:`, like `check:`

`plan` compares the copies' instructions lines only when the copy is `up-to-date`, as it does for the check line:
- `revised` wins, because a new ruling will bring the track's file anyway;
- `check` wins over `instructions`, so an ADR keeps one category. Its lines then show both differences, and `apply` synchronizes both in one pass.

A new category `instructions`, rather than folding into `check`, keeps the name telling: `check` means "a command `check` will run changed". Its name is exactly 12 characters, so it fits the category column.

The rejected alternative made instructions part of the ruling: changing them needs a `revision` bump, and every repository rules again. That is heavy for a wording fix that changes no decision, which is the friction ontrack removes for checks.

### Reading and writing follow the frontmatter reader, not a YAML parser

- **Reading.** The key is read like `supersedes:`: a column-zero `instructions:` line, then `- ` items at column zero or indented. A `- ` item is already a line the bounded frontmatter accepts. Item text drops one pair of matching surrounding quotes, and nothing else: there is no `#` comment rule, because sentences may contain `#`.
- **Comparing.** `plan` compares the raw lines (key line and items, trailing whitespace removed), as it compares raw check lines. `apply` writes the track's raw lines, so after a run the comparison is equal by construction.
- **Writing.** The helper sits next to `setCheckLine` in `src/revision.ts`, replacing, inserting or removing a run of lines instead of one line. Insertion goes after the check line when there is one, else after `revision:`, so the two track-owned keys sit together. `apply` writes the check line first, then the instructions, so the insertion point is the synchronized check line.
- **Printing.** `plan` prints parsed instruction text, not raw lines, so `- ` and `+ ` lines read as sentences. If two copies differ only in formatting, for example quotes, the `-` and `+` lines look the same. `apply` then rewrites the lines, and the next `plan` is clean.

### Output shape

The instructions follow the closing YAML fence as a Markdown list, separated by an empty line. That is the shape the measurement used, and it keeps each instruction one line an agent reads in context of the YAML above.

### Errors

- `E208`: `instructions:` with an inline value other than `[]`. It mirrors `E202` for `traits:`.
- `E209`: `apply` cannot find the frontmatter to write instructions into. It mirrors `E207` for checks, and is defensive in the same way: an unrecognized frontmatter is `unreadable` and is never synchronized.

Both are documented in `docs/error-messages.md`.

## Risks / Trade-offs

- [A track pushes prose into every repository's agent context without a ruling] → `plan` exits `2` and lists every old and new instruction before `apply` writes them. The repository sees each change, as it does for a check command, which is executable and so riskier.
- [Instructions rot when a trait key is renamed] → No validation in this change. A renamed key is a `revision` bump for the convention anyway, and the track's own schema check (`adr/.mdschema.yml` in ontrack-engineering) is where such a lint belongs.
- [Consumers of `plan --json` that switch exhaustively on `category`] → The new value is listed in the published schema. The `json-output` contract already allows new keys; a new enum value is announced in the release notes.
- [Instructions in English for a repository writing another language] → The measurement used English instructions for French output, and they worked.

## Migration Plan

Nothing to migrate. ADRs without `instructions:` behave as before, and the block is byte-identical for them. Tracks adopt the key in their own releases. The first `plan` after such a release reports `instructions` ADRs, and `apply` writes them.

## Open Questions

None blocking. Whether `review` should show a convention's instructions to the person ruling is left for later.
