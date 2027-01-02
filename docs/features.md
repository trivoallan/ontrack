---
title: Features
description: What ontrack can do, ordered by what you want to do, each with the page that specifies it.
---

ontrack rests on one chain, and the sections below follow it:

1. A **convention** is written once, in a track, and proposed to every
   repository with the values it recommends. It is not imposed.
2. Each repository **rules** on the convention: it follows the
   recommendation, departs from it, or rejects it.
3. Its rulings become the **instructions** coding agents read.

[Concepts](concepts.md) explains each word. This page lists what ontrack
does at each step, and links every line to the page that specifies it:
nothing is specified here.

To see most of it at work in one repository, follow the
[tutorial](tutorial.mdx).

## Share conventions

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Propose the same convention to every repository | A track: an npm package of ADRs, each a convention with recommended values | [A track](concepts/a-convention-and-a-track.md#a-track) |
| Bring the conventions into a repository | `ontrack apply` copies them, byte for byte, under `docs/adr/` | [`ontrack apply`](commands/apply.mdx) |
| Import only some conventions of a track | An entry in the repository's `package.json`; the others stay `available` | [On-demand import](file-formats/on-demand-import.md) |
| Follow a whole domain of a track | The `domains` of that entry; an ADR a later release adds comes too | [Subscribe to a domain](file-formats/on-demand-import.md#subscribe-to-a-domain) |
| Import one convention now | `ontrack add` copies that one, with those it requires, and leaves the others | [`ontrack add`](commands/add.md) |
| Follow several tracks at once | One folder per track, named after its package | [Several tracks](how-it-works/over-time.md#several-tracks) |
| Rename a track without losing a ruling | `apply` moves the folder as a whole; its files are unchanged | [`ontrack apply`](commands/apply.mdx) |
| Drop a convention the track no longer ships | `apply --prune` | [`ontrack apply`](commands/apply.mdx) |
| Use a track someone else wrote | A search on the npm registry | [Find a track](find-a-track.md) |
| Write your own | A `package.json` with an `ontrack` key and a directory of ADRs | [Write your own track](write-your-own-track.md) |

## Rule on each convention

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Let a coding agent propose the ruling | `ontrack review` prints the prompt; the agent proposes, and writes only once you agree | [`ontrack review`](commands/review.md) |
| Start from what the repository already does | Each proposed value is marked observed or absent, with its evidence | [`ontrack review`](how-it-works/what-the-agent-does-during-a-review.md) |
| Depart from the recommendation | The ADR is yours to edit while it is `proposed`, and records why | [A ruling](concepts/a-ruling-and-its-instructions.md#a-ruling) |
| Say a convention does not apply here | `rejected`, a full ruling | [A ruling](concepts/a-ruling-and-its-instructions.md#a-ruling) |
| Change a ruling you already made | A new ADR that supersedes the first | [Change a ruling](change-a-ruling.md) |
| Record a decision you take now | `ontrack decide` prints the prompt; the agent checks no ADR decides it already, proposes traits and a check, and writes only once you agree | [Record a decision](record-a-decision.md) |
| Record the decisions the repository took without a track | `ontrack suggest` prints the prompt; the agent proposes at most five, with their evidence, and writes only those you agree to | [Record the decisions you never wrote down](record-the-decisions-you-never-wrote-down.md) |

## Brief your agents

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Have coding agents follow your rulings | One marked block in `AGENTS.md`, written by `apply` and `add` | [The instructions block](file-formats/the-instructions-block-in-agentsmd.md) |
| Use any coding agent that reads `AGENTS.md` | Nothing to install in the agent: the block is plain Markdown in the file it already reads | [The instructions block](file-formats/the-instructions-block-in-agentsmd.md) |
| See the block before it is written | `ontrack instructions` | [`ontrack instructions`](commands/instructions.mdx) |
| Know when Claude Code would not read it | A warning while a `CLAUDE.md` exists without importing `AGENTS.md` | [The instructions block](file-formats/the-instructions-block-in-agentsmd.md) |

## Keep the repository true to its rulings

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Rule on every convention a track brings | `ontrack review` rules them one at a time, in the order you agree, after one list of recommendations to adopt in a new repository | [Rule on a track's conventions](rule-on-a-tracks-conventions.md) |
| Know which rulings the repository does not follow yet | After a review, one issue per ruling, created only once you agree | [Rule on a track's conventions](rule-on-a-tracks-conventions.md#4-track-what-the-repository-does-not-follow-yet) |
| Verify the repository still follows a decision | `ontrack check` runs the command the ADR names | [`ontrack check`](commands/check.mdx) |
| Use the check a track ships with its convention | `apply` writes the track's `check:` line into your copy | [`ontrack apply`](commands/apply.mdx) |
| Fail a build that breaks a decision | A job to copy | [Run ontrack in CI](run-ontrack-in-ci.md#2-fail-when-the-work-breaks-a-decision) |

## Know when a convention changes

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Learn that a convention you ruled on was revised | Once the track's new release is installed, `ontrack plan` names each revised ADR. It exits with `2`, except for some rulings [carried over](file-formats/status-and-revision.md#how-revision-is-compared) | [`ontrack plan`](commands/plan.mdx) |
| See every ADR with your status | `plan --all` | [`ontrack plan`](commands/plan.mdx) |
| Be told when the track itself has moved | A weekly job to copy, which installs the latest release and fails when `plan` exits with `2` | [Run ontrack in CI](run-ontrack-in-ci.md#3-notice-when-the-track-has-moved) |
| Fail a build that is behind its track | A job to copy | [Run ontrack in CI](run-ontrack-in-ci.md#1-fail-when-the-repository-is-behind-its-track) |
| Rule again on a revised convention | The steps, in the track and in each repository | [Revise a convention](revise-a-convention.md) |

## Automate it

| You want to | ontrack gives you | Specified in |
| --- | --- | --- |
| Read a result without parsing output | One exit-code scheme for every command | [Exit codes](commands.md#exit-codes) |
| Run all of it on GitHub Actions | Three jobs to copy | [Run ontrack in CI](run-ontrack-in-ci.md) |
| Have a person approve each change to `AGENTS.md` | A `CODEOWNERS` entry and a branch rule, on GitHub or GitLab | [Require an approval on AGENTS.md](require-an-approval-on-agents-md.md) |
| Draft a change proposal from an issue | A label on the issue starts a workflow you call | [Draft a change from a labelled issue](draft-a-change-from-an-issue.md) |

## No lock-in

- **Your rulings.** ontrack never changes a ruling. In an ADR you decided, `apply`
  writes only the lines the track owns: the check, the instructions and the
  revision. When a revision changes the trait keys, or there are none, a person rules
  again. Only `apply --prune` deletes an ADR its track no longer ships.
- **Your history.** Only `apply` and `add` write to your repository, and they never
  commit. `init` writes the skeleton of a new track.
- **Your linters.** ontrack judges nothing itself: `check` runs the command
  an ADR names.
- **Your network.** No server and no account. `plan`, `instructions` and
  `review` make no network call.
- **Your way out.** The ADRs, the track and the instructions block are a Markdown
  file, an npm dependency and a block in `AGENTS.md`. They remain if you
  stop using ontrack.

[What ontrack guarantees](how-it-works/over-time.md#what-ontrack-guarantees) says the
same of its commands.
