## Context

Since #377, `plan` reads the trait keys of a revised ADR with `yaml` to tell `carried` from `revised`. A frontmatter the parser refuses counts as "keys differ", silently. Every other reader stays line by line, so nothing else notices.

## Decisions

- **Report, do not fail.** The ADR stays `revised`, so `plan` already exits `2`; it now says why. Failing with an error would block a repository on a track's copy it cannot fix.
- **Only where it changes the outcome.** The lines appear under an accepted `revised` ADR, the one case where the parser decides something. Elsewhere the line reader is the contract, and a frontmatter it reads is fine.
- **Both copies are named.** Either can be at fault: the repository fixes its own; a track's copy is the track's to fix.
- **The prompts prevent it.** `decide` and `suggest` say to quote a `check:` value that holds `: `, in the quotes it does not contain, or to move the command into a script.

## Risks

- A consumer of `plan --json` with a strict model meets a new key. The schemas carry it; the text output is not a contract (ADR-0038).
