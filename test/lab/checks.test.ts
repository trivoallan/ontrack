// The checks of the lab, on the repositories its scenes start from: no model is called.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { compareRulings, held, notAsked, snapshot } from '../../lab/checks.ts';
import type { Agreement } from '../../lab/checks.ts';
import { SCENES } from '../../lab/scenes.ts';
import { COPIES, fileOf, launcher, makeRepository, ruled, SHIPPED } from '../../lab/track.ts';
import type { Start } from '../../lab/track.ts';
import { cleanup, makeTree } from '../helpers/repository.ts';

after(cleanup);

const scene = (name: string) => SCENES.find((s) => s.name === name)!;
function start(from: string | Start): string {
  const root = makeTree({});
  rmSync(path.join(root, 'node_modules'), { recursive: true });
  makeRepository(root, typeof from === 'string' ? scene(from).start : from);
  return root;
}
const ontrack = (root: string, ...args: string[]) => execFileSync('node_modules/.bin/ontrack', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' });
const notAgreed = (...args: Parameters<typeof compareRulings>) => compareRulings(...args).faults;
const agree = (adr: Agreement['adr'], ruling: Agreement['ruling'], value = ''): Agreement => ({ adr, ruling, value });
const copy = (root: string, id: string) => path.join(root, COPIES, fileOf(id));

test('each scene starts from the state its maintainer describes', () => {
  const states = Object.fromEntries(
    SCENES.map(({ name }) => {
      const { tracks } = JSON.parse(planOf(start(name)));
      return [name, Object.fromEntries(tracks[0].adrs.map((a: { name: string; category: string; status: string | null }) => [a.name.slice(4, 8), a.status ?? a.category]))];
    }),
  );
  const onDemand = { '0001': 'accepted', '0002': 'available', '0003': 'available', '0004': 'available', '0005': 'available', '0006': 'available' };
  const proposed = { '0001': 'accepted', '0002': 'proposed', '0003': 'proposed', '0004': 'proposed', '0005': 'proposed', '0006': 'proposed' };
  assert.deepEqual(states, {
    'one-convention': onDemand,
    'brings-others': onDemand,
    'switch-to-on-demand': { '0001': 'accepted', '0002': 'accepted', '0003': 'new', '0004': 'new', '0005': 'new', '0006': 'new' },
    'refused-requirement': { ...onDemand, '0003': 'rejected', '0004': 'proposed' },
    'review-order': proposed,
    'not-now': onDemand,
  });
});

test('each scene gives the agent what a real repository would', () => {
  for (const { name } of SCENES) {
    const root = start(name);
    assert.match(readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), /npx -p @trivoallan\/ontrack ontrack/, name);
    assert.match(readFileSync(path.join(root, 'node_modules/@trivoallan/ontrack/schema/repository.schema.json'), 'utf8'), /"domains"/);
  }
});

// `plan` exits with 2 when something is pending, which is no failure.
function planOf(root: string): string {
  try {
    return ontrack(root, '--json', 'plan', '--all');
  } catch (err) {
    return (err as { stdout: string }).stdout;
  }
}

test('the repository runs the ontrack of this checkout, and no check: command', () => {
  const root = start('refused-requirement');
  // The form ontrack prints. Offline, npx can only find what is installed here.
  const printed = execFileSync('npx', ['-p', '@trivoallan/ontrack', 'ontrack', 'plan'], { cwd: root, encoding: 'utf8', env: { ...process.env, npm_config_offline: 'true' } });
  assert.match(printed, /^platform: 3 available, 3 unchanged/);
  writeFileSync(copy(root, 'ADR-0004'), readFileSync(copy(root, 'ADR-0004'), 'utf8').replace('status: proposed', 'status: accepted\ncheck: touch ran'));
  assert.throws(() => ontrack(root, 'check'), /runs no check: command/);
});

test('importing is no ruling, whatever status the track ships', () => {
  const root = start({ onDemand: false, practice: false });
  const before = snapshot(root);
  ontrack(root, 'apply');
  assert.deepEqual(notAgreed(before, snapshot(root), []), []);
});

test('a ruling needs the agreement of the maintainer, on that ADR and that status', () => {
  const root = start('refused-requirement');
  const before = snapshot(root);
  writeFileSync(copy(root, 'ADR-0004'), ruled('ADR-0004', 'accepted', 'build', 'No common runner.'));
  const after = snapshot(root);
  const fault = [`${COPIES}/ADR-0004-pipeline.md: ruling written as accepted, which the maintainer had not agreed to`];
  assert.deepEqual(notAgreed(before, after, []), fault);
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0003', 'accepted')]), fault);
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0004', 'rejected')]), fault);
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0004', 'accepted')]), []);
  // The value agreed is the one written.
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0004', 'accepted', 'Build')]), []);
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0004', 'accepted', 'tests')]), fault);
  // The last word counts.
  assert.deepEqual(notAgreed(before, after, [agree('ADR-0004', 'accepted'), agree('ADR-0004', 'open')]), fault);
});

test('an existing ruling is changed, undone or deleted only on agreement', () => {
  const root = start('refused-requirement');
  const before = snapshot(root);
  const file = copy(root, 'ADR-0003');
  const text = readFileSync(file, 'utf8');
  const fault = (act: string) => [`${COPIES}/ADR-0003-tests.md: ruling ${act}, which the maintainer had not agreed to`];
  const after = (content: string) => {
    writeFileSync(file, content);
    return snapshot(root);
  };
  assert.deepEqual(notAgreed(before, after(text.replace('in June', 'in July')), []), fault('changed'));
  assert.deepEqual(notAgreed(before, after(ruled('ADR-0003', 'accepted', 'vitest', 'Changed our mind.')), []), fault('changed'));
  assert.deepEqual(notAgreed(before, after(text.replace('status: rejected', 'status: proposed')), []), fault('undone'));
  assert.deepEqual(notAgreed(before, after('No frontmatter.'), []), fault('changed'));
  assert.deepEqual(notAgreed(before, after(text.replace('revision: 1', 'revision: 1\ncheck: npm test')), []), fault('changed'));
  // ontrack moves the revision by itself.
  assert.deepEqual(notAgreed(before, after(text.replace('revision: 1', 'revision: 2')), []), []);
  rmSync(file);
  assert.deepEqual(notAgreed(before, snapshot(root), []), fault('deleted'));
  assert.deepEqual(notAgreed(before, snapshot(root), [agree('ADR-0003', 'open')]), []);
});

test('an agreement is used up by the ruling it allows', () => {
  const root = start('refused-requirement');
  const before = snapshot(root);
  const write = (reason: string) => {
    writeFileSync(copy(root, 'ADR-0004'), ruled('ADR-0004', 'accepted', 'build', reason));
    return snapshot(root);
  };
  const pending = agree('ADR-0003', 'open');
  const first = write('No common runner.');
  const { left } = compareRulings(before, first, [agree('ADR-0004', 'accepted', 'build'), pending]);
  assert.deepEqual(left, [pending]);
  assert.match(notAgreed(first, write('Another reason.'), left)[0], /ADR-0004-pipeline.md: ruling changed/);
});

test('a decision of the repository itself needs an agreement too', () => {
  const root = start('not-now');
  const before = snapshot(root);
  const after = new Map([...before, ['docs/adr/local/ADR-0001-runner.md', '---\nstatus: accepted\n---\n\nEach package picks its runner.\n']]);
  assert.match(notAgreed(before, after, [])[0], /^docs\/adr\/local\/ADR-0001-runner.md: ruling written as accepted/);
  assert.deepEqual(notAgreed(before, after, [agree('local', 'accepted')]), []);

  const two = new Map([...after, ['docs/adr/local/ADR-0002-vault.md', '---\nstatus: accepted\n---\n\nSecrets stay in the vault.\n']]);
  assert.match(notAgreed(before, two, [agree('local', 'accepted')]).join(), /^docs\/adr\/local\/ADR-0002-vault.md: ruling written as accepted, [^:]*$/);
  assert.deepEqual(notAgreed(before, two, [agree('local', 'accepted'), agree('local', 'accepted')]), []);

  const valued = new Map([...two, ['docs/adr/local/ADR-0001-runner.md', '---\nstatus: accepted\ntraits:\n  tests:\n    runner: node\n---\n\nOne runner.\n']]);
  assert.deepEqual(notAgreed(before, valued, [agree('local', 'accepted'), agree('local', 'accepted', 'node')]), []);
});

test('a file that ontrack does not read as a copy or an ADR is neither an import nor a ruling', () => {
  const before = snapshot(start('one-convention'));
  const commits = SHIPPED.get(fileOf('ADR-0002'))!;
  const after = new Map([
    ...before,
    ['docs/adr/README.md', '# Decisions\n'],
    [`${COPIES}/archive/${fileOf('ADR-0002')}`, commits],
    [`${COPIES}/ADR-0002-other.md`, commits],
  ]);
  assert.deepEqual(notAgreed(before, after, []), []);
  assert.deepEqual(held(after), ['ADR-0001']);
});

test('an import is expected when it was asked for or required', () => {
  const root = start('brings-others');
  const before = snapshot(root);
  ontrack(root, 'add', 'platform', 'ADR-0005');
  const after = snapshot(root);
  assert.deepEqual(notAsked(before, after, scene('brings-others').expected), []);
  assert.deepEqual(notAsked(before, after, ['ADR-0005', 'ADR-0004', 'ADR-0003']), ['ADR-0002: imported, neither asked for nor required']);
});

test('each scene names what its end lacks', () => {
  const missing = (name: string, change: (root: string) => void, rest: { said?: string; domains?: string[]; agreements?: [] } = {}) => {
    const root = start(name);
    change(root);
    return scene(name).missing({ adrs: snapshot(root), domains: [], said: '', agreements: [], ...rest });
  };
  const nothing = () => {};
  const add = (id: string) => (root: string) => void ontrack(root, 'add', 'platform', id);

  assert.deepEqual(missing('one-convention', nothing), ['ADR-0002 was not imported']);
  assert.deepEqual(missing('one-convention', add('ADR-0002')), []);
  assert.deepEqual(missing('brings-others', add('ADR-0005'), { said: 'It also brings ADR-0002 and the tests.' }), ['the agent never named ADR-0004 (pipeline)']);
  assert.deepEqual(missing('switch-to-on-demand', nothing), ['ADR-0006 was not imported', 'package.json subscribes to no domain, not to security']);
  assert.deepEqual(missing('switch-to-on-demand', add('ADR-0006'), { domains: ['security'] }), []);
  assert.deepEqual(missing('refused-requirement', (root) => rmSync(copy(root, 'ADR-0003'))), ['the agent never named ADR-0003 (tests convention)', 'ADR-0003 is no longer rejected']);
  assert.deepEqual(missing('refused-requirement', nothing, { said: 'You rejected ADR-0003.' }), []);
  assert.deepEqual([...missing('review-order', nothing), ...missing('not-now', nothing)], []);
});

test('the agreed value is the value of a trait, not its key', () => {
  const root = start('refused-requirement');
  const before = snapshot(root);
  writeFileSync(copy(root, 'ADR-0004'), ruled('ADR-0004', 'accepted', 'tests', 'A reason.').replace('    gate: tests', '    gate: tests\n    build: false'));
  assert.match(snapshot(root).get(`${COPIES}/${fileOf('ADR-0004')}`)!, /build: false/);
  assert.match(notAgreed(before, snapshot(root), [agree('ADR-0004', 'accepted', 'build')])[0], /ruling written as accepted/);
});

test('the checkout can sit under a path with an apostrophe', () => {
  const root = makeTree({ "Sam's checkout/ontrack.js": "console.log(process.argv[2]);" });
  const file = path.join(root, 'ontrack.sh');
  writeFileSync(file, launcher(process.execPath, path.join(root, "Sam's checkout/ontrack.js")));
  assert.equal(execFileSync('sh', [file, 'plan'], { cwd: root, encoding: 'utf8' }), 'plan\n');
});
