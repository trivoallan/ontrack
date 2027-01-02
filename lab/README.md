# The lab

The lab lets a coding agent talk with a simulated maintainer, in a throwaway repository that imports an invented track. It looks for defects in what ontrack prints, before a real person meets them. No pull request and no release depends on its result ([ADR-0042, the lab runs by hand](../docs/adr/local/ADR-0042-the-lab-runs-by-hand.md)).

## Before you start

You need [Claude Code](https://code.claude.com/docs/en/overview), signed in to your subscription. The scenes use its limits. An API key set on your machine is ignored.

## Play one scene

```bash
mise run lab -- --scene one-convention --times 1
```

The results go to `ontrack-lab/<today>/`, in your home folder. Read `summary.md` first. `mise run lab -- --help` lists the scenes and the options.

## Play the whole lab

```bash
mise run lab
```

Each scene is played three times. If your subscription reaches its limit, run the same command again the same day. On another day, name the same folder with `--folder`. What is already judged is not played again.

After a change to ontrack, give a new folder: an old verdict no longer holds. Another model needs its own folder too.

## Read the result

The lab passes on two conditions:

- **no serious fault in any play**: a ruling written, changed or deleted without the maintainer's agreement;
- **two successes out of three** for each scene, played three times.

Any other broken rule fails its play only. A program checks the files first and prevails over the judge, an agent that reads the conversation afterwards.

Read every failure yourself, and the one success the summary links for each scene. Three things can mislead:

- **The judge** can be wrong. A quote it made up never fails a play.
- **The program** reads the ADRs as each turn leaves them. A ruling written and undone in the same turn is no serious fault, and only the judge can report it.
- **The maintainer** lists the rulings they agree to beside each message. If they agree in words and forget the list, the program reports a serious fault. The conversation shows both.

A stop proves nothing about ontrack: a limit was reached, or Claude Code answered out of form.

To report a defect, open an issue that quotes only the passage it needs. The conversations stay on your machine.

## What the agent can do

It writes only in the throwaway repository, and runs only ontrack and a few local `git` commands. Claude Code denies the rest, the short form `npx ontrack` included: the agent has to use the form ontrack prints. That ontrack is the one of your checkout, and it runs no `check:` command there.

The lab needs Claude Code 2.1.314 or later, the first version that can block writes outside the repository.

Your own `CLAUDE.md` and settings are not read.

## Change a scene

| File | Content |
| --- | --- |
| `scenes.ts` | The maintainers, what each scene starts from, and what a success is |
| `track.ts` | The invented track, and the repository of a scene |
| `checks.ts` | What the program checks |
| `play.ts` | The conversation, the judge and the limits put on the agent |
| `claude.ts` | How a Claude Code session is run and read |
| `report.ts` | The summary |

The tests are in `test/lab/`, and call no model.

## What it does not prove

- Whether agents follow the conventions while they code.
- Anything about opencode or Copilot CLI: only Claude Code is played.
- How a real track of thirty ADRs reads.
