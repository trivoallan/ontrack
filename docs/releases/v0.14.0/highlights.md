---
title: Highlights of 0.14.0
description: What ontrack 0.14.0 brings to adopters, and what they must do after upgrading.
---

**Adopt a track one convention at a time.** A repository can now import a track on demand. Declare it in the `ontrack` key of your `package.json`, then pick an ADR with the new `ontrack add`:

```json
{ "ontrack": { "import": { "ontrack-engineering": {} } } }
```

```sh
npx -p @trivoallan/ontrack ontrack add ontrack-engineering ADR-0006
```

The other ADRs are `available`: they ask for nothing, and `apply` leaves them out. Without the `import` entry, `apply` still imports the whole track: `add` and the prompts say so first.

- **Domains.** List `domains` in the entry to import every ADR of a domain, later ones included.
- **Requirements.** An ADR brings those its track says it requires.

See [On-demand import](https://trivoallan.github.io/ontrack/file-formats/on-demand-import/) and [ontrack add](https://trivoallan.github.io/ontrack/commands/add/).

**Install a track under its own name.** `npm i -D @trivoallan/ontrack-engineering` now works, and Dependabot can update it. An npm alias still works, and is needed only when two tracks share a name.

**Know what a new revision changed.** Under a ruling it carries over, `plan` prints what the track changed. A track can also ask for a new ruling when no trait key changed, with `rule_again`.

**Reviews ask less, and say more.** In a new repository, the agent:

- offers the unconditional recommendations as one list;
- rules the other ADRs in the order they depend on each other;
- proposes tracking items for the foundations first.

In any repository, it also:

- records what stands in for a rejected convention;
- warns when an ADR requires one you rejected;
- re-reads your own decision when the ADR it supersedes is revised;
- reminds you that the ADRs of a repository declared `public` are public.

**For track authors.** `init --track` shows a complete first convention, with a check. The frontmatter takes three new optional keys: `domain`, `requires` and `rule_again`.

## What you must do

- **Run `npx -p @trivoallan/ontrack ontrack apply`, then commit `AGENTS.md`.** The wording of its instructions block changed. Until then `plan` exits with `2`, which fails a CI job that relies on it.
- **Correct any decided ADR whose `traits:` block is not valid YAML.** `instructions` now refuses it with [`E210`](https://trivoallan.github.io/ontrack/error-messages/#e210), as `check` did. `plan` and `apply` leave `AGENTS.md` as it is.
- **If a script reads `--json`,** accept the category `available`, the new fields and the codes `E114` to `E116` and `E501` to `E505`. `E107` is retired.

Your rulings do not change.

This release ships no ADR for other repositories. ontrack records three decisions of its own:

| ADR | Decision |
| --- | --- |
| local/ADR-0039 | The agent merges when the maintainer orders it |
| local/ADR-0040 | A track installs under its package name |
| local/ADR-0041 | The engineering track skips the cooldown under its scoped name |

This release's devex review is [devex.md](https://github.com/trivoallan/ontrack/blob/main/docs/releases/v0.14.0/devex.md).
