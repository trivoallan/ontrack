## Decisions

- **The default does not move.** `add` could write the entry itself, but an import would then change how a repository takes the whole track. The user decides.
- **Only what the entry would leave out counts.** An ADR shipped as `accepted`, or required by a held one, comes on demand too: naming it would promise too much.
- **The prompts say it, not only `add`.** The ruling may come in another session, which never saw the output of `add`.
- **The prompt to import says nothing.** It lists the ADRs and is there to import them.
- **Nothing more under `--json`.** `add` prints no next step there either, and `plan --json` lists the `new` ADRs.

## Limits

`review` with no argument still prints the prompt to import first, even after an `add`.

## Alternatives

- An option of `apply` that updates `AGENTS.md` alone: `plan` would still report the other ADRs as `new`.
- Treat a track as on demand once one ADR was added: a selection nobody declared, which a full import could not tell apart.
