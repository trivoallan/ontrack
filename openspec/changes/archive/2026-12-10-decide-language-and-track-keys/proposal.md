## Why

Asked to record "this project writes all its documentation in French" on a repository with no track, a fresh agent did not know which language to write the ADR in (#339), and invented `documentation.language` where the engineering track uses `localization.language.documentation` (#332): once the track is installed, two keys state one decision and nothing flags it.

## What Changes

- **#339:** step 7 of `decide` and `suggest` says to write the ADR in the language the rules in force give the documentation, or else in the language of the user's request.
- **#332:** step 5 adds to the trait keys: when the user names a track that decides the subject, the keys that track uses for it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`, `suggest`.

## Impact

- Code: `TRAIT_KEYS` and `WRITE_FIELDS` in `src/suggest.ts`, `src/decide.ts`.
- Docs: `docs/commands/decide.md`, `docs/commands/suggest.md`.
- Tests: decide, suggest.
