## Why

The devex review of 0.13.0 found two gaps in `init --track` (#397, items 8 and 9). Its README installs the track from npm, which assumes it is published, while its next step installs it from `file:`: the agent left the README as written, unsure which to keep. And nothing says whether a track must be committed or published before a neighbour repository can try it; the agent briefly suspected its missing git history.

## What Changes

- The README that `init --track` writes says the npm install is for once the track is published. A new section, "Try it before publishing", gives the `file:` install, says it needs no commit and no publish, and links to Publish it.
- The next step says the same, then says to publish the track before other repositories install it from npm, with the link.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `init`: the README and the next step.

## Impact

- Code: `readme`, `initNext` and the `file:` install in `src/init.ts`.
- Docs: `docs/commands/init.md`, and one sentence in `docs/write-your-own-track.md`.
- Tests: `test/init.test.ts`.
