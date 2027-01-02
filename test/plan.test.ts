import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { buildPlan, formatPlan, formatSettled, formatShared, hasPendingChanges, NO_TRACK_NEXT, PLAN_EXIT_NOTE } from '../src/plan.ts';
import { sharedTraitKeys } from '../src/instructions.ts';
import type { Plan } from '../src/plan.ts';
import { main } from '../src/cli.ts';
import { planDocument } from '../src/documents.ts';
import { adr, cleanup, makeRepository, makeTree, withAgents } from './helpers/repository.ts';
import type { Files } from './helpers/repository.ts';

after(cleanup);

const list = (text: string) => ({ lines: ['instructions:', `  - ${text}`], texts: [text] });
const categories = (plan: Plan) =>
  Object.fromEntries(plan[0].adrs.map((a) => [a.name, a.category]));

async function plan(root: string, ...options: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(['plan', ...options], io);
  return { code, stdout, stderr };
}

// Track ADRs and their local copy

test('namespaced copy wins over a flat one', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(2) } },
    local: { 'docs/adr/platform/ADR-0006.md': adr(2), 'docs/adr/ADR-0006.md': adr(1) },
  });
  const [s] = buildPlan(root);
  assert.equal(s.adrs[0].category, 'unchanged');
  assert.deepEqual(s.migration, []);
});

test('subdirectories of the track ADR directory are ignored', () => {
  const root = makeRepository({ tracks: { platform: { 'templates/example.md': adr(1) } } });
  assert.deepEqual(buildPlan(root)[0].adrs, []);
});

// From "Track ADR categories" to "Own ADRs in a historical layout"

test('new, revised, unchanged, undetermined and unreadable', () => {
  const root = makeRepository({
    tracks: {
      platform: {
        'A.md': adr(1),
        'B.md': adr(2),
        'C.md': adr(3),
        'D.md': adr(1),
        'E.md': adr(1),
      },
    },
    local: {
      'docs/adr/platform/B.md': adr(1, 'accepted'),
      'docs/adr/platform/C.md': adr(3, 'accepted'),
      'docs/adr/platform/D.md': adr(0),
      'docs/adr/platform/E.md': 'no frontmatter',
    },
  });
  const p = buildPlan(root);
  assert.deepEqual(categories(p), {
    'A.md': 'new', 'B.md': 'revised', 'C.md': 'unchanged', 'D.md': 'undetermined', 'E.md': 'unreadable',
  });
  assert.deepEqual(p[0].adrs.find((a) => a.name === 'B.md'), { name: 'B.md', category: 'revised', title: null, status: 'accepted', from: 1, to: 2 });
});

test('an ADR shipped no more is removed', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/platform/ADR-0006.md': adr(1), 'docs/adr/platform/ADR-0012.md': adr(1) },
  });
  assert.equal(categories(buildPlan(root))['ADR-0012.md'], 'removed');
});

test("the repository's own ADR is ignored", () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/local/0001-use-postgres.md': adr(1), 'docs/adr/platform/ADR-0006.md': adr(1) },
  });
  const out = formatPlan(buildPlan(root));
  assert.doesNotMatch(out, /postgres/);
  assert.equal(out, 'platform: 1 unchanged\n');
});

// From "Migration of own ADRs" to "Migration of own ADRs in the full listing"

test('own ADRs directly in docs/adr/ are a migration to docs/adr/local/, after the tracks', async () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: {
      'docs/adr/ADR-0002-queue.md': adr(),
      'docs/adr/ADR-0001-cache.md': adr(),
      'docs/adr/platform/ADR-0006.md': adr(1),
    },
  });
  const expected =
    'platform: 1 unchanged\nmigration: 2 files docs/adr/ → docs/adr/local/\n  move          ADR-0001-cache.md\n  move          ADR-0002-queue.md\n';
  const r = await plan(withAgents(root));
  assert.equal(r.stdout, expected);
  assert.equal(r.code, 2);
  assert.match(formatPlan(buildPlan(root), { all: true }), /migration: 2 files docs\/adr\/ → docs\/adr\/local\/\n  move          ADR-0001-cache\.md/);
});

test('a flat file a track ships is not an own ADR', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/ADR-0006.md': adr(1), 'docs/adr/platform/ADR-0006.md': adr(1) },
  });
  assert.equal(formatPlan(buildPlan(root)), 'platform: 1 unchanged\n');
});

test('own ADRs to move without any track', async () => {
  const r = await plan(withAgents(makeTree({ 'package.json': '{}', 'docs/adr/ADR-0001-cache.md': adr() })));
  assert.equal(r.stdout, 'no track found\nmigration: 1 file docs/adr/ → docs/adr/local/\n  move          ADR-0001-cache.md\n');
  assert.equal(r.code, 2);
});

// Flat-layout migration

test('historical downstream repository', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1), 'ADR-0010.md': adr(1) } },
    local: { 'docs/adr/ADR-0010.md': adr(1), 'docs/adr/ADR-0006.md': adr(1) },
  });
  const out = formatPlan(buildPlan(root));
  assert.equal(out, [
    'platform: 2 unchanged',
    'migration: 2 files docs/adr/ → docs/adr/platform/',
    '  move          ADR-0006.md',
    '  move          ADR-0010.md',
    '',
  ].join('\n'));
});

test('a single migrated file is singular', () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1) } }, local: { 'docs/adr/A.md': adr(1) } });
  assert.match(formatPlan(buildPlan(root)), /^migration: 1 file docs\/adr\//m);
});

// From "Output steps" to "AGENTS.md lines after the tracks"

test('nothing to do', async () => {
  const tracks: Record<string, Files> = { platform: {} };
  const local: Files = {};
  for (let i = 1; i <= 14; i += 1) {
    tracks.platform[`ADR-${i}.md`] = adr(1);
    local[`docs/adr/platform/ADR-${i}.md`] = adr(1);
  }
  const r = await plan(withAgents(makeRepository({ tracks, local })));
  assert.equal(r.stdout, 'platform: 14 unchanged\n');
  assert.equal(r.code, 0);
});

test('mixed track: counts in contract order', () => {
  const tracks: Record<string, Files> = { platform: { 'N.md': adr(1), 'R1.md': adr(2), 'R2.md': adr(2) } };
  const local: Files = { 'docs/adr/platform/R1.md': adr(1), 'docs/adr/platform/R2.md': adr(1) };
  for (let i = 1; i <= 11; i += 1) {
    tracks.platform[`U${i}.md`] = adr(1);
    local[`docs/adr/platform/U${i}.md`] = adr(1);
  }
  const lines = formatPlan(buildPlan(makeRepository({ tracks, local }))).split('\n');
  assert.equal(lines[0], 'platform: 2 revised, 1 new, 11 unchanged');
  assert.deepEqual(lines.slice(1, 4), [
    '  new           N',
    '  revised       R1 (revision 1 → 2)',
    '  revised       R2 (revision 1 → 2)',
  ]);
});

test('tracks are sorted by alias', () => {
  const root = makeRepository({
    tracks: { zeta: { 'A.md': adr(1) }, alpha: { 'A.md': adr(1) } },
    local: { 'docs/adr/zeta/A.md': adr(1), 'docs/adr/alpha/A.md': adr(1) },
  });
  assert.equal(formatPlan(buildPlan(root)), 'alpha: 1 unchanged\nzeta: 1 unchanged\n');
});

test('no track', async () => {
  const r = await plan(makeTree({ 'package.json': '{}' }));
  assert.equal(r.stdout, 'no track found\n');
  assert.equal(r.stderr, NO_TRACK_NEXT);
  assert.equal(r.code, 0);
});

test('no track: the track is offered as an option', () => {
  const [first] = NO_TRACK_NEXT.split('\n');
  assert.equal(first, 'optional: a track can rule conventions for this repository, for instance the public engineering track');
  assert.doesNotMatch(NO_TRACK_NEXT, /^next:/m);
});

test("in a track's own directory, plan says to try it from a repository next to it", async () => {
  const manifest = { name: '@acme/platform-track', ontrack: { adr: 'adr' } };
  const r = await plan(makeTree({ 'package.json': JSON.stringify(manifest), 'adr/.keep': '' }));
  assert.equal(r.stdout, 'no track found\n');
  const dir = r.stderr.match(/file:\.\.\/(\S+)/)?.[1];
  assert.equal(
    r.stderr,
    'this directory is the track @acme/platform-track: plan and apply run in a repository that installs it, for instance one next to it\n' +
      `  npm i -D @acme/platform-track@file:../${dir}\n  npx -p @trivoallan/ontrack ontrack plan\n`,
  );
  assert.equal(r.code, 0);
});

test("a track's declared namespace names the alias to install when the package name gives another", async () => {
  const manifest = { name: 'platform', ontrack: { adr: 'adr', namespace: 'plat' } };
  const r = await plan(makeTree({ 'package.json': JSON.stringify(manifest) }));
  assert.match(r.stderr, /npm i -D plat@file:/);
});

test('a package.json with an ontrack key but no adr is not a track', async () => {
  const r = await plan(makeTree({ 'package.json': JSON.stringify({ name: 'app', ontrack: { visibility: 'public' } }) }));
  assert.equal(r.stderr, NO_TRACK_NEXT);
});

test('exit 2: the last line of standard error says it is not a failure', async () => {
  const r = await plan(withAgents(makeTree({ 'package.json': '{}', 'docs/adr/ADR-0001-cache.md': adr() })));
  assert.equal(r.code, 2);
  assert.ok(r.stderr.endsWith(PLAN_EXIT_NOTE));
  assert.equal(PLAN_EXIT_NOTE, 'exit code 2: the changes listed above are pending, this is not a failure\n');
});

test('exit 0: no line on the exit code', async () => {
  const root = withAgents(makeRepository({ tracks: { platform: { 'A.md': adr(1) } }, local: { 'docs/adr/platform/A.md': adr(1) } }));
  const r = await plan(root);
  assert.equal(r.code, 0);
  assert.equal(r.stderr, '');
});

test('the fixture the commands reference shows is what formatPlan prints', () => {
  const example = readFileSync(new URL('fixtures/plan/output.txt', import.meta.url), 'utf8');
  const p: Plan = [{
    namespace: 'platform',
    adrDir: 'node_modules/platform/adr',
    adrs: [
      { name: 'ADR-0001.md', category: 'unchanged', title: null },
      { name: 'ADR-0003.md', category: 'unchanged', title: null },
      { name: 'ADR-0006.md', category: 'revised', title: 'Commits', from: 1, to: 2 },
      { name: 'ADR-0008.md', category: 'unchanged', title: null },
      { name: 'ADR-0010.md', category: 'revised', title: 'Forge and CI', from: 3, to: 4 },
      { name: 'ADR-0015.md', category: 'new', title: 'Observability' },
    ],
    migration: ['ADR-0001.md', 'ADR-0003.md', 'ADR-0006.md', 'ADR-0008.md', 'ADR-0010.md'],
  }];
  assert.equal(formatPlan(p), example);
});

// Titles

test('new ADR with its title, from a heading repeating the name', () => {
  const root = makeRepository({
    tracks: {
      trivoallan: { 'ADR-0001.md': '---\nrevision: 1\n---\n\n# ADR-0001: Record significant decisions as ADRs\n' },
    },
  });
  assert.match(formatPlan(buildPlan(root)), /^ {2}new {11}ADR-0001 {2}Record significant decisions as ADRs$/m);
});

test('revised ADR with its title, read from the track copy', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(2, 'proposed', 'Commits') } },
    local: { 'docs/adr/platform/ADR-0006.md': adr(1, 'accepted', 'Old commits title') },
  });
  assert.match(formatPlan(buildPlan(root)), /^ {2}revised {7}ADR-0006 {2}Commits \(revision 1 → 2\)$/m);
});

test('removed ADR keeps its local title', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/platform/ADR-0006.md': adr(1), 'docs/adr/platform/ADR-0012.md': adr(1, 'accepted', 'Hosting') },
  });
  assert.match(formatPlan(buildPlan(root)), /^ {2}removed {7}ADR-0012 {2}Hosting$/m);
});

test('ADR without a title ends with its name, no trailing spaces', () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0020.md': adr(1) } } });
  assert.match(formatPlan(buildPlan(root)), /^ {2}new {11}ADR-0020$/m);
});

test('ADR whose name carries a slug shows no title', () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0006-commits.md': adr(1, 'proposed', 'Commits') } } });
  assert.match(formatPlan(buildPlan(root)), /^ {2}new {11}ADR-0006-commits$/m);
});

// Exit code

test('undetermined only gives 2', async () => {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(0) } },
    local: { 'docs/adr/platform/A.md': adr(0) },
  });
  assert.equal((await plan(root)).code, 2);
});

test("undetermined: the track's copy has no revision, its author adds one", async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr() } }, local: { 'docs/adr/platform/A.md': adr() } });
  const r = await plan(root);
  assert.match(r.stdout, /^ {2}undetermined {2}A\n {4}! the track's copy has no usable revision: its author adds one, revision: 1 for a first version$/m);
  assert.doesNotMatch(r.stderr, /--confirm/);
});

test('undetermined: your copy has no revision, plan names the confirm command', async () => {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(1), 'B.md': adr(3) } },
    local: { 'docs/adr/platform/A.md': adr(), 'docs/adr/platform/B.md': adr(0, 'accepted') },
  });
  const r = await plan(root);
  assert.match(r.stdout, /^ {4}! your copy has no revision: if your ruling still holds, apply --confirm A gives it revision 1$/m);
  assert.match(r.stdout, /apply --confirm B gives it revision 3$/m);
  assert.match(r.stderr, /^next: 2 undetermined ADRs: confirm each ruling that still holds\n {2}npx -p @trivoallan\/ontrack ontrack apply --confirm A\n {2}npx -p @trivoallan\/ontrack ontrack apply --confirm B\n/m);
});

test('undetermined: a track revision of 0 is not one to confirm', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(0) } }, local: { 'docs/adr/platform/A.md': adr() } });
  const r = await plan(root);
  assert.match(r.stdout, /no usable revision/);
  assert.doesNotMatch(r.stderr, /--confirm/);
});

test('removed only counts as pending', () => {
  assert.equal(hasPendingChanges([{ adrs: [{ category: 'removed' }], migration: [] }]), true);
  assert.equal(hasPendingChanges([{ adrs: [{ category: 'unchanged' }], migration: [] }]), false);
});

test('missing track ADR directory gives 1 and names the track', async () => {
  const root = makeTree({
    'package.json': JSON.stringify({ devDependencies: { platform: '1' } }),
    'node_modules/platform/package.json': JSON.stringify({ name: 'platform', ontrack: { adr: 'docs/adr' } }),
  });
  const r = await plan(root);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /platform.*docs\/adr/);
});

// Check category

const ruled = (...extra: string[]) => ['---', 'status: accepted', 'revision: 1', ...extra, 'traits:', '  commits:', '    tool: commitlint', '---', '', 'Body.', ''].join('\n');
const shipped = (revision: number, ...extra: string[]) => ['---', 'status: proposed', `revision: ${revision}`, ...extra, 'traits:', '  commits:', '    tool:', '---', '', 'Body.', 'check: exit 0', ''].join('\n');
// The track's copy at a revision that adds the trait key `commits.scopes`: the ruling is taken again.
const moved = (revision: number, ...extra: string[]) => shipped(revision, ...extra).replace('    tool:\n', '    tool:\n    scopes:\n');
const one = (local: string, upstream: string) =>
  makeRepository({ tracks: { trivoallan: { 'ADR-0006-commits.md': upstream } }, local: { 'docs/adr/trivoallan/ADR-0006-commits.md': local } });

test('check added, changed or removed upstream: check', () => {
  for (const [local, upstream] of [
    [ruled(), shipped(1, 'check: npx commitlint --last')],
    [ruled('check: exit 0'), shipped(1, 'check: exit 1')],
    [ruled('check: exit 0'), shipped(1)],
  ]) {
    assert.equal(buildPlan(one(local, upstream))[0].adrs[0].category, 'check');
  }
});

test('same check with a different ruling, or a check line only in the body: unchanged', () => {
  assert.equal(buildPlan(one(ruled('check: exit 0'), shipped(1, 'check: exit 0  ')))[0].adrs[0].category, 'unchanged');
  assert.equal(buildPlan(one(ruled(), shipped(1)))[0].adrs[0].category, 'unchanged');
});

test('revised wins over check', () => {
  const [s] = buildPlan(one(ruled(), moved(2, 'check: exit 0')));
  assert.equal(s.adrs[0].category, 'revised');
  assert.equal(s.adrs[0].check, undefined);
});

test('check output: counts, then the - and + lines; exit 2', async () => {
  const root = withAgents(makeRepository({
    tracks: { trivoallan: { 'ADR-0001-a.md': adr(1), 'ADR-0006-commits.md': shipped(1, 'check: npx commitlint --last') } },
    local: { 'docs/adr/trivoallan/ADR-0001-a.md': adr(1), 'docs/adr/trivoallan/ADR-0006-commits.md': ruled('check: exit 0') },
  }));
  const r = await plan(root);
  assert.equal(r.stdout, 'trivoallan: 1 check, 1 unchanged\n  check         ADR-0006-commits\n    - check: exit 0\n    + check: npx commitlint --last\n');
  assert.equal(r.code, 2);
});

test('check output: added shows + only, removed shows - only', () => {
  assert.equal(formatPlan(buildPlan(one(ruled(), shipped(1, 'check: exit 0')))), 'trivoallan: 1 check, 0 unchanged\n  check         ADR-0006-commits\n    + check: exit 0\n');
  assert.equal(formatPlan(buildPlan(one(ruled('check: exit 0'), shipped(1)))), 'trivoallan: 1 check, 0 unchanged\n  check         ADR-0006-commits\n    - check: exit 0\n');
});

// From "Full listing option" to "No trailing spaces in the full listing"

const fm = (status: string | null, revision = 1, ...extra: string[]) =>
  ['---', ...(status === null ? [] : [`status: ${status}`]), `revision: ${revision}`, ...extra, '---', '', 'Body.', ''].join('\n');
const listing = (tracks: Files, local: Files) =>
  formatPlan(buildPlan(makeRepository({ tracks: { platform: tracks }, local })), { all: true });
const at = (file: string) => `docs/adr/platform/${file}`;

test('--all lists the unchanged ADRs with their status', () => {
  const out = listing(
    { 'ADR-0001.md': fm('proposed'), 'ADR-0002.md': fm('proposed') },
    { [at('ADR-0001.md')]: fm('accepted'), [at('ADR-0002.md')]: fm('accepted') },
  );
  assert.equal(out, 'platform: 2 unchanged\n  unchanged     accepted    ADR-0001\n  unchanged     accepted    ADR-0002\n');
});

test('--all interleaves the categories by name', () => {
  const out = listing(
    { 'ADR-0001.md': fm('proposed'), 'ADR-0002.md': fm('proposed', 2), 'ADR-0003.md': fm('proposed') },
    { [at('ADR-0001.md')]: fm('accepted'), [at('ADR-0002.md')]: fm('accepted'), [at('ADR-0003.md')]: fm('accepted') },
  );
  assert.deepEqual(out.split('\n').slice(1, 4), [
    '  unchanged     accepted    ADR-0001',
    '  revised       accepted    ADR-0002 (revision 1 → 2)',
    '  unchanged     accepted    ADR-0003',
  ]);
});

test('without --all: no unchanged line, no status column', () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0001.md': fm('proposed'), 'ADR-0002.md': fm('proposed', 2), 'ADR-0003.md': fm('proposed') } },
    local: { [at('ADR-0001.md')]: fm('accepted'), [at('ADR-0002.md')]: fm('accepted') },
  });
  assert.equal(
    formatPlan(buildPlan(root)),
    'platform: 1 revised, 1 new, 1 unchanged\n  revised       ADR-0002 (revision 1 → 2)\n  new           ADR-0003\n',
  );
});

test('--all keeps the check lines in place', () => {
  const out = formatPlan(buildPlan(one(ruled('check: exit 0'), shipped(1, 'check: exit 1'))), { all: true });
  assert.equal(out, 'trivoallan: 1 check, 0 unchanged\n  check         accepted    ADR-0006-commits\n    - check: exit 0\n    + check: exit 1\n');
});

test('--all: a rejected ADR', () => {
  const out = listing({ 'ADR-0013-frontend.md': fm('proposed') }, { [at('ADR-0013-frontend.md')]: fm('rejected') });
  assert.match(out, /^ {2}unchanged {5}rejected {4}ADR-0013-frontend$/m);
});

test('the status is the local one, not the track\'s', () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': fm('proposed') } }, local: { [at('A.md')]: fm('accepted') } });
  assert.equal(buildPlan(root)[0].adrs[0].status, 'accepted');
});

test('--all: a trailing comment is not part of the status', () => {
  const out = listing(
    { 'A.md': fm('proposed') },
    { [at('A.md')]: fm('accepted     # proposed as shipped; accepted or rejected once ruled') },
  );
  assert.match(out, /^ {2}unchanged {5}accepted {4}A$/m);
});

test('--all: a new ADR has no status', () => {
  assert.match(listing({ 'A.md': fm('proposed') }, {}), /^ {2}new {11}- {11}A$/m);
});

test('--all: an unreadable copy, or one without status, has no status', () => {
  const out = listing(
    { 'A.md': fm('proposed'), 'B.md': fm('proposed') },
    { [at('A.md')]: 'no frontmatter\n', [at('B.md')]: fm(null) },
  );
  assert.match(out, /^ {2}unreadable {4}- {11}A$/m);
  assert.match(out, /^ {2}unchanged {5}- {11}B$/m);
});

test('--all: a removed ADR keeps its status and title', () => {
  const out = listing({ 'ADR-0001.md': fm('proposed') }, { [at('ADR-0012.md')]: fm('accepted', 1, 'title: Hosting') });
  assert.match(out, /^ {2}removed {7}accepted {4}ADR-0012 {2}Hosting$/m);
});

test('--all: the exit code is the one of plan', async () => {
  const done = withAgents(makeRepository({
    tracks: { platform: { 'A.md': fm('proposed'), 'B.md': fm('proposed') } },
    local: { [at('A.md')]: fm('accepted'), [at('B.md')]: fm('rejected') },
  }));
  assert.equal((await plan(done)).code, 0);
  const all = await plan(done, '--all');
  assert.equal(all.code, 0);
  assert.match(all.stdout, /^ {2}unchanged {5}rejected {4}B$/m);

  const pending = makeRepository({ tracks: { platform: { 'A.md': fm('proposed', 2) } }, local: { [at('A.md')]: fm('accepted') } });
  assert.equal((await plan(pending)).code, 2);
  assert.equal((await plan(pending, '--all')).code, 2);
});

// From "Rename of an orphan folder" to "Ambiguous orphan folders"

test('alias changed: the old folder is a rename, classified in place', async () => {
  const root = makeRepository({
    tracks: { engineering: { 'A.md': adr(1), 'B.md': adr(2) } },
    local: { 'docs/adr/old/A.md': adr(1, 'accepted'), 'docs/adr/old/B.md': adr(2, 'accepted') },
  });
  const [s] = buildPlan(root);
  assert.equal(s.rename, 'old');
  assert.deepEqual(categories(buildPlan(root)), { 'A.md': 'unchanged', 'B.md': 'unchanged' });
  const r = await plan(root);
  assert.equal(r.stdout, 'engineering: 2 unchanged\nrename: docs/adr/old/ → docs/adr/engineering/\n');
  assert.equal(r.code, 2);
});

// Same ADRs, installed under the scoped name: `add`, `apply`, `review` and
// `check` read the track through the same discovery.
test('going from the alias to the scoped name: nothing new under the name without the scope, a rename from another alias', async () => {
  const shipped = { 'A.md': adr(1), 'B.md': adr(2) };
  const ruled = (folder: string) => ({ [`docs/adr/${folder}/A.md`]: adr(1, 'accepted'), [`docs/adr/${folder}/B.md`]: adr(2, 'accepted') });
  const same = await plan(makeRepository({ tracks: { '@acme/engineering': shipped }, local: ruled('engineering') }));
  assert.deepEqual([same.stdout, same.code], ['engineering: 2 unchanged\n', 0]);
  const other = await plan(makeRepository({ tracks: { '@acme/engineering': shipped }, local: ruled('acme') }));
  assert.deepEqual([other.stdout, other.code], ['engineering: 2 unchanged\nrename: docs/adr/acme/ → docs/adr/engineering/\n', 2]);
});

test('an import entry names a scoped track by its namespace', () => {
  const root = makeRepository({ tracks: { '@acme/engineering': { 'A.md': adr(1) } }, ontrack: { import: { engineering: {} } } });
  assert.deepEqual(categories(buildPlan(root)), { 'A.md': 'available' });
});

test('rename line follows the ADR lines; revised and removed read in the old folder', () => {
  const root = makeRepository({
    tracks: { engineering: { 'A.md': adr(2), 'N.md': adr(1) } },
    local: { 'docs/adr/old/A.md': adr(1, 'accepted'), 'docs/adr/old/Z.md': adr(1, 'accepted') },
  });
  assert.equal(
    formatPlan(buildPlan(root)),
    [
      'engineering: 1 revised, 1 new, 1 removed, 0 unchanged',
      '  revised       A (revision 1 → 2)',
      '  new           N',
      '  removed       Z',
      'rename: docs/adr/old/ → docs/adr/engineering/',
      '',
    ].join('\n'),
  );
});

test('a pending rename is a pending change', () => {
  assert.equal(hasPendingChanges([{ adrs: [], migration: [], rename: 'old' }]), true);
});

test('no rename: the folder of an installed track, local, or a folder sharing no file', () => {
  const root = makeRepository({
    tracks: { engineering: { 'A.md': adr(1) }, platform: { 'P.md': adr(1) } },
    local: {
      'docs/adr/platform/A.md': adr(1),
      'docs/adr/local/A.md': adr(1),
      'docs/adr/archive/Q.md': adr(1),
    },
  });
  const engineering = buildPlan(root).find((s) => s.namespace === 'engineering');
  assert.equal(engineering?.rename, undefined);
  assert.equal(engineering?.adrs[0].category, 'new');
});

test('no rename when the track already has its folder', () => {
  const root = makeRepository({
    tracks: { engineering: { 'A.md': adr(1) } },
    local: { 'docs/adr/engineering/A.md': adr(1), 'docs/adr/old/A.md': adr(1) },
  });
  assert.equal(buildPlan(root)[0].rename, undefined);
});

test('two candidate folders: plan fails and names them', async () => {
  const root = makeRepository({
    tracks: { engineering: { 'A.md': adr(1) } },
    local: { 'docs/adr/old/A.md': adr(1), 'docs/adr/older/A.md': adr(1) },
  });
  const r = await plan(root);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /"engineering".*docs\/adr\/old\/ or docs\/adr\/older\//);
});

test('one folder for two tracks: plan fails and names both', async () => {
  const root = makeRepository({
    tracks: { one: { 'A.md': adr(1) }, two: { 'A.md': adr(1) } },
    local: { 'docs/adr/old/A.md': adr(1) },
  });
  const r = await plan(root);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /docs\/adr\/old\/.*"one" and "two"/);
});

// supersedes: entries that designate no ADR

const decision = (id: string, supersedes: string) =>
  ['---', `adr: ${id}`, 'status: accepted', `supersedes: [${supersedes}]`, '---', '', 'Body.', ''].join('\n');

test('a supersedes entry that designates no ADR is reported, and needs a human', async () => {
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/local/ADR-0001-old.md': decision('ADR-0001', ''),
    'docs/adr/local/ADR-0002-new.md': decision('ADR-0002', 'ADR-0001-old, ADR-0001'),
  });
  const r = await plan(root);
  assert.equal(
    r.stdout,
    'no track found\nsupersedes: 1 reference to no ADR\n  unresolved    local/ADR-0002-new supersedes ADR-0001-old\n',
  );
  assert.equal(r.code, 2);
  const json = await plan(root, '--json');
  assert.deepEqual(JSON.parse(json.stdout).unresolved, [{ ref: 'local/ADR-0002-new', name: 'ADR-0001-old' }]);
  assert.equal(json.code, 2);
});

test('supersedes entries that all designate an ADR add nothing', async () => {
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/local/ADR-0001-old.md': decision('ADR-0001', ''),
    'docs/adr/local/ADR-0002-new.md': decision('ADR-0002', 'ADR-0001, local/ADR-0001'),
  });
  const r = await plan(root);
  assert.equal(r.stdout, 'no track found\nlocal: 2 ADRs of this repository, nothing to change\n');
  assert.equal(r.code, 0);
});

test('no track, one ADR recorded and applied: plan says so instead of a bare line', async () => {
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/local/ADR-0001-a.md': '---\ntitle: A\nstatus: accepted\nsupersedes: []\ntraits:\n  a:\n    b: c\n---\n\nBody.\n',
  });
  await main(['apply'], { cwd: () => root, stdout: { write: () => {} }, stderr: { write: () => {} } });
  const r = await plan(root);
  assert.equal(r.stdout, 'no track found\nlocal: 1 ADR of this repository, nothing to change\nAGENTS.md: instructions block up to date\n');
  assert.equal(r.code, 0);
  assert.equal(formatSettled(0, false), '');
});

// --all: the repository's own ADRs, which no track ships

test('plan --all lists the repository\'s own ADRs after the tracks, and --json always holds them', async () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0001.md': adr(1) } },
    local: {
      'docs/adr/platform/ADR-0001.md': adr(1, 'accepted'),
      'docs/adr/local/ADR-0002-cache.md': adr(undefined, 'accepted'),
      'docs/adr/local/ADR-0001.md': adr(undefined, 'rejected', 'Queue'),
    },
  });
  const all = await plan(root, '--all');
  assert.equal(
    all.stdout,
    'platform: 1 unchanged\n  unchanged     accepted    ADR-0001\n' +
      'local: 2 ADRs of this repository\n  own           rejected    ADR-0001  Queue\n  own           accepted    ADR-0002-cache\n',
  );
  assert.equal(all.code, 0);
  // Without --all, nothing changes.
  assert.equal((await plan(root)).stdout, 'platform: 1 unchanged\n');
  const json = JSON.parse((await plan(root, '--json')).stdout);
  assert.deepEqual(json.own.map((a: { ref: string; status: string }) => [a.ref, a.status]), [
    ['local/ADR-0001', 'rejected'],
    ['local/ADR-0002-cache', 'accepted'],
  ]);
});

test('plan --all reads one own ADR in the singular, and one with no status as -', async () => {
  const root = makeTree({ 'package.json': '{}', 'docs/adr/local/ADR-0001-x.md': ['---', 'adr: ADR-0001', '---', ''].join('\n') });
  assert.match((await plan(root, '--all')).stdout, /^local: 1 ADR of this repository\n {2}own {11}- {11}ADR-0001-x$/m);
});

// status: values that ontrack does not read

test('an ADR whose status is misspelled or missing is reported, instead of vanishing from every command', async () => {
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/local/ADR-0001-typo.md': adr(undefined, 'acepted'),
    'docs/adr/local/ADR-0002-none.md': ['---', 'adr: ADR-0002', '---', '', 'Body.', ''].join('\n'),
    'docs/adr/local/ADR-0003-fine.md': adr(undefined, 'rejected'),
  });
  const r = await plan(root);
  assert.equal(
    r.stdout,
    'no track found\nstatus: 2 ADRs ignored, not proposed, accepted or rejected\n' +
      '  unknown       local/ADR-0001-typo (status: acepted)\n  unknown       local/ADR-0002-none (no status)\n',
  );
  assert.equal(r.code, 2);
  const json = await plan(root, '--json');
  assert.deepEqual(JSON.parse(json.stdout).unknownStatus, [
    { ref: 'local/ADR-0001-typo', status: 'acepted' },
    { ref: 'local/ADR-0002-none', status: null },
  ]);
  assert.equal(json.code, 2);
});

test('one ADR with an unknown status reads in the singular', async () => {
  const r = await plan(makeTree({ 'package.json': '{}', 'docs/adr/local/ADR-0001-typo.md': adr(undefined, 'Accepted') }));
  assert.match(r.stdout, /^status: 1 ADR ignored, not proposed, accepted or rejected$/m);
});

test('ADRs that cannot be read leave the report to AGENTS.md', async () => {
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/ADR-0002-new.md': decision('ADR-0002', 'ADR-0009'),
    'docs/adr/local/ADR-0002-new.md': decision('ADR-0002', 'ADR-0009'),
  });
  assert.doesNotMatch((await plan(root)).stdout, /unresolved/);
});

// Instructions category

test('instructions added, changed or removed upstream: instructions', () => {
  for (const [local, upstream] of [
    [ruled(), shipped(1, 'instructions:', '  - A.')],
    [ruled('instructions:', '  - A.'), shipped(1, 'instructions:', '  - B.')],
    [ruled('instructions:', '  - A.'), shipped(1)],
  ]) {
    assert.equal(buildPlan(one(local, upstream))[0].adrs[0].category, 'instructions');
  }
});

test('same instructions lines: unchanged; check wins; revised wins', () => {
  assert.equal(buildPlan(one(ruled('instructions:', '  - A.'), shipped(1, 'instructions:', '  - A.  ')))[0].adrs[0].category, 'unchanged');
  const [both] = buildPlan(one(ruled('check: exit 0', 'instructions:', '  - A.'), shipped(1, 'check: exit 1', 'instructions:', '  - B.')))[0].adrs;
  assert.equal(both.category, 'check');
  assert.deepEqual(both.instructions, { from: list('A.'), to: list('B.') });
  const [revised] = buildPlan(one(ruled(), moved(2, 'instructions:', '  - A.')))[0].adrs;
  assert.equal(revised.category, 'revised');
  assert.deepEqual(revised.instructions, { from: null, to: list('A.') });
});

// "Instructions lines after an ADR line", for a revised ADR

test('revised with new instructions: the - and + lines, no check line; exit 2', async () => {
  const root = makeRepository({
    tracks: { trivoallan: { 'ADR-0006-commits.md': moved(2, 'check: exit 1', 'instructions:', '  - A.', '  - B.') } },
    local: { 'docs/adr/trivoallan/ADR-0006-commits.md': ruled('check: exit 0', 'instructions:', '  - A.') },
  });
  const r = await plan(root);
  assert.ok(
    r.stdout.startsWith('trivoallan: 1 revised, 0 unchanged\n  revised       ADR-0006-commits (revision 1 → 2)\n    - A.\n    + A.\n    + B.\nAGENTS.md: '),
    r.stdout,
  );
  assert.equal(r.code, 2);
});

test('revised with the same instructions, or none: no - or + line', () => {
  for (const [local, upstream] of [
    [ruled('instructions:', '  - A.'), moved(2, 'instructions:', '  - A.')],
    [ruled(), moved(2)],
  ]) {
    const [revised] = buildPlan(one(local, upstream))[0].adrs;
    assert.equal(revised.instructions, undefined);
    assert.equal(formatPlan(buildPlan(one(local, upstream))), 'trivoallan: 1 revised, 0 unchanged\n  revised       ADR-0006-commits (revision 1 → 2)\n');
  }
});

test('--all keeps the instructions lines of a revised ADR in place', () => {
  const out = formatPlan(buildPlan(one(ruled(), moved(2, 'instructions:', '  - A.'))), { all: true });
  assert.equal(out, 'trivoallan: 1 revised, 0 unchanged\n  revised       accepted    ADR-0006-commits (revision 1 → 2)\n    + A.\n');
});

test('plan --json: the instructions a revised ADR brings', async () => {
  const r = await plan(one(ruled('check: exit 0'), moved(2, 'check: exit 1', 'instructions:', '  - B.')), '--json');
  const [entry] = JSON.parse(r.stdout).tracks[0].adrs;
  assert.equal(entry.category, 'revised');
  assert.deepEqual(entry.revision, { from: 1, to: 2 });
  assert.equal(entry.check, null);
  assert.deepEqual(entry.instructions, { from: [], to: ['B.'] });
});

test('the sync lines fixture of a revised ADR is what formatPlan prints', () => {
  const example = readFileSync(new URL('fixtures/plan/sync-lines.txt', import.meta.url), 'utf8');
  const instruction = example.match(/\+ (.*)\n/)?.[1] ?? '';
  const unchanged = Array.from({ length: Number(example.match(/(\d+) unchanged/)?.[1]) }, (_, i) => `ADR-1${String(i).padStart(3, '0')}.md`);
  const root = makeRepository({
    tracks: { engineering: { 'ADR-0006-commits.md': moved(2, 'instructions:', `  - ${instruction}`), ...Object.fromEntries(unchanged.map((f) => [f, adr(1)])) } },
    local: { 'docs/adr/engineering/ADR-0006-commits.md': ruled(), ...Object.fromEntries(unchanged.map((f) => [`docs/adr/engineering/${f}`, adr(1)])) },
  });
  assert.equal(formatPlan(buildPlan(root)), example);
});

test('instructions output: counts after check, - and + sentences; exit 2', async () => {
  const root = makeRepository({
    tracks: { trivoallan: { 'ADR-0001-a.md': adr(1), 'ADR-0006-commits.md': shipped(1, 'instructions:', '  - Write in French from the first draft.', '  - "Restate the idea."') } },
    local: { 'docs/adr/trivoallan/ADR-0001-a.md': adr(1), 'docs/adr/trivoallan/ADR-0006-commits.md': ruled('instructions:', '  - Write in French.') },
  });
  const r = await plan(root);
  // The AGENTS.md line follows; it is not what this test is about.
  assert.ok(
    r.stdout.startsWith('trivoallan: 1 instructions, 1 unchanged\n  instructions  ADR-0006-commits\n    - Write in French.\n    + Write in French from the first draft.\n    + Restate the idea.\nAGENTS.md: '),
    r.stdout,
  );
  assert.equal(r.code, 2);
});

test('check and instructions output: the check lines, then the instructions', () => {
  const out = formatPlan(buildPlan(one(ruled('check: exit 0', 'instructions:', '  - A.'), shipped(1, 'check: exit 1', 'instructions:', '  - B.'))), { all: true });
  assert.equal(out, 'trivoallan: 1 check, 0 unchanged\n  check         accepted    ADR-0006-commits\n    - check: exit 0\n    + check: exit 1\n    - A.\n    + B.\n');
});

test('--all keeps the instructions lines in place', () => {
  const out = formatPlan(buildPlan(one(ruled(), shipped(1, 'instructions:', '  - A.'))), { all: true });
  assert.equal(out, 'trivoallan: 1 instructions, 0 unchanged\n  instructions  accepted    ADR-0006-commits\n    + A.\n');
});

test('plan --json: the instructions that go and come', async () => {
  const r = await plan(one(ruled('instructions:', '  - A.'), shipped(1, 'instructions:', '  - B.', '  - C.')), '--json');
  const [entry] = JSON.parse(r.stdout).tracks[0].adrs;
  assert.equal(entry.category, 'instructions');
  assert.equal(entry.check, null);
  assert.deepEqual(entry.instructions, { from: ['A.'], to: ['B.', 'C.'] });
});

// "Visibility line" and "Visibility and the exit code"

/** One unchanged ADR of track `platform`, declared `track`; the repository declares `repository` (undefined: nothing). */
function visible(track: string | undefined, repository: string | undefined) {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(1, 'accepted') } },
    local: { 'docs/adr/platform/A.md': adr(1, 'accepted') },
  });
  const set = (file: string, patch: (json: Record<string, unknown>) => void) => {
    const json = JSON.parse(readFileSync(`${root}/${file}`, 'utf8'));
    patch(json);
    writeFileSync(`${root}/${file}`, JSON.stringify(json));
  };
  if (track !== undefined) set('node_modules/platform/package.json', (j) => { (j.ontrack as Record<string, unknown>).visibility = track; });
  if (repository !== undefined) set('package.json', (j) => { j.ontrack = { visibility: repository }; });
  return withAgents(root);
}

test('visibility: a private track in a public repository is a finding, last in its lines', async () => {
  const r = await plan(visible('private', 'public'));
  assert.equal(r.stdout, 'platform: 1 unchanged\n  visibility: private track, public repository\n');
  assert.equal(r.code, 2);
});

test('visibility: a private track in an undeclared repository asks to declare, exit unchanged', async () => {
  const r = await plan(visible('private', undefined));
  assert.equal(r.stdout, "platform: 1 unchanged\n  visibility: private track; declare this repository's visibility in its package.json\n");
  assert.equal(r.code, 0);
  assert.match((await plan(visible('private', undefined), '--all')).stdout, /\n {2}visibility: private track; declare/);
});

test('visibility: nothing to say for a private repository, or a public or undeclared track', async () => {
  for (const [track, repository] of [['private', 'private'], ['public', 'public'], [undefined, 'public'], ['internal', 'public']]) {
    const r = await plan(visible(track, repository));
    assert.equal(r.stdout, 'platform: 1 unchanged\n', `${track} in ${repository}`);
    assert.equal(r.code, 0);
  }
});

test('visibility: the line comes after the migration lines of its track', () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1) } }, local: { 'docs/adr/A.md': adr(1, 'accepted') } });
  const [track] = buildPlan(root);
  const out = formatPlan([{ ...track, visibility: 'private' }], { visibility: { repository: 'public' } });
  assert.ok(out.endsWith('  move          A.md\n  visibility: private track, public repository\n'), out);
  // Without the repository's visibility, as apply calls it, no line.
  assert.doesNotMatch(formatPlan([{ ...track, visibility: 'private' }]), /visibility/);
});

// "Trait keys shared by two tracks"

/** A track ADR whose traits declare these dotted keys, each a leaf. */
const declaring = (status: string, ...keys: string[]) => {
  const lines = ['---', `status: ${status}`, 'revision: 1', 'traits:'];
  for (const key of keys) key.split('.').forEach((part, depth) => {
    const line = `${'  '.repeat(depth + 1)}${part}:`;
    if (!lines.includes(line)) lines.push(line);
  });
  return [...lines, '---', '', 'Body.', ''].join('\n');
};
const twoTracks = (engineering: Record<string, string>, platform: Record<string, string>, local: Record<string, string> = {}) =>
  makeRepository({ tracks: { engineering, platform }, local });

test('shared: a key two tracks declare is a warning after the tracks; exit code unchanged', async () => {
  const root = twoTracks(
    { 'ADR-0011-forge.md': declaring('proposed', 'forge.vendor', 'forge.gate') },
    { 'ADR-0004-forge.md': declaring('proposed', 'forge.vendor'), 'ADR-0005-ci.md': declaring('proposed', 'ci.tool') },
    {
      'docs/adr/engineering/ADR-0011-forge.md': declaring('proposed', 'forge.vendor', 'forge.gate'),
      'docs/adr/platform/ADR-0004-forge.md': declaring('proposed', 'forge.vendor'),
      'docs/adr/platform/ADR-0005-ci.md': declaring('proposed', 'ci.tool'),
    },
  );
  withAgents(root);
  const r = await plan(root);
  assert.ok(
    r.stdout.endsWith('traits: 1 key declared by more than one track, rule on them together\n  shared        forge.vendor in engineering/ADR-0011-forge, platform/ADR-0004-forge\n'),
    r.stdout,
  );
  assert.equal(r.code, 0);
  const json = JSON.parse((await plan(root, '--json')).stdout);
  assert.deepEqual(json.shared, [{ key: 'forge.vendor', refs: ['engineering/ADR-0011-forge', 'platform/ADR-0004-forge'] }]);
});

test('shared: a new ADR counts, a leaf against a parent key clashes, keys of one track do not', () => {
  const plan = buildPlan(twoTracks(
    { 'A.md': declaring('proposed', 'forge'), 'B.md': declaring('proposed', 'ci.tool'), 'C.md': declaring('proposed', 'ci.tool') },
    { 'D.md': declaring('proposed', 'forge.vendor') },
  ));
  assert.deepEqual(sharedTraitKeys(plan), [{ key: 'forge', refs: ['engineering/A', 'platform/D'] }]);
  assert.deepEqual(formatShared([]), []);
});

test('shared: left out once one copy is rejected, or once every copy is accepted', () => {
  const tracks = [{ 'A.md': declaring('proposed', 'forge.vendor') }, { 'B.md': declaring('proposed', 'forge.vendor') }] as const;
  const copies = (a: string, b: string) => ({ 'docs/adr/engineering/A.md': declaring(a, 'forge.vendor'), 'docs/adr/platform/B.md': declaring(b, 'forge.vendor') });
  assert.deepEqual(sharedTraitKeys(buildPlan(twoTracks(...tracks, copies('rejected', 'proposed')))), []);
  assert.deepEqual(sharedTraitKeys(buildPlan(twoTracks(...tracks, copies('accepted', 'accepted')))), []);
  assert.equal(sharedTraitKeys(buildPlan(twoTracks(...tracks, copies('accepted', 'proposed')))).length, 1);
});

test('shared: a copy without traits, an unreadable one or inline traits share nothing', () => {
  const plan = buildPlan(twoTracks(
    { 'A.md': declaring('proposed', 'forge.vendor'), 'B.md': adr(1) },
    { 'C.md': '---\nstatus: proposed\ntraits: { forge: 1 }\n---\n', 'D.md': 'no frontmatter\n' },
  ));
  assert.deepEqual(sharedTraitKeys(plan), []);
});

// "Carried-over revision"

test('carried: an accepted ruling whose revision changes no trait key', () => {
  const [carried] = buildPlan(one(ruled(), shipped(2)))[0].adrs;
  assert.deepEqual(carried, { name: 'ADR-0006-commits.md', category: 'carried', title: null, status: 'accepted', from: 1, to: 2, changes: [{ revision: 2, note: null }] });
  assert.equal(buildPlan(one(ruled(), moved(2)))[0].adrs[0].category, 'revised');
  // Only an accepted ruling is carried over: a rejected one has no traits to compare.
  assert.equal(buildPlan(one(ruled().replace('accepted', 'rejected'), shipped(2)))[0].adrs[0].category, 'revised');
});

test('carried: the check and instructions lines the track brings', () => {
  const [carried] = buildPlan(one(ruled('check: exit 0', 'instructions:', '  - A.'), shipped(2, 'check: exit 1', 'instructions:', '  - B.')))[0].adrs;
  assert.equal(carried.category, 'carried');
  assert.deepEqual(carried.check, { from: 'check: exit 0', to: 'check: exit 1' });
  assert.deepEqual(carried.instructions, { from: list('A.'), to: list('B.') });
});

test('carried output: the line, its - and + lines; exit 0 alone, 2 with a check or instructions to sync', async () => {
  const alone = withAgents(one(ruled(), shipped(2)));
  assert.deepEqual(await plan(alone), { code: 0, stdout: 'trivoallan: 1 carried, 0 unchanged\n  carried       ADR-0006-commits (revision 1 → 2)\n    revision 2: the track does not describe it\n', stderr: '' });
  const synced = withAgents(one(ruled(), shipped(2, 'check: exit 1')));
  const r = await plan(synced);
  assert.ok(r.stdout.startsWith('trivoallan: 1 carried, 0 unchanged\n  carried       ADR-0006-commits (revision 1 → 2)\n    + check: exit 1\n    revision 2: the track does not describe it\n'), r.stdout);
  assert.equal(r.code, 2);
  assert.equal(hasPendingChanges(buildPlan(one(ruled(), shipped(2, 'instructions:', '  - A.')))), true);
});

test('plan --json: a carried ADR with its revisions', async () => {
  const r = await plan(withAgents(one(ruled(), shipped(2))), '--json');
  const document = JSON.parse(r.stdout);
  assert.deepEqual(document.tracks[0].adrs[0], { name: 'ADR-0006-commits', title: null, domain: null, requires: [], unknownRequires: [], requiredBy: null, category: 'carried', status: 'accepted', revision: { from: 1, to: 2 }, check: null, instructions: null, invalidYaml: [], ruleAgain: [], invalidRuleAgain: [], changes: [{ revision: 2, note: null }] });
  assert.equal(document.pending, false);
});

test('carried: what the track says of each revision after the repository\'s, in the lines and in --json', async () => {
  const root = withAgents(one(ruled(), `${shipped(4)}- Revision 1: the first version.\n- Revision 2: \`lefthook\` is recommended\n  instead of \`husky\`.\n- Revision 4: a clearer text.\n- Revision 5: not shipped yet.\n`));
  assert.deepEqual(await plan(root), { code: 0, stdout: readFileSync(new URL('fixtures/plan/carried.txt', import.meta.url), 'utf8'), stderr: '' });
  const [entry] = JSON.parse((await plan(root, '--json')).stdout).tracks[0].adrs;
  assert.deepEqual(entry.changes, [
    { revision: 2, note: '`lefthook` is recommended instead of `husky`.' },
    { revision: 3, note: null },
    { revision: 4, note: 'a clearer text.' },
  ]);
});

test('carried: a revised ADR, ruled again with review, has no such lines', async () => {
  const root = one(ruled(), `${moved(2)}- Revision 2: a new key.\n`);
  assert.doesNotMatch((await plan(root)).stdout, /a new key/);
  assert.deepEqual(JSON.parse((await plan(root, '--json')).stdout).tracks[0].adrs[0].changes, []);
});

// "Revisions that ask for a new ruling" (trivoallan/ontrack#445)

test('rule again: a listed revision makes the ruling revised, says so, and exits 2 until it is taken again', async () => {
  const root = withAgents(one(ruled(), shipped(4, 'rule_again: [2, 3]')));
  const r = await plan(root);
  assert.equal(r.stdout, 'trivoallan: 1 revised, 0 unchanged\n  revised       ADR-0006-commits (revision 1 → 4)\n    revision 2: the track asks for a new ruling\n    revision 3: the track asks for a new ruling\n');
  assert.equal(r.code, 2);
  const document = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout));
  const [entry] = document.tracks[0].adrs;
  assert.deepEqual([entry.category, entry.ruleAgain, entry.invalidRuleAgain, document.pending], ['revised', [2, 3], [], true]);
  const ruledSince = withAgents(one(ruled().replace('revision: 1', 'revision: 3'), shipped(4, 'rule_again: [2, 3]')));
  assert.equal((await plan(ruledSince)).code, 0);
});

test('rule again: an invalid entry is named whatever the category, and alone does not change the exit code', async () => {
  const line = '  rule_again: ADR-0006-commits lists "two", which is none of its revisions after the first: tell its author\n';
  const behind = await plan(withAgents(one(ruled(), shipped(2, 'rule_again: two'))));
  assert.deepEqual([behind.code, behind.stdout], [2, `trivoallan: 1 revised, 0 unchanged\n  revised       ADR-0006-commits (revision 1 → 2)\n${line}`]);
  const current = withAgents(one(ruled(), shipped(1, 'rule_again: two')));
  const r = await plan(current);
  assert.deepEqual([r.code, r.stdout], [0, `trivoallan: 1 unchanged\n${line}`]);
  assert.deepEqual(JSON.parse((await plan(current, '--json')).stdout).tracks[0].adrs[0].invalidRuleAgain, ['two']);
  const fresh = makeRepository({ tracks: { trivoallan: { 'ADR-0006-commits.md': shipped(1, 'rule_again: two') } } });
  assert.ok((await plan(fresh)).stdout.includes(line));
});

// "Frontmatter that is not valid YAML" (trivoallan/ontrack#381)

const UNQUOTED = "check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'";

test('invalid YAML: a revised ADR says which copy cannot be read, and why; a carried or valid one says nothing', async () => {
  const [adr] = buildPlan(one(ruled(UNQUOTED), shipped(2, UNQUOTED)))[0].adrs;
  assert.equal(adr.category, 'revised');
  const error = 'Nested mappings are not allowed in compact mappings (line 4, column 8)';
  assert.deepEqual(adr.invalidYaml, [
    { path: 'docs/adr/trivoallan/ADR-0006-commits.md', error },
    { path: 'node_modules/trivoallan/adr/ADR-0006-commits.md', error },
  ]);
  // Quoted, the same check carries the ruling over.
  const quoted = `check: "${UNQUOTED.slice(7)}"`;
  assert.equal(buildPlan(one(ruled(quoted), shipped(2, quoted)))[0].adrs[0].category, 'carried');
  // A revision that moves a key, with valid YAML, gives no reason to add.
  assert.equal(buildPlan(one(ruled(), moved(2)))[0].adrs[0].invalidYaml, undefined);
  const root = withAgents(one(ruled(UNQUOTED), shipped(2)));
  const r = await plan(root);
  assert.ok(
    r.stdout.startsWith(`trivoallan: 1 revised, 0 unchanged\n  revised       ADR-0006-commits (revision 1 → 2)\n    ! docs/adr/trivoallan/ADR-0006-commits.md: not valid YAML, trait keys not compared: ${error}\n`),
    r.stdout,
  );
  assert.equal(r.code, 2);
  const document = JSON.parse((await plan(root, '--json')).stdout);
  assert.deepEqual(document.tracks[0].adrs[0].invalidYaml, [{ path: 'docs/adr/trivoallan/ADR-0006-commits.md', error }]);
});

// On-demand import

const onDemand = (...aliases: string[]) => ({ import: Object.fromEntries(aliases.map((a) => [a, {}])) });

test('on-demand: an ADR the repository holds no copy of is available; one it holds, or the track ships accepted, is as before', () => {
  const root = makeRepository({
    ontrack: onDemand('platform'),
    tracks: { platform: { 'A.md': adr(1), 'B.md': adr(2), 'C.md': adr(1), 'D.md': adr(1, 'accepted'), 'E.md': adr(1) }, other: { 'F.md': adr(1) } },
    local: { 'docs/adr/platform/B.md': adr(1, 'accepted'), 'docs/adr/platform/C.md': adr(1, 'rejected'), 'docs/adr/E.md': adr(1) },
  });
  const [other, platform] = buildPlan(root);
  assert.deepEqual(categories([platform]), { 'A.md': 'available', 'B.md': 'revised', 'C.md': 'unchanged', 'D.md': 'new', 'E.md': 'unchanged' });
  assert.deepEqual(categories([other]), { 'F.md': 'new' });
});

/** The line under the counts of the first track that has available ADRs. */
const availableLine = (track: string) =>
  `  available: not imported, nothing to do or to record; \`apply\` leaves them out, \`npx -p @trivoallan/ontrack ontrack add ${track} <adr>\` imports one\n`;

test('on-demand: plan says once what available asks for, and names the track when only one has some', async () => {
  const at = (ontrack: object) =>
    plan(withAgents(makeRepository({
      ontrack,
      tracks: { one: { 'A.md': adr(1) }, platform: { 'B.md': adr(1) }, zulu: { 'C.md': adr(1) } },
      local: { 'docs/adr/one/A.md': adr(1, 'accepted'), 'docs/adr/zulu/C.md': adr(1, 'accepted') },
    })));
  const single = await at(onDemand('platform'));
  assert.equal(single.stdout, `one: 1 unchanged\nplatform: 1 available, 0 unchanged\n${availableLine('platform')}zulu: 1 unchanged\n`);
  const several = await plan(withAgents(makeRepository({
    ontrack: onDemand('one', 'platform'),
    tracks: { one: { 'A.md': adr(1) }, platform: { 'B.md': adr(1) } },
  })));
  assert.equal(several.stdout, `one: 1 available, 0 unchanged\n${availableLine('<track>')}platform: 1 available, 0 unchanged\n`);
  assert.equal(several.code, 0);
  assert.doesNotMatch((await at({})).stdout, /available/);
});

test('on-demand: the summary line counts the available ADRs, --all lists them, exit 0', async () => {
  const root = withAgents(makeRepository({
    ontrack: onDemand('platform'),
    tracks: { platform: { 'ADR-0001-a.md': adr(1), 'ADR-0002-b.md': adr(1), 'ADR-0003-c.md': adr(1) } },
    local: { 'docs/adr/platform/ADR-0002-b.md': adr(1, 'accepted') },
  }));
  assert.deepEqual(await plan(root), { code: 0, stdout: `platform: 2 available, 1 unchanged\n${availableLine('platform')}`, stderr: '' });
  const all = await plan(root, '--all');
  assert.equal(all.code, 0);
  assert.equal(all.stdout, [
    'platform: 2 available, 1 unchanged',
    availableLine('platform').trimEnd(),
    '  available     -           ADR-0001-a',
    '  unchanged     accepted    ADR-0002-b',
    '  available     -           ADR-0003-c',
    '',
  ].join('\n'));
});

test('on-demand: a pending ADR still gives 2', async () => {
  const root = withAgents(makeRepository({ ontrack: onDemand('platform'), tracks: { platform: { 'A.md': adr(1, 'accepted'), 'B.md': adr(1) } } }));
  const r = await plan(root);
  assert.equal(r.code, 2);
  assert.equal(r.stdout, `platform: 1 new, 1 available, 0 unchanged\n${availableLine('platform')}  new           A (always imported: the track ships it accepted)\n`);
});

test('on-demand: plan --json carries the category', async () => {
  const root = withAgents(makeRepository({ ontrack: onDemand('platform'), tracks: { platform: { 'A.md': adr(1) } } }));
  const r = await plan(root, '--json');
  assert.equal(r.code, 0);
  const document = planDocument.parse(JSON.parse(r.stdout));
  assert.deepEqual(document.tracks[0].adrs.map((a) => [a.name, a.category, a.status]), [['A', 'available', null]]);
  assert.equal(document.pending, false);
});

test('on-demand: an available ADR shares no trait key', () => {
  const traits = (status: string) => `---\nstatus: ${status}\nrevision: 1\ntraits:\n  commits:\n    tool:\n---\n`;
  const tracks = { one: { 'A.md': traits('proposed') }, two: { 'B.md': traits('proposed') } };
  assert.equal(sharedTraitKeys(buildPlan(makeRepository({ tracks }))).length, 1);
  assert.deepEqual(sharedTraitKeys(buildPlan(makeRepository({ tracks, ontrack: onDemand('two') }))), []);
});

test('on-demand: an invalid entry fails plan and says how to write it', async () => {
  const r = await plan(makeRepository({ ontrack: { import: ['platform'] }, tracks: { platform: { 'A.md': adr(1) } } }));
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E114\]: /);
});

const inDomain = (domain: string, status = 'proposed') => `---\nstatus: ${status}\nrevision: 1\ndomain: ${domain}\n---\n`;
const subscribed = (...domains: string[]) => ({ import: { platform: { domains } } });

test('domains: an absent ADR of a subscribed domain is new, the others stay available', () => {
  const shipped = { 'A.md': inDomain('quality'), 'B.md': inDomain('"Ways of working" # quoted'), 'C.md': inDomain('security'), 'D.md': adr(1) };
  const at = (files: Files) => buildPlan(makeRepository({ ontrack: subscribed('quality', 'Ways of working'), tracks: { platform: files } }));
  assert.deepEqual(categories(at(shipped)), { 'A.md': 'new', 'B.md': 'new', 'C.md': 'available', 'D.md': 'available' });
  assert.equal(categories(at({ ...shipped, 'E.md': inDomain('quality') }))['E.md'], 'new', 'an ADR a later release ships');
});

test('domains: --all and --json give the domain of an available ADR', async () => {
  const root = withAgents(makeRepository({
    ontrack: subscribed(),
    tracks: { platform: { 'ADR-0001-a.md': inDomain('quality'), 'ADR-0002-b.md': adr(1), 'ADR-0003-c.md': inDomain('quality') } },
    local: { 'docs/adr/platform/ADR-0003-c.md': inDomain('quality', 'accepted') },
  }));
  assert.deepEqual(await plan(root, '--all'), {
    code: 0,
    stdout: [
      'platform: 2 available, 1 unchanged',
      availableLine('platform').trimEnd(),
      '  available     -           ADR-0001-a (domain: quality)',
      '  available     -           ADR-0002-b',
      '  unchanged     accepted    ADR-0003-c',
      '',
    ].join('\n'),
    stderr: '',
  });
  const [track] = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout)).tracks;
  assert.deepEqual(track.adrs.map((a) => a.domain), ['quality', null, 'quality']);
  assert.deepEqual([track.domains, track.unknownDomains], [['quality'], []]);
});

test('domains: a subscribed domain no ADR declares is reported with those that exist, exit 2', async () => {
  const at = (files: Files) =>
    withAgents(makeRepository({ ontrack: subscribed('qualty', 'security'), tracks: { platform: files }, local: { 'docs/adr/platform/A.md': files['A.md'] } }));
  const root = at({ 'A.md': inDomain('security'), 'B.md': inDomain('quality'), 'C.md': inDomain('quality') });
  const line = '  domain: no ADR of the track declares "qualty"; use one of quality, security, or remove it';
  const r = await plan(root);
  assert.deepEqual([r.code, r.stdout.split('\n')[2]], [2, line]);
  const document = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout));
  assert.deepEqual([document.tracks[0].domains, document.tracks[0].unknownDomains, document.pending], [['quality', 'security'], ['qualty'], true]);

  const none = await plan(at({ 'A.md': adr(1) }));
  assert.match(none.stdout, /\n  domain: no ADR of the track declares "qualty"; it declares no domain, remove it\n  domain: no ADR of the track declares "security"; /);
});

/** An ADR that requires `names`, in domain `domain` when given. */
const requiring = (names: string[], { status = 'proposed', domain }: { status?: string; domain?: string } = {}) =>
  `---\nstatus: ${status}\nrevision: 1\n${domain ? `domain: ${domain}\n` : ''}requires: [${names.join(', ')}]\n---\n`;

test('requires: a subscribed domain brings what its ADRs require, transitively and across domains', () => {
  const shipped = { 'A.md': requiring(['B'], { domain: 'quality' }), 'B.md': requiring(['ADR-9'], { domain: 'security' }), 'C.md': `---\nadr: ADR-9\nstatus: proposed\nrevision: 1\n---\n`, 'D.md': adr(1) };
  const plan = buildPlan(makeRepository({ ontrack: subscribed('quality'), tracks: { platform: shipped } }));
  assert.deepEqual(categories(plan), { 'A.md': 'new', 'B.md': 'new', 'C.md': 'new', 'D.md': 'available' });
});

test('requires: ADRs that require each other do not loop', () => {
  const at = (ontrack: object) =>
    categories(buildPlan(makeRepository({ ontrack, tracks: { platform: { 'A.md': requiring(['B', 'A'], { domain: 'quality' }), 'B.md': requiring(['A']) } } })));
  assert.deepEqual(at(subscribed('quality')), { 'A.md': 'new', 'B.md': 'new' });
  assert.deepEqual(at(subscribed()), { 'A.md': 'available', 'B.md': 'available' });
});

test('requires: an ADR the repository holds brings what the track says it requires, a rejected one nothing', () => {
  const at = (status: string) =>
    categories(buildPlan(makeRepository({
      ontrack: subscribed(),
      tracks: { platform: { 'A.md': requiring(['B']), 'B.md': adr(1) } },
      local: { 'docs/adr/platform/A.md': adr(1, status) },
    })));
  assert.equal(at('accepted')['B.md'], 'new');
  assert.equal(at('proposed')['B.md'], 'new');
  assert.equal(at('rejected')['B.md'], 'available');
});

test('requires: the line of an ADR that only a requirement selects names the ADR that requires it', async () => {
  const root = makeRepository({
    ontrack: subscribed('quality'),
    tracks: { platform: { 'ADR-0001-a.md': requiring(['ADR-0002-b', 'ADR-0003-c'], { domain: 'quality' }), 'ADR-0002-b.md': adr(1), 'ADR-0003-c.md': inDomain('quality') } },
  });
  const r = await plan(root);
  assert.match(r.stdout, /^platform: 3 new, 0 unchanged\n  new           ADR-0001-a\n  new           ADR-0002-b \(required by ADR-0001-a\)\n  new           ADR-0003-c\n/);
  const [track] = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout)).tracks;
  assert.deepEqual(track.adrs.map((a) => [a.requires, a.requiredBy]), [[['ADR-0002-b', 'ADR-0003-c'], null], [[], 'ADR-0001-a'], [[], null]]);
});

test('requires: an entry that designates no single ADR of the track is its fault, and changes no exit code', async () => {
  const twin = '---\nadr: TWIN\nstatus: proposed\nrevision: 1\n---\n';
  const root = withAgents(makeRepository({
    ontrack: subscribed(),
    tracks: { platform: { 'A.md': requiring(['ADR-99', 'ADR-99', 'TWIN', 'platform/B', 'B']), 'B.md': twin, 'C.md': twin } },
  }));
  const r = await plan(root);
  const line = (name: string) => `  requires: A requires "${name}", which designates no single ADR of the track: tell its author\n`;
  assert.deepEqual([r.code, r.stdout], [0, `platform: 3 available, 0 unchanged\n${availableLine('platform')}${['ADR-99', 'TWIN', 'platform/B'].map(line).join('')}`]);
  const [a] = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout)).tracks[0].adrs;
  assert.deepEqual([a.requires, a.unknownRequires], [['B'], ['ADR-99', 'TWIN', 'platform/B']]);
});

test('requires: a rejected ADR that a decision requires is reported, not imported again', async () => {
  const repository = (ruled: string, local: Files = {}) =>
    makeRepository({
      tracks: { platform: { 'A.md': requiring(['B']), 'B.md': adr(1) } },
      local: { 'docs/adr/platform/A.md': adr(1, ruled), 'docs/adr/platform/B.md': adr(1, 'rejected'), ...local },
    });
  const at = (...args: Parameters<typeof repository>) => withAgents(repository(...args));
  const root = at('accepted');
  assert.deepEqual(await plan(root), {
    code: 0,
    stdout: 'platform: 2 unchanged\nrequires: 1 rejected ADR that an accepted one requires, rule on one of them again\n  rejected      platform/B required by platform/A\n',
    stderr: '',
  });
  const document = planDocument.parse(JSON.parse((await plan(root, '--json')).stdout));
  assert.deepEqual([document.rejectedRequired, document.pending], [[{ ref: 'platform/B', requiredBy: 'platform/A' }], false]);

  assert.equal((await plan(at('proposed'))).stdout, 'platform: 2 unchanged\n');
  const superseding = { 'docs/adr/local/mine.md': '---\nstatus: accepted\nsupersedes: [platform/A]\n---\n' };
  assert.equal((await plan(at('accepted', superseding))).stdout, 'platform: 2 unchanged\n', 'a superseded ADR is no longer a decision');
  // The superseding ADR names the copy where it is until `apply` moves it.
  const moving = (dir: string, name: string) =>
    plan(makeRepository({
      tracks: { platform: { 'A.md': requiring(['B']), 'B.md': adr(1) } },
      local: { [`docs/adr/${dir}A.md`]: adr(1, 'accepted'), [`docs/adr/${dir}B.md`]: adr(1, 'rejected'), 'docs/adr/local/mine.md': superseding['docs/adr/local/mine.md'].replace('platform/A', name) },
    }));
  for (const [dir, name] of [['old/', 'old/A'], ['', 'A'], ['old/', 'old/B'], ['', 'B']]) {
    const { stdout } = await moving(dir, name);
    assert.match(stdout, dir ? /^rename: /m : /^migration: /m);
    assert.doesNotMatch(stdout, /^requires:/m, name);
  }
  // The repository ruled again on the rejected one (trivoallan/ontrack#474).
  const again = (status: string) => ({ 'docs/adr/local/mine.md': `---\nstatus: ${status}\nsupersedes: [platform/B]\n---\n` });
  const settled = at('accepted', again('accepted'));
  assert.deepEqual(await plan(settled), { code: 0, stdout: 'platform: 2 unchanged\n', stderr: '' });
  assert.deepEqual(planDocument.parse(JSON.parse((await plan(settled, '--json')).stdout)).rejectedRequired, []);
  assert.match((await plan(at('accepted', again('proposed')))).stdout, /^  rejected      platform\/B required by platform\/A$/m);
  const unreadable = { 'docs/adr/local/mine.md': '---\nstatus: accepted\ntraits: no\n---\n' };
  assert.doesNotMatch((await plan(repository('accepted', unreadable))).stdout, /^requires:/m);
});

// What on-demand import left unsaid (trivoallan/ontrack#479)

const warnings = async (ontrack: unknown, ...argv: string[]) => {
  const root = withAgents(makeRepository({ ontrack, tracks: { platform: { 'A.md': adr(1) } }, local: { 'docs/adr/platform/A.md': adr(1, 'accepted') } }));
  let stderr = '';
  await main(argv, { stdout: { write: () => true }, stderr: { write: (s: string) => ((stderr += s), true) }, cwd: () => root });
  return stderr.split('\n').filter((l) => l.startsWith('warning: '));
};

test('a key under `ontrack` one slip away from one ontrack reads is reported, and no other', async () => {
  const slip = (key: string, name: string) => `warning: package.json: "ontrack.${key}" is not a key ontrack reads; did you mean "${name}"?`;
  for (const [key, name] of [['imports', 'import'], ['Import', 'import'], ['improt', 'import'], ['visiblity', 'visibility']]) {
    assert.deepEqual(await warnings({ [key]: {} }, 'plan'), [slip(key, name)]);
  }
  for (const key of ['owner', 'export', 'adr', 'namespace']) assert.deepEqual(await warnings({ [key]: 'x' }, 'plan'), []);
  assert.deepEqual(await warnings({ import: { platform: {} }, visibility: 'public' }, 'plan'), []);
  assert.deepEqual(await warnings({ imports: {} }, 'apply'), [slip('imports', 'import')]);
  assert.deepEqual(await warnings({ imports: {} }, 'add', 'platform', 'A'), [slip('imports', 'import')]);
  assert.deepEqual(await warnings({ imports: {} }, '--json', 'plan'), []);
  // A refusal under --json leaves one document on standard error.
  assert.deepEqual(await warnings({ imports: {} }, '--json', 'apply', '--confirm', 'nope'), []);
  assert.deepEqual(await warnings({ imports: {} }, '--json', 'add', 'platform', 'nope'), []);
});

test('an `ontrack` value that is not an object is reported, and ignored', async () => {
  const expected = 'warning: package.json: "ontrack" must be an object, such as "ontrack": { "import": { "<alias>": {} } }; it is ignored';
  for (const value of ['platform', ['platform'], null]) assert.deepEqual(await warnings(value, 'plan'), [expected]);
  assert.deepEqual(await warnings(undefined, 'plan'), []);
});

test('on-demand: plan says why an ADR shipped accepted is new, and only there', async () => {
  const tracks = { platform: { 'ADR-0001-record.md': adr(1, 'accepted'), 'ADR-0002-b.md': adr(1) } };
  const demand = await plan(makeRepository({ ontrack: onDemand('platform'), tracks }));
  assert.match(demand.stdout, /\n  new           ADR-0001-record \(always imported: the track ships it accepted\)\n/);
  assert.doesNotMatch((await plan(makeRepository({ tracks }))).stdout, /always imported/);
});

test('plan offers to import one ADR of a track never imported, in one line, and not once one is held', async () => {
  const two = { 'A.md': adr(1), 'B.md': adr(1) };
  const offer = async (options: Parameters<typeof makeRepository>[0], ...argv: string[]) =>
    (await plan(makeRepository(options), ...argv)).stderr.split('\n').filter((l) => l.startsWith('optional: '));
  assert.deepEqual(await offer({ tracks: { platform: two } }), ['optional: `apply` imports every ADR of platform; `npx -p @trivoallan/ontrack ontrack add platform <adr>` imports one']);
  assert.deepEqual(await offer({ tracks: { one: two, platform: two } }), ['optional: `apply` imports every ADR of a track; `npx -p @trivoallan/ontrack ontrack add <track> <adr>` imports one']);
  assert.equal((await offer({ tracks: { platform: { 'A.md': adr(1, 'accepted'), 'B.md': adr(1, 'accepted') } } })).length, 1);
  // Nothing to pick from, already imported, on demand, or a document.
  assert.deepEqual(await offer({ tracks: { platform: { 'A.md': adr(1) } } }), []);
  assert.deepEqual(await offer({ tracks: { platform: { ...two, 'C.md': adr(1) } }, local: { 'docs/adr/platform/C.md': adr(1, 'rejected') } }), []);
  assert.deepEqual(await offer({ ontrack: onDemand('platform'), tracks: { platform: two } }), []);
  assert.deepEqual(await offer({ tracks: { platform: two } }, '--json'), []);
});
