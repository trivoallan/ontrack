## Why

The second replay of the agent journey of 0.11.0 found four gaps (#344 to #347): the prompts and AGENTS.md give two forms of the command with no reason; the frontmatter keys are only behind a link; nothing says whether an `unchecked` ADR is fine; and `plan` with no track prints a bare "no track found".

## What Changes

- **#344:** where the instructions block names the package, its first paragraph ends with a sentence saying that the prompts may print `npx ontrack`, which runs the same command.
- **#345:** the format paragraph of `decide` and `suggest` names the frontmatter keys with their shape, and keeps the link.
- **#346:** step 7 of `decide` and `suggest` says that an ADR with no check is listed as unchecked, which is fine.
- **#347:** when `plan` would print only "no track found", it adds the count of the repository's own ADRs and, when it is, that the AGENTS.md block is up to date.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`, `decide`, `suggest`, `plan`.

## Impact

- Code: `qualifyAlways` and `SHORT_FORM` in `src/instructions.ts`, `NO_RULES` and `writeAdr` in `src/suggest.ts`, `formatSettled` in `src/plan.ts`, `src/commands/plan.ts`.
- Docs: `docs/commands.md`, `docs/commands/instructions-output.md`, `decide.md`, `suggest.md`, `plan-output.md`, `docs/tutorial.mdx`.
- Tests: instructions, apply, plan, suggest.
