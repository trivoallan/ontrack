import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { main } from '../src/cli.ts';
import { documents, schemaOf } from '../src/documents.ts';
import { adr, cleanup, makeRepository, withAgents } from './helpers/repository.ts';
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

const snapshot = (root: string): Files =>
  Object.fromEntries(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .map((file) => [path.relative(root, file), readFileSync(file, 'utf8')]),
  );

const COMMITS = adr(1, 'proposed', 'Commits').replace('status:', 'adr: ADR-0006\nstatus:');
const PLATFORM = { 'ADR-0001-record.md': adr(1, 'accepted'), 'ADR-0006-commits.md': COMMITS, 'ADR-0007-tests.md': adr(1) };

/** A repository that imports `platform` on demand, and holds `local`. */
const onDemand = (local: Files = {}) =>
  makeRepository({ ontrack: { import: { platform: {} } }, tracks: { platform: PLATFORM }, local });

test('add imports the named ADR only, byte for byte, and writes the instructions block', async () => {
  const root = onDemand();
  const r = await run(root, 'add', 'platform', 'ADR-0006');
  assert.equal(r.stdout, 'platform: 1 imported\n  imported      ADR-0006-commits\nAGENTS.md: instructions block created\n');
  assert.equal(r.code, 0);
  assert.deepEqual(readdirSync(path.join(root, 'docs/adr/platform')), ['ADR-0006-commits.md']);
  assert.equal(readFileSync(path.join(root, 'docs/adr/platform/ADR-0006-commits.md'), 'utf8'), COMMITS);
  assert.match(readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), /platform\/ADR-0006-commits/);
});

test('afterwards plan no longer reports the ADR as available, and review offers it', async () => {
  const root = onDemand({ 'docs/adr/platform/ADR-0001-record.md': adr(1, 'accepted') });
  await run(root, 'add', 'platform', 'ADR-0006');
  assert.match((await run(root, 'plan')).stdout, /^platform: 1 available, 2 unchanged\n  available: .*\n$/);
  const review = JSON.parse((await run(root, '--json', 'review')).stdout);
  assert.deepEqual([review.kind, review.adrs.map((a: { ref: string }) => a.ref)], ['sequence', ['platform/ADR-0006-commits']]);
});

test('the next step names the ADR to rule, on standard error', async () => {
  const r = await run(onDemand(), 'add', 'platform', 'ADR-0006');
  assert.equal(
    r.stderr,
    'next: rule platform/ADR-0006-commits when you choose: the repository works as it is\n' +
      '  from a shell:  claude "$(npx -p @trivoallan/ontrack ontrack review platform/ADR-0006-commits)"\n' +
      '  as a prompt:   Run `npx -p @trivoallan/ontrack ontrack review platform/ADR-0006-commits` and follow its output.\n',
  );
});

test('an ADR the track ships as accepted has no ruling to take: no next step', async () => {
  const r = await run(onDemand(), 'add', 'platform', 'ADR-0001-record');
  assert.deepEqual([r.code, r.stderr], [0, '']);
});

test('the ADR is named by identifier, file name or reference', async () => {
  for (const name of ['ADR-0006', 'ADR-0006-commits', 'platform/ADR-0006-commits']) {
    const root = onDemand();
    assert.equal((await run(root, 'add', 'platform', name)).code, 0, name);
    assert.ok(existsSync(path.join(root, 'docs/adr/platform/ADR-0006-commits.md')), name);
  }
});

test('on a track that imports everything, add imports the named ADR only, and the others do not count in the exit code', async () => {
  const root = makeRepository({
    tracks: { platform: { ...PLATFORM, 'ADR-0008-docs.md': adr(2) } },
    local: { 'docs/adr/platform/ADR-0008-docs.md': adr(1, 'accepted') },
  });
  const r = await run(root, 'add', 'platform', 'ADR-0006');
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.stdout, /remaining/);
  assert.deepEqual(readdirSync(path.join(root, 'docs/adr/platform')), ['ADR-0006-commits.md', 'ADR-0008-docs.md']);
  assert.match((await run(root, 'plan')).stdout, /^platform: 1 revised, 2 new, 1 unchanged\n/);
});

// An error: its code and message, and no file written.
async function refused(root: string, args: string[], message: string) {
  const before = snapshot(root);
  const r = await run(root, 'add', ...args);
  assert.deepEqual([r.code, r.stdout, r.stderr], [1, '', `ontrack${message}\n`]);
  assert.deepEqual(snapshot(root), before);
}

test('a name that matches none suggests the ADRs of that track, held or not', async () => {
  const near = (name: string, refs: string) => refused(onDemand(), ['platform', name], `[E504]: track "platform" ships no ADR named "${name}"; did you mean ${refs}?`);
  await near('ADR-6', 'platform/ADR-0006-commits');
  await near('commit', 'platform/ADR-0006-commits');
  await near('platform/ADR-0006', 'platform/ADR-0006-commits');
  await refused(onDemand(), ['platform', 'nothing'], '[E504]: track "platform" ships no ADR named "nothing"; run `npx -p @trivoallan/ontrack ontrack plan --all` to list them');
});

test('a copy the track no longer ships is not an ADR of the track', async () => {
  const root = onDemand({ 'docs/adr/platform/ADR-0009-old.md': adr(1) });
  await refused(root, ['platform', 'ADR-0009-old'], '[E504]: track "platform" ships no ADR named "ADR-0009-old"; run `npx -p @trivoallan/ontrack ontrack plan --all` to list them');
});

test('a name that matches several lists them', async () => {
  const twin = COMMITS;
  const root = makeRepository({ tracks: { platform: { 'ADR-0006-a.md': twin, 'ADR-0006-b.md': twin } } });
  await refused(root, ['platform', 'ADR-0006'], '[E505]: "ADR-0006" names several ADRs of track "platform": platform/ADR-0006-a, platform/ADR-0006-b; name one by its reference');
});

test('a reference to another track is refused', async () => {
  const root = makeRepository({ tracks: { platform: PLATFORM, other: PLATFORM } });
  await refused(root, ['platform', 'other/ADR-0006-commits'], '[E503]: "other/ADR-0006-commits" is not a reference to an ADR of track "platform", which starts with platform/');
});

test('an unknown alias lists the installed tracks, never local', async () => {
  const root = makeRepository({ tracks: { platform: PLATFORM, other: PLATFORM }, local: { 'docs/adr/mine.md': adr() } });
  await refused(root, ['plattform', 'ADR-0006'], '[E501]: no track is installed as "plattform"; use one of other, platform');
  await refused(root, ['local', 'mine'], '[E501]: no track is installed as "local"; use one of other, platform');
  await refused(makeRepository(), ['platform', 'ADR-0006'], '[E501]: no track is installed as "platform"; none is installed');
});

test('a held ADR is left as it is, whatever its status, and no file changes', async () => {
  for (const [status, copy] of [['rejected', adr(1, 'rejected')], ['accepted', adr(1, 'accepted')], ['without a status', 'No frontmatter.\n']]) {
    const root = onDemand({ 'docs/adr/platform/ADR-0006-commits.md': copy });
    const before = snapshot(root);
    const r = await run(root, 'add', 'platform', 'ADR-0006');
    assert.deepEqual([r.code, r.stdout, r.stderr], [0, `platform/ADR-0006-commits is already in the repository, ${status}: nothing was written\n`, '']);
    assert.deepEqual(snapshot(root), before);
  }
});

test('a held copy still in the flat layout is not moved', async () => {
  const root = onDemand({ 'docs/adr/ADR-0006-commits.md': adr(1, 'rejected', 'Our commits') });
  const before = snapshot(root);
  const r = await run(root, '--json', 'add', 'platform', 'ADR-0006');
  assert.equal(r.code, 0);
  assert.deepEqual(documents.add.model.parse(JSON.parse(r.stdout)), {
    $schema: schemaOf('add'),
    adr: { ref: 'platform/ADR-0006-commits', title: 'Our commits', status: 'rejected', path: 'docs/adr/ADR-0006-commits.md' },
    result: 'held',
    required: [],
    agents: [],
    pending: false,
  });
  assert.deepEqual(snapshot(root), before);
});

test('a pending folder rename stops add, and plan still reports it', async () => {
  const root = onDemand({ 'docs/adr/old/ADR-0001-record.md': adr(1, 'accepted') });
  await refused(root, ['platform', 'ADR-0006'], '[E502]: docs/adr/old/ must first become docs/adr/platform/; run `npx -p @trivoallan/ontrack ontrack apply`, then add again; nothing was written');
  assert.match((await run(root, 'plan')).stdout, /rename: docs\/adr\/old\/ → docs\/adr\/platform\//);
});

test('a block that cannot be updated: the ADR is in place, exit 2', async () => {
  const root = onDemand({ 'AGENTS.md': '<!-- ontrack:begin -->\n' });
  const r = await run(root, 'add', 'platform', 'ADR-0006');
  assert.equal(r.code, 2);
  assert.match(r.stdout, /\nAGENTS\.md: skipped, expected one/);
  assert.match(r.stderr, /\nexit code 2: .*\n$/);
  assert.ok(existsSync(path.join(root, 'docs/adr/platform/ADR-0006-commits.md')));
});

test('a private track in a public repository is warned about, as in apply, when it imports', async () => {
  const root = onDemand();
  writeFileSync(path.join(root, 'node_modules/platform/package.json'), JSON.stringify({ name: 'platform', ontrack: { adr: 'adr', visibility: 'private' } }));
  writeFileSync(path.join(root, 'package.json'), JSON.stringify({ devDependencies: { platform: '1' }, ontrack: { visibility: 'public' } }));
  const warning = 'warning: platform: private track, public repository\n';
  assert.ok((await run(root, 'add', 'platform', 'ADR-0006')).stderr.startsWith(warning));
  assert.equal((await run(root, '--json', 'add', 'platform', 'ADR-0007-tests')).stderr, warning);
  assert.equal((await run(root, 'add', 'platform', 'ADR-0006')).stderr, '');
});

test('add --json: the ADR, the result, the lines on AGENTS.md, and no next step', async () => {
  const root = withAgents(onDemand());
  const r = await run(root, '--json', 'add', 'platform', 'ADR-0006');
  assert.deepEqual([r.code, r.stderr], [0, '']);
  assert.deepEqual(documents.add.model.parse(JSON.parse(r.stdout)), {
    $schema: schemaOf('add'),
    adr: { ref: 'platform/ADR-0006-commits', title: 'Commits', status: 'proposed', path: 'docs/adr/platform/ADR-0006-commits.md' },
    result: 'imported',
    required: [],
    agents: ['AGENTS.md: instructions block updated'],
    pending: false,
  });
});

test('add without an ADR is a usage error', async () => {
  const r = await run(onDemand(), 'add', 'platform');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E001\]: /);
});

const required = (...names: string[]) => `---\nstatus: proposed\nrevision: 1\nrequires: [${names.join(', ')}]\n---\n`;
const CHAIN = { 'ADR-0001-a.md': required('ADR-0002-b'), 'ADR-0002-b.md': required('ADR-0003-c', 'ADR-0001-a'), 'ADR-0003-c.md': adr(1, 'proposed', 'C'), 'ADR-0004-d.md': adr(1) };

test('add imports what the ADR requires, transitively and once, and names what requires each', async () => {
  for (const ontrack of [{ import: { platform: {} } }, undefined]) {
    const root = makeRepository({ ontrack, tracks: { platform: CHAIN } });
    const r = await run(root, 'add', 'platform', 'ADR-0001-a');
    assert.equal(r.code, 0);
    assert.equal(
      r.stdout,
      'platform: 3 imported\n  imported      ADR-0001-a\n  imported      ADR-0002-b (required by ADR-0001-a)\n  imported      ADR-0003-c (required by ADR-0002-b)\nAGENTS.md: instructions block created\n',
    );
    assert.deepEqual(readdirSync(path.join(root, 'docs/adr/platform')), ['ADR-0001-a.md', 'ADR-0002-b.md', 'ADR-0003-c.md']);
    assert.equal(readFileSync(path.join(root, 'docs/adr/platform/ADR-0002-b.md'), 'utf8'), CHAIN['ADR-0002-b.md']);
  }
});

test('add leaves a required ADR the repository holds as it is, and goes no further through a rejected one', async () => {
  const at = async (status: string) => {
    const held = adr(1, status);
    const root = makeRepository({ ontrack: { import: { platform: {} } }, tracks: { platform: CHAIN }, local: { 'docs/adr/platform/ADR-0002-b.md': held } });
    const r = await run(root, 'add', 'platform', 'ADR-0001-a');
    assert.equal(readFileSync(path.join(root, 'docs/adr/platform/ADR-0002-b.md'), 'utf8'), held);
    return [r.stdout.split('\n')[0], existsSync(path.join(root, 'docs/adr/platform/ADR-0003-c.md'))];
  };
  assert.deepEqual(await at('accepted'), ['platform: 2 imported', true]);
  assert.deepEqual(await at('rejected'), ['platform: 1 imported', false]);
});

test('an ADR named to add is not said to be required by another', async () => {
  const root = makeRepository({ ontrack: { import: { platform: {} } }, tracks: { platform: CHAIN }, local: { 'docs/adr/platform/ADR-0001-a.md': adr(1) } });
  assert.match((await run(root, 'plan')).stdout, /ADR-0002-b \(required by ADR-0001-a\)/);
  assert.match((await run(root, 'add', 'platform', 'ADR-0002-b')).stdout, /\n  imported      ADR-0002-b\n/);
});

test('add warns of a required ADR the track does not ship, under --json too', async () => {
  const at = () => makeRepository({ tracks: { platform: { 'A.md': required('B'), 'B.md': required('ADR-99') } } });
  const warning = 'warning: platform: B requires "ADR-99", which designates no single ADR of the track: tell its author\n';
  const r = await run(at(), 'add', 'platform', 'A');
  assert.equal(r.code, 0);
  assert.ok(r.stderr.startsWith(warning));
  assert.equal((await run(at(), '--json', 'add', 'platform', 'A')).stderr, warning);
});

test('add --json lists the required ADRs it imported, each with the one that requires it', async () => {
  const root = withAgents(makeRepository({ tracks: { platform: CHAIN } }));
  const document = documents.add.model.parse(JSON.parse((await run(root, '--json', 'add', 'platform', 'ADR-0001-a')).stdout));
  assert.equal(document.adr.ref, 'platform/ADR-0001-a');
  assert.deepEqual(document.required, [
    { ref: 'platform/ADR-0002-b', title: null, status: 'proposed', path: 'docs/adr/platform/ADR-0002-b.md', requiredBy: 'platform/ADR-0001-a' },
    { ref: 'platform/ADR-0003-c', title: 'C', status: 'proposed', path: 'docs/adr/platform/ADR-0003-c.md', requiredBy: 'platform/ADR-0002-b' },
  ]);
});

test('a held ADR: the instructions block out of date or missing is said, and left to apply', async () => {
  const held = { 'docs/adr/platform/ADR-0006-commits.md': COMMITS };
  const missing = onDemand(held);
  const stale = onDemand({ ...held, 'AGENTS.md': '<!-- ontrack:begin -->\n<!-- ontrack:end -->\n' });
  for (const [root, state] of [[missing, 'missing'], [stale, 'out of date']]) {
    const before = snapshot(root);
    const r = await run(root, 'add', 'platform', 'ADR-0006');
    assert.deepEqual([r.code, r.stderr], [0, `next: the instructions block of AGENTS.md is ${state}, \`npx -p @trivoallan/ontrack ontrack apply\` updates it\n`]);
    const json = await run(root, '--json', 'add', 'platform', 'ADR-0006');
    const document = documents.add.model.parse(JSON.parse(json.stdout));
    assert.deepEqual([json.code, json.stderr, document.agents, document.pending], [0, '', [`AGENTS.md: instructions block ${state}`], false]);
    assert.deepEqual(snapshot(root), before);
  }
});

test('a held ADR: what apply would import comes before the advice to run it', async () => {
  const root = makeRepository({ tracks: { platform: PLATFORM }, local: { 'docs/adr/platform/ADR-0006-commits.md': COMMITS } });
  const { stderr } = await run(root, 'add', 'platform', 'ADR-0006');
  assert.match(stderr, /^note: .* would import another ADR of platform, .*\n.*\nnext: the instructions block/);
});
