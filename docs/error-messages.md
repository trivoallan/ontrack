---
title: Error messages
description: Troubleshooting - every error ontrack prints, what it means and what to do about it.
---

Use this page for troubleshooting: it lists every error ontrack prints, what
it means, and what to do.

An error is one line on standard error, and the command exits with `1`. The
line starts with `ontrack`, the code of the error in brackets, and a colon:

```text
ontrack[E105]: dependency "platform" is not installed; run npm install
```

The code is stable: the sentence after it may be reworded from one version to
the next, the code names the same failure for as long as ontrack can fail
that way, and is never given to another. A script or a coding agent reads the
code, not the sentence. Each code below is an address on this page
(`#e105`).

Under `ontrack --json`, the same error is a JSON document on standard error, which
carries the code and the address of its row: see
[JSON output](commands/json-output.md#an-error).

Nothing was written: `apply` and `add` run every check before their first write. In the
messages below, `<…>` stands for a name or a path of your repository.

A command that exits with `2` did not hit an error: it reports work for a
person or, for `check`, a check that failed.
See [exit codes](commands.md#exit-codes).

## The command line

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e001"></a>`E001` | `Unknown argument: <word>` | The command or the option does not exist | Run `npx -p @trivoallan/ontrack ontrack --help`, or `npx -p @trivoallan/ontrack ontrack <command> --help`. The [commands reference](commands.md) lists every option |
| `E001` | `Not enough arguments following: confirm` | `--confirm` came without a name | Give the name of an `undetermined` ADR, or `all`: `npx -p @trivoallan/ontrack ontrack apply --confirm ADR-0003` |
| <a id="e101"></a>`E101` | `` cannot read <directory>/package.json; run ontrack from the root of an npm project, or create one there with `npm init -y` `` | There is no `package.json` in the directory ontrack runs in | Run ontrack from the root of the npm project. In a new directory, create one with `npm init -y` |
| <a id="e102"></a>`E102` | `cannot read <directory>/package.json: it is not valid JSON (<reason>)` | The `package.json` does not parse; `<reason>` is what the parser found, with the position | Correct the file where `<reason>` points |
| <a id="e103"></a>`E103` | `cannot read <directory>/package.json: "<field>" must map names to versions` | `dependencies` or `devDependencies` is not a map of names to versions | Correct `<field>`, or let npm rewrite it: `npm install` |
| <a id="e104"></a>`E104` | `cannot read <directory>/package.json` | The file is there and ontrack cannot open it | Check who may read the file |

## Tracks

ontrack reads the tracks from `package.json` and `node_modules`. These errors
come from `plan`, `apply` and `add`.

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e105"></a>`E105` | `dependency "<alias>" is not installed; run npm install` | `package.json` declares the dependency, and `node_modules` does not hold it | Run `npm install` |
| <a id="e106"></a>`E106` | `dependency "<alias>" has an invalid package.json ("<field>")` | The installed package has a `package.json` ontrack cannot read; `<field>` is what is wrong in it | Reinstall the dependency. If the message stays, the package is at fault: tell its author |
| <a id="e108"></a>`E108` | `track "<name>" must be installed under another alias: local names the repository's own ADRs` | The track is installed as `local`, or as a scoped package such as `@acme/local`. `local` is the namespace of the ADRs the repository wrote itself | Remove it, and install it under another alias: `npm i -D acme@npm:@acme/local` |
| <a id="e109"></a>`E109` | `track "<alias>" has no "<field>" string in its ontrack key` | The `ontrack` key of the track lacks `namespace` or `adr`, or holds something that is not text | The track is at fault: tell its author. [File formats](file-formats/the-ontrack-key-of-a-track.md) says what the key holds |
| <a id="e110"></a>`E110` | `track "<alias>" declares adr "<path>" outside its package` | The `adr` of the track points out of the package | The track is at fault: tell its author |
| <a id="e111"></a>`E111` | `track "<alias>" has no readable ADR directory <directory>` | The directory the track names does not exist in the installed package, often because the track did not publish it | The track is at fault: tell its author. If it is yours, list the directory under `files` in its `package.json`: see [Write your own track](write-your-own-track.md) |
| <a id="e112"></a>`E112` | `track "<alias>" could be renamed from docs/adr/<old>/ or docs/adr/<older>/; remove the folder that is not its own` | The track has no folder yet, and two folders that belong to no installed track hold files it ships: either could be its folder from a previous alias | Delete or rename the stale folder, or create `docs/adr/<alias>/` if neither is the track's |
| <a id="e113"></a>`E113` | `docs/adr/<old>/ could be renamed to tracks "<one>" and "<two>"; create the folder of the one it is not` | Two tracks without a folder ship files that `docs/adr/<old>/` holds | Create `docs/adr/<alias>/` for the track the folder does not belong to |
| <a id="e114"></a>`E114` | `cannot read <directory>/package.json: "ontrack.import…" must …`, or `… has an unknown key "<key>"; "domains" is the only one it takes` | `import`, in the `ontrack` key of your `package.json`, does not map namespaces to objects, or an entry holds something else than a list of `domains` | Write one entry per track, such as `"import": { "<alias>": {} }` or `"import": { "<alias>": { "domains": ["<domain>"] } }`: see [On-demand import](file-formats/on-demand-import.md) |
| <a id="e115"></a>`E115` | `<directory>/package.json: "ontrack.import" names "<alias>", which is not an installed track; use one of <aliases>, or remove the entry` | An entry of `import` matches no track of the repository: a typo, or a track since renamed or removed | Write the track's namespace, its package name without the scope or its alias, or remove the entry |
| <a id="e116"></a>`E116` | `tracks "<one>" and "<two>" have the same namespace "<namespace>"; run npm uninstall <name>, then install it under an alias, …`, or `…; they are the same package: run npm uninstall <name>` | Both would write to `docs/adr/<namespace>/`. Two scopes hold a package of that name, an alias repeats another track's name, or one track is installed twice | Uninstall the name the message gives. Unless it is the same package, install it again under a free alias: `npm i -D other-platform@npm:@other/platform` |

`E107` is retired. Earlier versions of ontrack refused, under that code, a
track installed under its scoped name, such as `@acme/platform`.

## ADRs

ontrack reads the ADRs under `docs/adr/`. These errors come from `apply`,
`instructions` and `check`.

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e202"></a>`E202` | `<file>: write traits: as an indented block, not "<value>"` | The frontmatter holds `traits:` and a value on the same line | Write the keys under `traits:`, indented, one per line: see [the frontmatter of an ADR](file-formats/the-frontmatter-of-an-adr.md) |
| <a id="e203"></a>`E203` | `trait "<key>" is decided by both <reference> and <reference>; supersede one of them (supersedes:) to settle it` | Two ADRs in force decide the same key, so a coding agent would read two rules | Decide which one stands. `npx -p @trivoallan/ontrack ontrack review <reference>` prints the prompt that supersedes an accepted ADR |
| <a id="e210"></a>`E210` | `<file>: its traits block is not valid YAML: <reason>` | The traits of an ADR in force must be a YAML mapping: ontrack reads their keys, and hands their values to each check as `ONTRACK_TRAITS` | Correct the block under `traits:`, at the line the reason gives, or, for an imported ADR, tell the track's author |
| <a id="e201"></a>`E201` | `docs/adr/<file> and docs/adr/local/<file> are the same ADR; keep one` | The same file is in the former layout and in the current one | Compare them, and delete the one under `docs/adr/` |
| <a id="e204"></a>`E204` | `<path> already exists; nothing was written` | `apply` has a file to import or to move, and another file holds its place | Compare the two files, remove or rename the one that should not be there, and run `apply` again |
| <a id="e205"></a>`E205` | `cannot confirm "<name>": it is not an undetermined ADR with an upstream revision` | `--confirm` names an ADR that `plan` does not report as `undetermined`, or whose track gives it no `revision:` above 0 | Run `npx -p @trivoallan/ontrack ontrack plan` and copy a name from the `apply --confirm` commands it prints |
| <a id="e206"></a>`E206` | `cannot set revision: no recognizable frontmatter` | `apply --confirm` has a `revision:` to write in an ADR whose frontmatter it cannot find | Open the ADR, and restore the `---` lines around its frontmatter |
| <a id="e207"></a>`E207` | `cannot set check: no recognizable frontmatter` | `apply` has a `check:` line to write in an ADR whose frontmatter it cannot find | Open the ADR, and restore the `---` lines around its frontmatter |
| <a id="e208"></a>`E208` | `<file>: write instructions: as a list of "- " lines, not "<value>"` | The frontmatter of an accepted ADR holds `instructions:` and a value on the same line | Write each instruction under `instructions:` on its own `- ` line: see [the frontmatter of an ADR](file-formats/the-frontmatter-of-an-adr.md) |
| <a id="e209"></a>`E209` | `cannot set instructions: no recognizable frontmatter` | `apply` has instructions to write in an ADR whose frontmatter it cannot find | Open the ADR, and restore the `---` lines around its frontmatter |

## `review`

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e301"></a>`E301` | `no ADR named "<name>" under docs/adr/; did you mean <references>?`, or, for an ADR a track ships, `` …; the track ships <reference>: run `npx -p @trivoallan/ontrack ontrack add <track> <adr>` to import it ``, or, with no ADR close to the name, `` …; run `npx -p @trivoallan/ontrack ontrack plan --all` to list them `` | No file under `docs/adr/` matches the name. The message suggests up to three ADRs: those with the same number (`ADR-6` for `ADR-0006`), or else those whose file name holds the name | Take a suggested reference, or give the identifier (`ADR-0006`), the file name, or the reference (`<namespace>/<file name without .md>`). If the message names [`add`](commands/add.md), run it to import that ADR alone, or `npx -p @trivoallan/ontrack ontrack apply` for the whole track |
| <a id="e302"></a>`E302` | `"<name>" names several ADRs: <references>; name one by its reference` | Two namespaces hold an ADR of that name | Give one of the references the message lists |
| <a id="e303"></a>`E303` | `<reference> is <status>, neither proposed nor accepted: nothing to review` | The ADR is `rejected`, or its `status:` is one ontrack does not know: there is nothing to rule, and nothing to supersede | To decide again, write a new ADR of your own under `docs/adr/local/` |
| <a id="e304"></a>`E304` | `<reference> is already superseded by <reference>: name that one` | Another ADR replaced the one you named | Run `review` on the second reference |
|  | `no ADR is proposed or revised, nothing to review` | Every ADR is ruled, and the tracks were read. This is not an error: the command exits with `0` | Nothing |
|  | A message of [The command line](#the-command-line) or of [Tracks](#tracks), from `review` | `review` had no prompt to print, and could not read the tracks to say that nothing is left | What that message says |

## `init --track`

These come from `init --track`, before it writes anything. A
`package.json` it cannot read gives `E102` or `E104`, as above.

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e401"></a>`E401` | `<directory>/package.json already declares a track: its ontrack key has adr "<path>"; nothing was written` | The directory is already a track | Nothing: write conventions in the directory its `adr` names |
| <a id="e402"></a>`E402` | `cannot name the track "<name>": it is not a valid npm package name; pass --name`, or `…; change "name" in <directory>/package.json` | The name breaks npm's rules: lower case, no space, none of `~'!()*`, no leading `.` or `_`, not `node_modules` | Pass a valid name, such as `--name @acme/platform`, or correct `name` in `package.json` |
| <a id="e403"></a>`E403` | `cannot use "<namespace>" as the track's namespace: it must be an unscoped npm package name other than "local", …; pass another --name`, or `…; change "ontrack.namespace" in <directory>/package.json` | The namespace names a folder under `docs/adr/`, and can serve as an npm alias. It is `local`, the folder of a repository's own ADRs, or not a valid package name | Pass another name, or correct the declared namespace |
| <a id="e404"></a>`E404` | `<directory>/package.json names the package "<name>", not "<other>"; drop --name, or change the name there` | `--name` disagrees with the name `package.json` already holds | Drop `--name`, or change `name` in `package.json` first |
| <a id="e405"></a>`E405` | `cannot use <directory>/package.json: "<field>" must be <type>`, or `…: it must hold a JSON object` | `package.json` parses, but `keywords` or `files` is not a list, `ontrack` not an object, `name` not text, or the file is not an object | Correct `<field>` |
| <a id="e406"></a>`E406` | `<directory>/adr exists and is not a directory; nothing was written` | A file named `adr` sits where the ADRs go | Rename or remove the file |

## `add`

These come from `add`, before it writes anything. The errors of
[Tracks](#tracks) come first.

| Code | Message | It means | Do |
| --- | --- | --- | --- |
| <a id="e501"></a>`E501` | `no track is installed as "<alias>"; use one of <aliases>`, or `…; none is installed` | No installed track has that namespace | Give one the message lists, or install the track |
| <a id="e502"></a>`E502` | `` docs/adr/<old>/ must first become docs/adr/<alias>/; run `npx -p @trivoallan/ontrack ontrack apply`, then add again; nothing was written `` | The namespace of the track changed, and the folder that holds your rulings still has the former name | Run `npx -p @trivoallan/ontrack ontrack apply`, which moves the folder, then `add` again |
| <a id="e503"></a>`E503` | `"<name>" is not a reference to an ADR of track "<alias>", which starts with <alias>/` | The name is a reference to an ADR of another track, or of `local` | Give the namespace of the track that ships the ADR, or drop the part before the file name |
| <a id="e504"></a>`E504` | `track "<alias>" ships no ADR named "<name>"; did you mean <references>?`, or, with no ADR close to the name, `` …; run `npx -p @trivoallan/ontrack ontrack plan --all` to list them `` | The installed version of the track ships no such ADR. The suggestions follow the rules of [`E301`](#e301) | Take a suggested reference, or update the track if the ADR is more recent |
| <a id="e505"></a>`E505` | `"<name>" names several ADRs of track "<alias>": <references>; name one by its reference` | Several ADRs of the track have that identifier | Give one of the references the message lists |

## Lines about `AGENTS.md`

`plan`, `apply` and `add` print these on standard output, after the tracks. They are
not errors, but `plan` exits with `2` while one of the first three stands.

| Line | It means | Do |
| --- | --- | --- |
| `AGENTS.md: skipped, expected one <!-- ontrack:begin --> line followed by one <!-- ontrack:end --> line` | The markers of the instructions block are doubled, lone or in the wrong order, so ontrack does not know what it may rewrite | Leave one `begin` line followed by one `end` line, or delete both: `apply` then writes a new block |
| `AGENTS.md: skipped, trait "<key>" is decided by both …` | Two ADRs decide the same key, so there is no block to write | Settle the conflict, as above |
| `AGENTS.md: skipped, <file>: its traits block is not valid YAML: <reason>` | The traits of an ADR in force cannot be read, so there is no block to write | Correct them, as for [`E210`](#e210) |
| `AGENTS.md: not read by Claude Code while CLAUDE.md exists; add a line "@AGENTS.md" to CLAUDE.md` | Claude Code reads `AGENTS.md` only when the repository has no `CLAUDE.md` | Add the line `@AGENTS.md` to `CLAUDE.md` |

## A message that is not here

A line that starts with `ontrack:`, without a code, is a failure ontrack did
not foresee.

Open an [issue](https://github.com/trivoallan/ontrack/issues) with the
command, what it printed, and the output of `npx -p @trivoallan/ontrack ontrack --version`.
