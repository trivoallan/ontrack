---
title: Domain modules
---

# Domain modules

The domain modules of the [Building Block View](05-building-block-view.mdx): the files of `src/` that do the work, beside the entry point and the commands.

**`src/schemas.ts`** holds the zod models of everything ontrack reads from
outside: the repository's `package.json`, a dependency's `package.json`, the
`ontrack` key of a track, and every frontmatter value but the
traits, which a YAML parser reads.

**`src/tracks.ts`** lists the repository's tracks. It reads the repository's
`package.json`, then the `package.json` of each installed dependency, and
keeps those with an `ontrack` key. It returns, per track, the namespace
(the name it is installed under, without the scope) and the directory of its ADRs. It also says whether the
repository imports the track on demand, and the domains it subscribes to.

**`src/adr-document.ts`** holds everything ontrack knows about the text of
an ADR, and touches no file. `readAdr` reads the frontmatter, `compareAdr`
says what a track's revision changes in the repository's copy, and `editAdr`
changes single lines and leaves every other byte as it was. It finds the
keys line by line, and reads the traits and `rule_again:` with a YAML parser.

**`src/revision.ts`** reads the list of revisions in the body of a track's
ADR, for the prompts of `review` and the `carried` lines of `plan`.

**`src/plan.ts`** builds the plan: for each track, each ADR and its
category (`new`, `revised`, `carried`, `removed`, `undetermined`, `unreadable`,
`check`, `instructions`, `available`, `unchanged`), and the files waiting to move out of a flat layout. It reads
only. It also formats the plan as the text `ontrack plan` prints.

**`src/apply.ts`** turns a plan into actions (`renamed`, `imported`,
`moved`, `confirmed`, `carried`, `synced`, `pruned`), checks all of them before any write, executes them,
and formats the result. It is the only module that writes under
`docs/adr/`. It runs `git mv` when the repository is a git work tree.

**`src/add.ts`** finds the track and the ADR `ontrack add` names, among
those the track ships, and the ADRs that one requires. It reads only: each copy is an action of `src/apply.ts`.

**`src/names.ts`** says which ADRs a name given on the command line
designates, and which are close to one that matches none. `review` and `add`
share it.

**`src/links.ts`** finds the Markdown links a flat-layout migration breaks,
in every Markdown file of the repository. It reads only and imports no other
module.

**`src/instructions.ts`** reads the ADRs the repository holds under
`docs/adr/`, resolves which are in force (accepted and not superseded),
refuses two ADRs that decide the same trait key, and formats the instructions
block: the commands to run, the decided traits and their instructions, and the
conventions not yet decided.

**`src/agents.ts`** compares the instructions block with what `AGENTS.md` holds
between the two markers, reports its state, and writes it. It is the only
module that writes `AGENTS.md`.

**`src/review.ts`** selects the ADRs to review and formats the prompts:
importing new ADRs, ruling proposed ones, ruling revised ones again, re-reading
the decisions that supersede a revised one, and superseding an accepted one.

**`src/suggest.ts`** formats the audit prompt: the ADRs the repository
holds, those its tracks would import, and the steps an agent follows to
find the decisions never recorded. It reuses `review`'s listing of the ADRs
to import.

**`src/decide.ts`** formats the prompt that records one decision the user
states. It reuses `suggest`'s lists of ADRs and its step that reads the
rules.

**`src/new-adr.ts`** holds the sentences on a new ADR that `review`,
`suggest` and `decide` share: its number, its traits, its check and how it is
written. It also holds the reminder that `review` and `decide` add in a
repository that declares itself public.

**`src/check.ts`** runs, through the shell, the `check:` command of each
ADR in force and formats the outcome. It is the only module that uses
trait values: it merges the decided traits into one JSON object, handed to
each command as `ONTRACK_TRAITS`, while `instructions` copies each block
verbatim.
