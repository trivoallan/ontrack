import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { main } from '../src/cli.ts';
import { adr, cleanup, makeRepository } from './helpers/repository.ts';
import type { Files } from './helpers/repository.ts';

after(cleanup);

async function run(root: string, ...argv: string[]) {
  let stdout = '';
  let stderr = '';
  const code = await main(argv, {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  });
  return { code, stdout, stderr };
}

const TRACK = {
  'ADR-0001-record.md': adr(1, 'accepted'),
  'ADR-0006-commits.md': adr(1),
  'ADR-0007-tests.md': adr(1),
  'ADR-0008-docs.md': adr(1),
};
const HELD = { 'docs/adr/platform/ADR-0006-commits.md': adr(1) };
const repository = (ontrack?: unknown, local: Files = {}, track: Files = TRACK) => makeRepository({ tracks: { platform: track }, ontrack, local });
const ENTRY = '"ontrack": { "import": { "platform": {} } }';
const WARNING = 'would also import ADRs this repository does not hold yet';

test('add says how many other ADRs apply would import, and the entry that leaves them out', async () => {
  const r = await run(repository(), 'add', 'platform', 'ADR-0006-commits');
  assert.equal(r.code, 0);
  assert.ok(r.stderr.startsWith(
    'note: `npx -p @trivoallan/ontrack ontrack apply` would import 2 other ADRs of platform, and a ruling ends with it\n' +
      `  to leave out those you do not pick, write in package.json:  ${ENTRY}\nnext: `,
  ), r.stderr);
});

test('the entry it gives does leave them out', async () => {
  const root = repository({ import: { platform: {} } }, HELD);
  const r = await run(root, 'apply');
  assert.match(r.stdout, /^platform: 1 imported\n  imported      ADR-0001-record\n/);
});

test('add says nothing of it on demand, under --json, or when only an ADR shipped as accepted is left', async () => {
  assert.ok((await run(repository({ import: { platform: {} } }), 'add', 'platform', 'ADR-0006-commits')).stderr.startsWith('next: '));
  assert.equal((await run(repository(), '--json', 'add', 'platform', 'ADR-0006-commits')).stderr, '');
  const small = { 'ADR-0001-record.md': adr(1, 'accepted'), 'ADR-0006-commits.md': adr(1) };
  assert.ok((await run(repository(undefined, {}, small), 'add', 'platform', 'ADR-0006-commits')).stderr.startsWith('next: '));
});

test('an ADR that a held one requires would come on demand too: it does not count', async () => {
  const requires = adr(1).replace('status:', 'requires: [ADR-0007-tests]\nstatus:');
  const root = repository(undefined, { 'docs/adr/platform/ADR-0006-commits.md': requires }, { ...TRACK, 'ADR-0006-commits.md': requires });
  const { stdout } = await run(root, 'decide');
  assert.ok(stdout.includes(`${WARNING}: 1 of the track \`platform\`.`), stdout);
});

test('review, decide and suggest warn before apply, and keep their exit code', async () => {
  const root = repository(undefined, HELD);
  for (const argv of [['review', 'ADR-0006-commits'], ['decide'], ['suggest']]) {
    const r = await run(root, ...argv);
    assert.equal(r.code, 2);
    assert.ok(r.stdout.includes(`${WARNING}: 2 of the track \`platform\`.`), argv[0]);
    assert.ok(r.stdout.includes(ENTRY), argv[0]);
  }
});

test('the prompts say nothing of it on demand, nor the prompt that is there to import', async () => {
  const onDemand = repository({ import: { platform: {} } }, HELD);
  for (const argv of [['review', 'ADR-0006-commits'], ['decide'], ['suggest']]) {
    assert.ok(!(await run(onDemand, ...argv)).stdout.includes(WARNING), argv[0]);
  }
  const all = await run(repository(undefined, HELD), 'review');
  assert.match(all.stdout, /^Import the architecture decision records/);
  assert.ok(!all.stdout.includes(WARNING));
});

test('two tracks share one entry', async () => {
  const root = makeRepository({ tracks: { other: TRACK, platform: TRACK } });
  const { stdout } = await run(root, 'decide');
  assert.ok(stdout.includes('3 of the track `other`, 3 of the track `platform`.'));
  assert.ok(stdout.includes('"ontrack": { "import": { "other": {}, "platform": {} } }'));
});
