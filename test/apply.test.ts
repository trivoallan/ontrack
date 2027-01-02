import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../src/cli.ts';
import { formatApply, planActions } from '../src/apply.ts';
import { APPLY_EXIT_NOTE, buildPlan, formatPlan, NO_TRACK_NEXT } from '../src/plan.ts';
import type { PlannedAdr, TrackPlan } from '../src/plan.ts';
import { adr, cleanup, makeRepository, makeTree, withAgents } from './helpers/repository.ts';

after(cleanup);

const bin = fileURLToPath(new URL('../bin/ontrack.ts', import.meta.url));

async function run(root: string, ...argv: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(argv, io);
  return { code, stdout, stderr };
}

const formatPlanOf = (root: string) => formatPlan(buildPlan(root));
const read = (root: string, rel: string) => readFileSync(path.join(root, rel), 'utf8');

function snapshot(root: string) {
  return Object.fromEntries(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && !path.join(e.parentPath, e.name).includes(`${path.sep}.git${path.sep}`))
      .map((e) => {
        const file = path.join(e.parentPath, e.name);
        return [path.relative(root, file), readFileSync(file).toString('base64')];
      }),
  );
}

// Same plan as plan

test('nothing to apply: same output as plan, exit 0', async () => {
  const root = withAgents(makeRepository({ tracks: { platform: { 'A.md': adr(1) } }, local: { 'docs/adr/platform/A.md': adr(1) } }));
  const before = snapshot(root);
  const r = await run(root, 'apply');
  assert.equal(r.stdout, 'platform: 1 unchanged\n');
  assert.equal(r.code, 0);
  assert.deepEqual(snapshot(root), before);
});

test('no track: apply names the track to install, as plan does', async () => {
  const r = await run(makeTree({ 'package.json': '{}' }), 'apply');
  assert.equal(r.stdout, 'no track found\n');
  assert.equal(r.stderr, NO_TRACK_NEXT);
  assert.equal(r.code, 0);
});

test("in a track's own directory, apply says to try it from a repository next to it", async () => {
  const r = await run(makeTree({ 'package.json': JSON.stringify({ name: 'platform', ontrack: { adr: 'adr' } }) }), 'apply');
  assert.match(r.stderr, /^this directory is the track platform: plan and apply run in a repository that installs it/);
  assert.match(r.stderr, /\n {2}npm i -D platform@file:\.\.\/\S+\n {2}npx -p @trivoallan\/ontrack ontrack plan\n/);
});

test('exit 2: the last line of standard error says it is not a failure', async () => {
  const root = withAgents(makeRepository({ tracks: { platform: { 'A.md': adr(2) } }, local: { 'docs/adr/platform/A.md': adr(1) } }));
  const r = await run(root, 'apply');
  assert.equal(r.code, 2);
  assert.ok(r.stderr.endsWith(APPLY_EXIT_NOTE));
});

test('exit 2 with nothing to do: the line is there too', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(2) } }, local: { 'docs/adr/platform/A.md': adr(1) } });
  const agents = withAgents(root);
  const first = await run(agents, 'apply');
  const r = await run(agents, 'apply');
  assert.equal(first.code, 2);
  assert.equal(r.code, 2);
  assert.ok(r.stderr.endsWith(APPLY_EXIT_NOTE));
});

// Importing new ADRs

test('new ADR imported byte for byte', async () => {
  const content = `${adr(1, 'proposed', 'Observability')}\nbinary-ish é text\n`;
  const root = makeRepository({ tracks: { platform: { 'ADR-0015.md': content } } });
  const r = await run(root, 'apply');
  assert.equal(read(root, 'docs/adr/platform/ADR-0015.md'), content);
  assert.equal(r.stdout, 'platform: 1 imported\n  imported      ADR-0015  Observability\nAGENTS.md: instructions block created\n');
  assert.equal(r.code, 0);
});

test('next step on stderr while ADRs are proposed, in a shell form and a prompt form', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1), 'B.md': adr(1) } } });
  const first = await run(root, 'apply');
  assert.equal(
    first.stderr,
    'next: 2 proposed ADRs, ruled when you choose: the repository works as it is\n  check runs only the decided ADRs. Start with a few:\n  from a shell:  claude "$(npx -p @trivoallan/ontrack ontrack review)"\n  as a prompt:   Run `npx -p @trivoallan/ontrack ontrack review` and follow its output.\n',
  );
  assert.doesNotMatch(first.stdout, /next:/);
  writeFileSync(path.join(root, 'docs/adr/platform/A.md'), adr(1, 'accepted'));
  const second = await run(root, 'apply');
  assert.match(second.stderr, /^next: 1 proposed ADR, ruled when you choose: the repository works as it is$/m);
  writeFileSync(path.join(root, 'docs/adr/platform/B.md'), adr(1, 'accepted'));
  assert.equal((await run(root, 'apply')).stderr, '');
});

test('next step names the package when the repository does not install ontrack, since npx would run the unrelated `ontrack`', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1) } } });
  rmSync(path.join(root, 'node_modules/.bin/ontrack'));
  const r = await run(root, 'apply');
  assert.equal(
    r.stderr,
    'next: 1 proposed ADR, ruled when you choose: the repository works as it is\n  check runs only the decided ADRs. Start with a few:\n  from a shell:  claude "$(npx -p @trivoallan/ontrack ontrack review)"\n  as a prompt:   Run `npx -p @trivoallan/ontrack ontrack review` and follow its output.\n',
  );
  assert.ok(read(root, 'AGENTS.md').includes('run `npx -p @trivoallan/ontrack ontrack review [adr]`'));
});

test('AGENTS.md names the package even when the repository installs ontrack: agents read it in checkouts without node_modules', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1) } } });
  const r = await run(root, 'apply');
  assert.match(r.stderr, /Run `npx -p @trivoallan\/ontrack ontrack review`/);
  const agents = read(root, 'AGENTS.md');
  for (const cmd of ['review [adr]', 'decide', 'check']) assert.ok(agents.includes(`run \`npx -p @trivoallan/ontrack ontrack ${cmd}\``));
  assert.doesNotMatch(agents, /npx ontrack/);
});

test('next step once nothing is proposed: the revised ADRs to rule again', async () => {
  const root = withAgents(makeRepository({ tracks: { platform: { 'A.md': adr(2), 'B.md': adr(1) } }, local: { 'docs/adr/platform/A.md': adr(1, 'accepted') } }));
  assert.match((await run(root, 'apply')).stderr, /^next: 1 proposed ADR, ruled when you choose: the repository works as it is$/m);
  writeFileSync(path.join(root, 'docs/adr/platform/B.md'), adr(1, 'accepted'));
  assert.match((await run(root, 'apply')).stderr, /^next: 1 revised ADR to rule again\n {2}from a shell: /);
});

// Flat-layout migration

test('outside git: flat files renamed with identical content', async () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0006.md': adr(1) } }, local: { 'docs/adr/ADR-0006.md': adr(1, 'accepted') } });
  const r = await run(root, 'apply');
  assert.equal(existsSync(path.join(root, 'docs/adr/ADR-0006.md')), false);
  assert.equal(read(root, 'docs/adr/platform/ADR-0006.md'), adr(1, 'accepted'));
  assert.match(r.stdout, /^ {2}moved {9}ADR-0006\.md$/m);
  assert.equal(r.code, 0);
});

test('inside git: flat files moved with git mv', async () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0006.md': adr(1) } }, local: { 'docs/adr/ADR-0006.md': adr(1, 'accepted') } });
  const git = (...args: string[]) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  git('init', '-q');
  git('add', 'docs');
  const commit = git('-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'init');
  assert.equal(commit.status, 0, commit.stderr);
  await run(root, 'apply');
  assert.match(git('status', '--porcelain').stdout, /^R {2}docs\/adr\/ADR-0006\.md -> docs\/adr\/platform\/ADR-0006\.md$/m);
  assert.equal(read(root, 'docs/adr/platform/ADR-0006.md'), adr(1, 'accepted'));
});

test('inside git: an untracked flat file falls back to a rename', async () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0006.md': adr(1) } }, local: { 'docs/adr/ADR-0006.md': adr(1) } });
  spawnSync('git', ['init', '-q'], { cwd: root });
  await run(root, 'apply');
  assert.equal(existsSync(path.join(root, 'docs/adr/platform/ADR-0006.md')), true);
  assert.equal(existsSync(path.join(root, 'docs/adr/ADR-0006.md')), false);
});

// Links

test('links broken by the migration are listed, files untouched', async () => {
  const arc42 = 'Intro\n'.repeat(11) + 'See [commits](adr/ADR-0006.md#context).\n';
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/ADR-0006.md': adr(1), 'docs/arc42.md': arc42 },
  });
  const r = await run(root, 'apply');
  assert.match(r.stdout, /^links to update:\n {2}docs\/arc42\.md:12 {2}adr\/ADR-0006\.md → adr\/platform\/ADR-0006\.md$/m);
  assert.equal(read(root, 'docs/arc42.md'), arc42);
});

// "Ruled ADRs left alone", "Lines apply may change" and "No commit"

test('revised ADR left alone, exit 2, listed under remaining', async () => {
  const root = makeRepository({
    tracks: { platform: { 'NEW.md': adr(1), 'REV.md': adr(2, 'proposed', 'Commits') } },
    local: { 'docs/adr/platform/REV.md': adr(1, 'accepted') },
  });
  const r = await run(root, 'apply', '--confirm', 'all', '--prune');
  assert.equal(read(root, 'docs/adr/platform/REV.md'), adr(1, 'accepted'));
  assert.equal(r.code, 2);
  assert.match(r.stdout, /^ {2}imported {6}NEW$/m);
  assert.match(r.stdout, /^remaining:\nplatform: 1 revised, 1 unchanged\n {2}revised {7}REV {2}Commits \(revision 1 → 2\)$/m);
});

// Pruning

test('removed ADRs stay without --prune and go with it', async () => {
  const repository = () => makeRepository({
    tracks: { platform: { 'A.md': adr(1) } },
    local: { 'docs/adr/platform/A.md': adr(1), 'docs/adr/platform/OLD.md': adr(1, 'accepted', 'Hosting') },
  });
  const kept = repository();
  assert.equal((await run(kept, 'apply')).code, 2);
  assert.equal(existsSync(path.join(kept, 'docs/adr/platform/OLD.md')), true);

  const pruned = repository();
  const r = await run(pruned, 'apply', '--prune');
  assert.equal(existsSync(path.join(pruned, 'docs/adr/platform/OLD.md')), false);
  assert.match(r.stdout, /^ {2}pruned {8}OLD {2}Hosting$/m);
  assert.equal(r.code, 0);
});

// Confirming

test('confirm without a name is a usage error, and writes nothing', async () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0003.md': adr(2, 'proposed') } } });
  const r = await run(root, 'apply', '--confirm');
  assert.match(r.stderr, /^ontrack\[E001\]: Not enough arguments following: confirm$/m);
  assert.equal(r.code, 1);
  assert.equal(existsSync(path.join(root, 'docs/adr/platform/ADR-0003.md')), false);
});

test('confirm one ADR: only the revision line changes', async () => {
  const local = '---\nstatus: accepted\nrevision: 0\nauthors:\n- Jane\n---\n\nDecision text.\n';
  const root = makeRepository({
    tracks: { platform: { 'ADR-0003.md': adr(2, 'proposed', 'Architecture') } },
    local: { 'docs/adr/platform/ADR-0003.md': local },
  });
  const r = await run(root, 'apply', '--confirm', 'ADR-0003');
  assert.equal(read(root, 'docs/adr/platform/ADR-0003.md'), local.replace('revision: 0', 'revision: 2'));
  assert.match(r.stdout, /^ {2}confirmed {5}ADR-0003 {2}Architecture \(revision 2\)$/m);
  assert.equal(r.code, 0);
});

test('a flat undetermined ADR is confirmed at its new place', async () => {
  const root = makeRepository({ tracks: { platform: { 'U.md': adr(1) } }, local: { 'docs/adr/U.md': adr(0) } });
  await run(root, 'apply', '--confirm', 'U.md');
  assert.equal(read(root, 'docs/adr/platform/U.md'), adr(1));
});

test('confirm a name that is not undetermined: code 1, nothing written', async () => {
  const root = makeRepository({
    tracks: { platform: { 'NEW.md': adr(1), 'ADR-0006.md': adr(2) } },
    local: { 'docs/adr/platform/ADR-0006.md': adr(1) },
  });
  const before = snapshot(root);
  const r = await run(root, 'apply', '--confirm', 'ADR-0006');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /ADR-0006/);
  assert.deepEqual(snapshot(root), before);
});

test('confirm all skips undetermined ADRs whose upstream has no revision', async () => {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(2), 'B.md': adr() } },
    local: { 'docs/adr/platform/A.md': adr(0), 'docs/adr/platform/B.md': adr(0) },
  });
  const r = await run(root, 'apply', '--confirm', 'all');
  assert.equal(read(root, 'docs/adr/platform/A.md'), adr(2));
  assert.equal(read(root, 'docs/adr/platform/B.md'), adr(0));
  assert.equal(r.code, 2);
});

test('confirm all skips an undetermined ADR whose upstream revision is 0, and writes nothing in it', async () => {
  const root = withAgents(makeRepository({
    tracks: { platform: { 'A.md': adr(2), 'B.md': adr(0) } },
    local: { 'docs/adr/platform/A.md': adr(), 'docs/adr/platform/B.md': adr() },
  }));
  const r = await run(root, 'apply', '--confirm', 'all');
  assert.equal(r.code, 2);
  assert.match(r.stdout, /^platform: 1 confirmed\n {2}confirmed {5}A \(revision 2\)\nremaining:\n/);
  assert.match(r.stdout, /^ {2}undetermined {2}B$/m);
  assert.equal(read(root, 'docs/adr/platform/A.md'), adr(2));
  assert.equal(read(root, 'docs/adr/platform/B.md'), adr());
});

test('confirm a name whose upstream revision is 0: E205, nothing written, other ADRs included', async () => {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(2), 'B.md': adr(0), 'NEW.md': adr(1) } },
    local: { 'docs/adr/platform/A.md': adr(), 'docs/adr/platform/B.md': adr() },
  });
  const before = snapshot(root);
  const r = await run(root, 'apply', '--confirm', 'A', '--confirm', 'B');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E205\]: cannot confirm "B"/m);
  assert.deepEqual(snapshot(root), before);
});

test('apply names the confirm command for an undetermined ADR it leaves', async () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(2) } }, local: { 'docs/adr/platform/A.md': adr(0, 'accepted') } });
  const r = await run(root, 'apply');
  assert.match(r.stderr, /^next: 1 undetermined ADR: confirm each ruling that still holds\n {2}npx -p @trivoallan\/ontrack ontrack apply --confirm A\n/m);
});

test('an existing target aborts before any write', () => {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1), 'B.md': adr(1) } }, local: { 'docs/adr/A.md': adr(1) } });
  const plan = buildPlan(root);
  // Simulate a race: the target of the move appears after the plan was built.
  mkdirSync(path.join(root, 'docs/adr/platform'), { recursive: true });
  writeFileSync(path.join(root, 'docs/adr/platform/A.md'), 'x');
  assert.throws(() => planActions(root, plan), /docs\/adr\/platform\/A\.md already exists/);
});

test('a mistyped option writes nothing', async () => {
  const root = makeRepository({ tracks: { platform: { 'NEW.md': adr(1) } } });
  const before = snapshot(root);
  const r = await run(root, 'apply', '--prunee');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /prunee/);
  assert.equal(r.stdout, '');
  assert.deepEqual(snapshot(root), before);
});

// Dry run

test('dry run of confirm all names both ADRs and writes nothing', async () => {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(2), 'B.md': adr(4), 'N.md': adr(1) } },
    local: { 'docs/adr/platform/A.md': adr(0), 'docs/adr/B.md': adr() },
  });
  const before = snapshot(root);
  const r = await run(root, 'apply', '--confirm', 'all', '--dry-run');
  assert.deepEqual(snapshot(root), before);
  assert.equal(r.stdout, [
    'dry run: nothing written',
    'platform: 1 imported, 1 moved, 2 confirmed',
    '  imported      N',
    '  moved         B.md',
    '  confirmed     A (revision 2)',
    '  confirmed     B (revision 4)',
    'AGENTS.md: instructions block to create',
    '',
  ].join('\n'));
  assert.equal(r.code, 2);
});

test('the fixture the commands reference shows is what formatApply prints', () => {
  const example = readFileSync(new URL('fixtures/apply/output.txt', import.meta.url), 'utf8');
  const track: TrackPlan = { namespace: 'platform', adrDir: 'node_modules/platform/adr', adrs: [], migration: [] };
  const unchanged = (name: string): PlannedAdr => ({ name, category: 'unchanged', title: null });
  const to = (name: string) => `docs/adr/platform/${name}`;
  const out = formatApply({
    dryRun: true,
    actions: [
      { kind: 'imported', track, adr: { name: 'ADR-0015.md', category: 'new', title: 'Observability' }, from: 'node_modules/platform/adr/ADR-0015.md', to: to('ADR-0015.md') },
      { kind: 'moved', track, file: 'ADR-0006.md', from: 'docs/adr/ADR-0006.md', to: to('ADR-0006.md') },
      { kind: 'moved', track, file: 'ADR-0010.md', from: 'docs/adr/ADR-0010.md', to: to('ADR-0010.md') },
    ],
    links: [{ file: 'docs/arc42.md', line: 12, old: 'adr/ADR-0006.md', new: 'adr/platform/ADR-0006.md' }],
    remaining: [{
      ...track,
      adrs: [
        unchanged('ADR-0006.md'),
        { name: 'ADR-0010.md', category: 'revised', title: 'Forge and CI', from: 3, to: 4 },
        unchanged('ADR-0015.md'),
      ],
    }],
  });
  assert.equal(out, example);
});

// Idempotence, through the real bin

test('apply twice: the second run writes nothing and exits like plan', () => {
  const root = makeRepository({
    tracks: { platform: { 'N.md': adr(1), 'F.md': adr(1), 'R.md': adr(2) } },
    local: { 'docs/adr/F.md': adr(1), 'docs/adr/platform/R.md': adr(1) },
  });
  const first = spawnSync(process.execPath, [bin, 'apply'], { cwd: root, encoding: 'utf8' });
  assert.equal(first.status, 2, first.stderr);
  const between = snapshot(root);
  const second = spawnSync(process.execPath, [bin, 'apply'], { cwd: root, encoding: 'utf8' });
  const plan = spawnSync(process.execPath, [bin, 'plan'], { cwd: root, encoding: 'utf8' });
  assert.deepEqual(snapshot(root), between);
  assert.equal(second.status, plan.status);
  assert.equal(second.stdout, plan.stdout);
});

// From "Check line synchronized" to "Check line of a flat-layout copy"

const ruled = (...extra: string[]) => ['---', 'status: accepted', 'revision: 1', ...extra, 'traits:', '  commits:', '    tool: commitlint', '---', '', 'Body.', ''].join('\n');
const shipped = (revision: number, ...extra: string[]) => ['---', 'status: proposed', `revision: ${revision}`, ...extra, 'traits:', '  commits:', '    tool:', '---', '', 'Body.', ''].join('\n');
// The track's copy at a revision that adds the trait key `commits.scopes`: the ruling is taken again.
const moved = (revision: number, ...extra: string[]) => shipped(revision, ...extra).replace('    tool:\n', '    tool:\n    scopes:\n');
const FILE = 'docs/adr/trivoallan/ADR-0006-commits.md';
const synced = (local: string, upstream: string, at = FILE) =>
  makeRepository({ tracks: { trivoallan: { 'ADR-0006-commits.md': upstream } }, local: { [at]: local } });

test('check added to a ruled ADR: one line after revision, then unchanged', async () => {
  const root = synced(ruled(), shipped(1, 'check: npx commitlint --last'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: npx commitlint --last'));
  assert.equal(buildPlan(root)[0].adrs[0].category, 'unchanged');
  const again = await run(root, 'apply');
  assert.equal(again.stdout, 'trivoallan: 1 unchanged\n');
  assert.equal(again.code, 0);
});

test('check replaced in place, comment included', async () => {
  const root = synced(ruled('check: exit 0'), shipped(1, 'check: exit 1  # stricter'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 1  # stricter'));
});

test('check removed when the track has none', async () => {
  const root = synced(ruled('check: exit 0'), shipped(1));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled());
});

test('CRLF local copy: the inserted line ends with CRLF', async () => {
  const root = synced(ruled().replaceAll('\n', '\r\n'), shipped(1, 'check: exit 0'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 0').replaceAll('\n', '\r\n'));
});

test('flat-layout copy: moved, then synchronized', async () => {
  const root = synced(ruled(), shipped(1, 'check: exit 0'), 'docs/adr/ADR-0006-commits.md');
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 0'));
  assert.equal(existsSync(path.join(root, 'docs/adr/ADR-0006-commits.md')), false);
});

test('revised ADR does not get the new check', async () => {
  const root = synced(ruled(), moved(2, 'check: exit 0'));
  const r = await run(root, 'apply');
  assert.equal(read(root, FILE), ruled());
  assert.equal(r.code, 2);
});

test('only a check to synchronize: synced with its lines, exit 0; dry run writes nothing', async () => {
  const root = withAgents(synced(ruled('check: exit 0'), shipped(1, 'check: exit 1')));
  const before = snapshot(root);
  const expected = 'trivoallan: 1 synced\n  synced        ADR-0006-commits\n    - check: exit 0\n    + check: exit 1\n';
  const dry = await run(root, 'apply', '--dry-run');
  assert.equal(dry.stdout, `dry run: nothing written\n${expected}`);
  assert.equal(dry.code, 0);
  assert.deepEqual(snapshot(root), before);
  const r = await run(root, 'apply');
  assert.equal(r.stdout, expected);
  assert.equal(r.code, 0);
});

// From "Own ADRs moved to local" to "Own ADRs migration in a dry run"

const git = (root: string, ...args: string[]) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });

test('own ADRs move to docs/adr/local/ with git, links listed, then nothing is left', async () => {
  const own = adr() + '[commits](platform/ADR-0006.md) [queue](ADR-0002-queue.md)\n';
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1, 'accepted') } },
    local: {
      'docs/adr/ADR-0001-cache.md': own,
      'docs/adr/ADR-0002-queue.md': adr(undefined, 'accepted'),
      'docs/adr/platform/ADR-0006.md': adr(1, 'accepted'),
      'docs/index.md': 'a\nb\nc\n[cache](adr/ADR-0001-cache.md)\n',
    },
  });
  git(root, 'init', '-q');
  git(root, 'add', '.');
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'init');
  const dry = await run(root, 'apply', '--dry-run');
  assert.match(dry.stdout, /^dry run: nothing written\nlocal: 2 moved\n  moved         ADR-0001-cache\.md\n/);
  assert.ok(existsSync(path.join(root, 'docs/adr/ADR-0001-cache.md')));

  const r = await run(root, 'apply');
  assert.match(r.stdout, /^local: 2 moved\n  moved         ADR-0001-cache\.md\n  moved         ADR-0002-queue\.md\nlinks to update:\n/);
  assert.match(r.stdout, /  docs\/index\.md:4  adr\/ADR-0001-cache\.md → adr\/local\/ADR-0001-cache\.md\n/);
  assert.match(r.stdout, /  docs\/adr\/local\/ADR-0001-cache\.md:\d+  platform\/ADR-0006\.md → \.\.\/platform\/ADR-0006\.md\n/);
  assert.doesNotMatch(r.stdout, /ADR-0002-queue\.md →/);
  assert.equal(read(root, 'docs/adr/local/ADR-0001-cache.md'), own);
  assert.match(git(root, 'status', '--short').stdout, /^R  docs\/adr\/ADR-0001-cache\.md -> docs\/adr\/local\/ADR-0001-cache\.md$/m);
  assert.doesNotMatch(formatPlanOf(root), /migration/);
});

test('own ADRs move without any track', async () => {
  const root = makeRepository({ local: { 'docs/adr/ADR-0001-cache.md': adr(undefined, 'accepted') } });
  const r = await run(root, 'apply');
  assert.match(r.stdout, /^local: 1 moved\n  moved         ADR-0001-cache\.md\n/);
  assert.ok(existsSync(path.join(root, 'docs/adr/local/ADR-0001-cache.md')));
  assert.ok(!existsSync(path.join(root, 'docs/adr/ADR-0001-cache.md')));
});

test('an own ADR already in docs/adr/local/ stops apply before any write', async () => {
  const root = makeRepository({
    tracks: { platform: { 'ADR-0006.md': adr(1) } },
    local: { 'docs/adr/ADR-0001-cache.md': adr(), 'docs/adr/local/ADR-0001-cache.md': adr() },
  });
  const r = await run(root, 'apply');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /docs\/adr\/local\/ADR-0001-cache\.md already exists, docs\/adr\/ADR-0001-cache\.md cannot move there/);
  assert.ok(!existsSync(path.join(root, 'docs/adr/platform/ADR-0006.md')));
});

// From "Old folder moved as a whole" to "Rename in a dry run"

const renamed = () =>
  makeRepository({
    tracks: { engineering: { 'A.md': adr(1), 'B.md': adr(1), 'N.md': adr(1) } },
    local: {
      'docs/adr/old/A.md': `${adr(1, 'accepted')}[b](B.md) [n](../local/L.md)\n`,
      'docs/adr/old/B.md': adr(1, 'accepted'),
      'docs/adr/local/L.md': [
        '---',
        'status: accepted',
        'supersedes: [old/A, L0, "old/B"]',
        '---',
        '',
        '[a](../old/A.md)',
        '',
      ].join('\n'),
      'docs/adr/local/M.md': ['---', 'status: accepted', 'supersedes:', '  - old/B', '  - local/L', '---', ''].join('\n'),
    },
  });

test('rename: an entry is listed with CRLF line endings, and after a blank line', async () => {
  const root = renamed();
  writeFileSync(path.join(root, 'docs/adr/local/M.md'), '---\r\nstatus: accepted\r\nsupersedes:\r\n\r\n  - old/B\r\n---\r\n');
  const r = await run(root, 'apply', '--dry-run');
  assert.match(r.stdout, /^ {2}docs\/adr\/local\/M\.md:5 {2}old\/B → engineering\/B$/m);
});

test('rename: folder moved first, rulings kept, references listed, never rewritten', async () => {
  const root = renamed();
  const before = read(root, 'docs/adr/old/A.md');
  const local = read(root, 'docs/adr/local/L.md');
  const r = await run(root, 'apply');
  assert.equal(
    r.stdout.split('AGENTS.md')[0],
    [
      'engineering: 1 renamed, 1 imported',
      '  renamed       docs/adr/old/ → docs/adr/engineering/',
      '  imported      N',
      'links to update:',
      '  docs/adr/local/L.md:6  ../old/A.md → ../engineering/A.md',
      'supersedes to update:',
      '  docs/adr/local/L.md:3  old/A → engineering/A',
      '  docs/adr/local/L.md:3  old/B → engineering/B',
      '  docs/adr/local/M.md:4  old/B → engineering/B',
      '',
    ].join('\n'),
  );
  assert.equal(existsSync(path.join(root, 'docs/adr/old')), false);
  assert.equal(read(root, 'docs/adr/engineering/A.md'), before);
  assert.equal(read(root, 'docs/adr/local/L.md'), local);
  assert.match(formatPlanOf(root), /^engineering: 3 unchanged\n/);
});

test('rename inside git: every file reported renamed', async () => {
  const root = renamed();
  git(root, 'init', '-q');
  git(root, 'add', '.');
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'init');
  await run(root, 'apply');
  const status = git(root, 'status', '--short').stdout;
  assert.match(status, /^R  docs\/adr\/old\/A\.md -> docs\/adr\/engineering\/A\.md$/m);
  assert.match(status, /^R  docs\/adr\/old\/B\.md -> docs\/adr\/engineering\/B\.md$/m);
});

test('dry run of a rename: renamed line, nothing moves', async () => {
  const root = renamed();
  const before = snapshot(root);
  const r = await run(root, 'apply', '--dry-run');
  assert.match(r.stdout, /^dry run: nothing written\nengineering: 1 renamed, 1 imported\n {2}renamed {7}docs\/adr\/old\/ → docs\/adr\/engineering\/\n/);
  assert.deepEqual(snapshot(root), before);
});

test('a rename onto an existing folder aborts before any write', () => {
  const root = renamed();
  const plan = buildPlan(root);
  mkdirSync(path.join(root, 'docs/adr/engineering'));
  assert.throws(() => planActions(root, plan), /docs\/adr\/engineering already exists, docs\/adr\/old cannot move there/);
});

// From "Instructions lines synchronized" to "Instructions on an unrecognized frontmatter"

test('instructions added after revision, then unchanged', async () => {
  const root = synced(ruled(), shipped(1, 'instructions:', '  - Write in French from the first draft.'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('instructions:', '  - Write in French from the first draft.'));
  assert.equal(buildPlan(root)[0].adrs[0].category, 'unchanged');
});

test('instructions added after an existing check line', async () => {
  const root = synced(ruled('check: exit 0'), shipped(1, 'check: exit 0', 'instructions:', '  - A.'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 0', 'instructions:', '  - A.'));
});

test('instructions replaced in place, and removed', async () => {
  const replaced = synced(ruled('instructions:', '  - A.'), shipped(1, 'instructions:', '  - B.', '  - C.'));
  await run(replaced, 'apply');
  assert.equal(read(replaced, FILE), ruled('instructions:', '  - B.', '  - C.'));
  const removed = synced(ruled('instructions:', '  - A.', '', '  - B.'), shipped(1));
  await run(removed, 'apply');
  assert.equal(read(removed, FILE), ruled());
});

test('check and instructions synchronized together, in one synced line', async () => {
  const root = synced(ruled('check: exit 0', 'instructions:', '  - A.'), shipped(1, 'check: exit 1', 'instructions:', '  - B.'));
  const r = await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 1', 'instructions:', '  - B.'));
  // The block of AGENTS.md follows the new instructions: its line comes after.
  assert.ok(r.stdout.startsWith('trivoallan: 1 synced\n  synced        ADR-0006-commits\n    - check: exit 0\n    + check: exit 1\n    - A.\n    + B.\nAGENTS.md: '), r.stdout);
});

test('check added and instructions inserted after it, in one pass', async () => {
  const root = synced(ruled(), shipped(1, 'check: exit 0', 'instructions:', '  - A.'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled('check: exit 0', 'instructions:', '  - A.'));
});

test('CRLF local copy: inserted instructions end with CRLF; flat copy moved first', async () => {
  const crlf = synced(ruled().replaceAll('\n', '\r\n'), shipped(1, 'instructions:', '  - A.'));
  await run(crlf, 'apply');
  assert.equal(read(crlf, FILE), ruled('instructions:', '  - A.').replaceAll('\n', '\r\n'));
  const flat = synced(ruled(), shipped(1, 'instructions:', '  - A.'), 'docs/adr/ADR-0006-commits.md');
  await run(flat, 'apply');
  assert.equal(read(flat, FILE), ruled('instructions:', '  - A.'));
});

test('revised ADR does not get the new instructions', async () => {
  const root = synced(ruled(), moved(2, 'instructions:', '  - A.'));
  await run(root, 'apply');
  assert.equal(read(root, FILE), ruled());
});

test('only instructions to synchronize: dry run writes nothing, apply writes them and AGENTS.md', async () => {
  const root = withAgents(synced(ruled(), shipped(1, 'instructions:', '  - Write in French.')));
  const before = snapshot(root);
  const dry = await run(root, 'apply', '--dry-run');
  assert.match(dry.stdout, /^dry run: nothing written\ntrivoallan: 1 synced\n {2}synced {8}ADR-0006-commits\n {4}\+ Write in French\.\n/);
  assert.deepEqual(snapshot(root), before);
  await run(root, 'apply');
  assert.match(read(root, 'AGENTS.md'), /```\n\n- Write in French\.\n\n/);
});

// "Visibility warning"

/** Track `platform` ships two new ADRs and declares `track`; the repository declares `repository` (undefined: nothing). */
function visible(track: string, repository: string | undefined) {
  const root = makeRepository({ tracks: { platform: { 'A.md': adr(1), 'B.md': adr(1) } } });
  writeFileSync(path.join(root, 'node_modules/platform/package.json'), JSON.stringify({ name: 'platform', ontrack: { adr: 'adr', visibility: track } }));
  const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (repository !== undefined) manifest.ontrack = { visibility: repository };
  writeFileSync(path.join(root, 'package.json'), JSON.stringify(manifest));
  return root;
}

test('visibility: a private track in a public repository is warned about first; the ADRs are still written', async () => {
  const warned = visible('private', 'public');
  const r = await run(warned, 'apply');
  assert.ok(r.stderr.startsWith('warning: platform: private track, public repository\n'), r.stderr);
  assert.ok(existsSync(path.join(warned, 'docs/adr/platform/A.md')) && existsSync(path.join(warned, 'docs/adr/platform/B.md')));
  // Standard output and the exit code are those of the same run without the warning.
  const quiet = await run(visible('private', 'private'), 'apply');
  assert.equal(r.stdout, quiet.stdout);
  assert.equal(r.code, quiet.code);
});

test('visibility: an undeclared repository is asked to declare, in a dry run too', async () => {
  const r = await run(visible('private', undefined), 'apply', '--dry-run');
  assert.ok(r.stderr.startsWith("warning: platform: private track; declare this repository's visibility in its package.json\n"), r.stderr);
});

test('visibility: no warning for a private repository or a public track', async () => {
  for (const [track, repository] of [['private', 'private'], ['public', 'public'], ['public', undefined]] as const) {
    assert.doesNotMatch((await run(visible(track, repository), 'apply')).stderr, /warning:/, `${track} in ${repository}`);
  }
});

// "Carrying over a ruling"

// In these repositories ontrack is not installed, so that a command names its package.
const canonical = (text: string) => text.replaceAll('npx ontrack', 'npx -p @trivoallan/ontrack ontrack');
const RULE_AGAIN = 'optional: 1 ruling carried over, to rule again only if what changed calls for it\n  npx ontrack review trivoallan/ADR-0006-commits\n';

test('carried: the revision moves, the ruling stays; then unchanged and nothing left to rule', async () => {
  const root = withAgents(synced(ruled(), shipped(2)));
  const dry = await run(root, 'apply', '--dry-run');
  assert.equal(dry.stdout, 'dry run: nothing written\ntrivoallan: 1 carried\n  carried       ADR-0006-commits (revision 1 → 2)\n    revision 2: the track does not describe it\n');
  assert.equal(read(root, FILE), ruled());
  const r = await run(root, 'apply');
  assert.equal(r.stdout, 'trivoallan: 1 carried\n  carried       ADR-0006-commits (revision 1 → 2)\n    revision 2: the track does not describe it\n');
  assert.equal(dry.stderr, canonical(RULE_AGAIN));
  assert.equal(r.stderr, canonical(RULE_AGAIN));
  assert.equal(r.code, 0);
  assert.equal(read(root, FILE), ruled().replace('revision: 1', 'revision: 2'));
  assert.equal(buildPlan(root)[0].adrs[0].category, 'unchanged');
});

test('carried: the check line and instructions follow the track, with their - and + lines', async () => {
  const root = withAgents(synced(ruled('check: exit 0'), shipped(2, 'check: exit 1', 'instructions:', '  - A.')));
  const r = await run(root, 'apply');
  assert.equal(r.stdout, 'trivoallan: 1 carried\n  carried       ADR-0006-commits (revision 1 → 2)\n    - check: exit 0\n    + check: exit 1\n    + A.\n    revision 2: the track does not describe it\nAGENTS.md: instructions block updated\n');
  assert.equal(read(root, FILE), ruled('check: exit 1', 'instructions:', '  - A.').replace('revision: 1', 'revision: 2'));
  assert.equal(r.code, 0);
});

test('apply --json: a carried action', async () => {
  const root = withAgents(synced(ruled(), shipped(2)));
  const document = JSON.parse((await run(root, '--json', 'apply')).stdout);
  assert.deepEqual(document.actions.map((a: { kind: string; from: string | null; to: string }) => [a.kind, a.from, a.to]), [['carried', null, FILE]]);
  assert.deepEqual(document.next, { proposed: 0, revised: 0, reread: 0 });
  assert.deepEqual(document.actions[0].adr.changes, [{ revision: 2, note: null }]);
  assert.deepEqual(document.remaining[0].adrs[0].changes, []);
});

test('carried: apply prints what the track says changed, and the command it names rules the ADR again', async () => {
  const root = withAgents(synced(ruled(), `${shipped(2)}- Revision 2: a new recommendation.\n`));
  const r = await run(root, 'apply');
  assert.equal(r.stdout, 'trivoallan: 1 carried\n  carried       ADR-0006-commits (revision 1 → 2)\n    revision 2: a new recommendation.\n');
  const named = await run(root, 'review', 'trivoallan/ADR-0006-commits');
  assert.equal(named.code, 2);
  assert.match(named.stdout, /^Supersede one architecture decision record/);
  // The next run has nothing to carry over, hence nothing to say.
  assert.equal((await run(root, 'apply')).stderr, '');
});

test('rule again: apply leaves alone a ruling the track asks to take again', async () => {
  const root = withAgents(synced(ruled('check: exit 0'), shipped(2, 'rule_again: [2]', 'check: exit 1')));
  const r = await run(root, 'apply');
  assert.equal(r.code, 2);
  assert.match(r.stdout, /  revised       ADR-0006-commits \(revision 1 → 2\)\n    revision 2: the track asks for a new ruling\n/);
  assert.match(r.stderr, /next: 1 revised ADR to rule again/);
  assert.equal(read(root, FILE), ruled('check: exit 0'));
});

test('carried: for a superseded ADR, apply names the decision in force', async () => {
  const root = synced(ruled(), shipped(2));
  mkdirSync(path.join(root, 'docs/adr/local'), { recursive: true });
  writeFileSync(path.join(root, 'docs/adr/local/ADR-0001-commits.md'), ruled().replace('revision: 1', 'supersedes: [trivoallan/ADR-0006-commits]'));
  const r = await run(withAgents(root), 'apply');
  assert.equal(r.stderr, canonical(RULE_AGAIN.replace('trivoallan/ADR-0006-commits', 'local/ADR-0001-commits')));
  assert.equal((await run(root, 'review', 'local/ADR-0001-commits')).code, 2);
});

test('carried: a move or a rename in the same run; the command works where it is printed', async () => {
  const at = (supersedes: string) => ({ 'docs/adr/local/ADR-0001-commits.md': ruled().replace('revision: 1', `supersedes: [${supersedes}]`) });
  const tracks = { trivoallan: { 'ADR-0006-commits.md': shipped(2) } };
  const named = (stderr: string) => stderr.match(/ontrack review (.*)\n/)?.[1] ?? '';
  for (const [local, dry, real] of [
    [{ 'docs/adr/ADR-0006-commits.md': ruled() }, 'local/ADR-0006-commits', 'trivoallan/ADR-0006-commits'],
    [{ 'docs/adr/ADR-0006-commits.md': ruled(), ...at('trivoallan/ADR-0006-commits') }, 'local/ADR-0001-commits', 'local/ADR-0001-commits'],
    [{ 'docs/adr/old/ADR-0006-commits.md': ruled() }, 'old/ADR-0006-commits', 'trivoallan/ADR-0006-commits'],
    [{ 'docs/adr/old/ADR-0006-commits.md': ruled(), ...at('old/ADR-0006-commits') }, 'local/ADR-0001-commits', 'local/ADR-0001-commits'],
  ] as const) {
    const root = makeRepository({ tracks, local });
    for (const [options, expected] of [[['--dry-run'], dry], [[], real]] as const) {
      const ref = named((await run(root, 'apply', ...options)).stderr);
      assert.equal(ref, expected);
      assert.equal((await run(root, 'review', ref)).code, 2, `review ${ref}`);
    }
  }
});

test('on-demand: apply imports the ADRs the track ships accepted, never an available one', async () => {
  const root = makeRepository({
    ontrack: { import: { platform: {} } },
    tracks: { platform: { 'A.md': adr(1, 'accepted'), 'B.md': adr(1) } },
  });
  const r = await run(root, 'apply');
  assert.equal(r.code, 0);
  assert.match(r.stdout, /^platform: 1 imported\n  imported      A\n/);
  assert.deepEqual(readdirSync(path.join(root, 'docs/adr/platform')), ['A.md']);
  const before = snapshot(root);
  const again = await run(root, 'apply');
  assert.equal(again.code, 0);
  assert.match(again.stdout, /^platform: 1 available, 1 unchanged\n  available: not imported, nothing to do .*\n$/);
  assert.deepEqual(snapshot(root), before);
});

test('on-demand: an invalid entry stops apply before it writes', async () => {
  const root = makeRepository({ ontrack: { import: { plattform: {} } }, tracks: { platform: { 'A.md': adr(1) } } });
  const before = snapshot(root);
  const r = await run(root, 'apply');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E115\]: /);
  assert.deepEqual(snapshot(root), before);
});

const domain = (name: string) => `---\nstatus: proposed\nrevision: 1\ndomain: ${name}\n---\n`;

test('domains: apply imports a subscribed domain, and unsubscribing removes nothing', async () => {
  const root = makeRepository({
    ontrack: { import: { platform: { domains: ['quality'] } } },
    tracks: { platform: { 'A.md': domain('quality'), 'B.md': domain('security') } },
  });
  const r = await run(root, 'apply');
  assert.equal(r.code, 0);
  assert.match(r.stdout, /^platform: 1 imported\n  imported      A\n/);
  const manifest = path.join(root, 'package.json');
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('["quality"]', '[]'));
  const before = snapshot(root);
  const again = await run(root, 'apply', '--prune');
  assert.equal(again.code, 0);
  assert.match(again.stdout, /^platform: 1 available, 1 unchanged\n  available: not imported, nothing to do .*\n$/);
  assert.deepEqual(snapshot(root), before);
});

test('domains: apply imports the rest, and reports a subscribed domain no ADR declares', async () => {
  const root = makeRepository({
    ontrack: { import: { platform: { domains: ['quality', 'securty'] } } },
    tracks: { platform: { 'A.md': domain('quality') } },
  });
  const r = await run(root, 'apply');
  assert.equal(r.code, 2);
  assert.match(r.stdout, /^platform: 1 imported\n[^]*\nremaining:\nplatform: 1 unchanged\n  domain: no ADR of the track declares "securty"; use one of quality, or remove it\n$/);
});

test('requires: apply imports the required ADRs and names what requires each, and never one the repository rejected', async () => {
  const requiring = (domainLine: string, name: string) => `---\nstatus: proposed\nrevision: 1\n${domainLine}requires: [${name}]\n---\n`;
  const root = makeRepository({
    ontrack: { import: { platform: { domains: ['quality'] } } },
    tracks: { platform: { 'A.md': requiring('domain: quality\n', 'B'), 'B.md': requiring('', 'C'), 'C.md': adr(1), 'D.md': adr(1) } },
    local: { 'docs/adr/platform/C.md': adr(1, 'rejected') },
  });
  const lines = /^(dry run: nothing written\n)?platform: 2 imported\n  imported      A\n  imported      B \(required by A\)\n/;
  assert.match((await run(root, 'apply', '--dry-run')).stdout, lines);
  assert.match((await run(root, 'apply')).stdout, lines);
  assert.deepEqual(readdirSync(path.join(root, 'docs/adr/platform')), ['A.md', 'B.md', 'C.md']);
  assert.equal(readFileSync(path.join(root, 'docs/adr/platform/C.md'), 'utf8'), adr(1, 'rejected'));
});

test('the help says which ADRs of a track imported on demand apply imports', async () => {
  const r = await run(makeRepository({}), 'apply', '--help');
  assert.match(r.stdout.replace(/\s+/g, ' '), /of a track imported on demand, only the selected ones/);
});

test('on-demand: what remains after a run does not explain the available ADRs', async () => {
  const root = makeRepository({
    ontrack: { import: { platform: {} } },
    tracks: { platform: { 'A.md': adr(1, 'accepted'), 'B.md': adr(2), 'C.md': adr(1) } },
    local: { 'docs/adr/platform/B.md': adr(1, 'rejected') },
  });
  const r = await run(root, 'apply');
  assert.equal(r.code, 2);
  assert.match(r.stdout, /remaining:\nplatform: 1 revised, 1 available, 1 unchanged\n  revised       B/);
});
