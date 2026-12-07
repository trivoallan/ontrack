## Why

After the commands reference was split into one page per command, three output contracts still ran past the two-minute budget of ADR-0028: the `review` prompts (4.75 min), the `plan` output (4.08 min) and the `check` output (2.13 min). They cannot be shortened, since the tests compare their examples with the output byte for byte, so they are split (#311).

## What Changes

- Each prompt of `review` gets its own page: `review-import.md`, `review-sequence.md`, `review-one-adr.md`, `review-supersession.md`, `review-revision.md`. `review-prompt.md` says which prompt is printed when, and holds the rules every prompt follows.
- The lines `plan` prints after the ADR lines (renames, migrations, visibility, unresolved `supersedes:` entries, unknown statuses) move to `plan-moves-and-warnings.md`.
- The `check:` and `instructions:` lines under an ADR line move to `plan-sync-lines.md`, and the lines of `--all` to `plan-all.md`.
- The example of a `check:` key moves from `check-output.md` to `check.md`.
- The requirements of `plan` and `review` name the page that now holds their contract.
- No behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`, `review`: the requirements name the page of the commands reference that holds their contract.

## Impact

- Specs: `plan` and `review`. Docs: `docs/commands/`, the sidebar and one link of `features.md`. Tests: the `review` test reads the example of each prompt from its page.
