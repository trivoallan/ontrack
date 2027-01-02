import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { main } from '../src/cli.ts';
import { decidedTraits } from '../src/check.ts';
import { adrsInForce } from '../src/instructions.ts';
import { readAdr } from '../src/adr-document.ts';
import { cleanup, makeRepository, makeTree } from './helpers/repository.ts';

after(cleanup);

/** An ADR with the given frontmatter lines and a `# title` heading. */
const adr = (title: string, ...frontmatter: string[]) => ['---', ...frontmatter, '---', '', `# ${title}`, '', 'Body.', ''].join('\n');
const traits = (key: string) => ['traits:', `  ${key}:`, '    tool: x'];

async function check(root: string, ...args: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(['check', ...args], io);
  return { code, stdout, stderr };
}

// "Which ADRs carry a check" and "The check command"

test('accepted ADR with a check: comment and quotes removed', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: "exit 1" # why'),
  });
  const r = await check(root);
  assert.match(r.stdout, /^ {2}check: exit 1$/m);
});

test('proposed ADR: command does not run, ADR not reported', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: proposed', 'check: exit 1') });
  const r = await check(root);
  assert.equal(r.stdout, '0 failed, 0 passed, 0 unchecked\n');
  assert.equal(r.code, 0);
});

test('superseded ADR: its command does not run', async () => {
  const root = makeTree({
    'docs/adr/trivoallan/ADR-0006-commits.md': adr('Commits', 'adr: ADR-0006', 'status: accepted', 'check: exit 1'),
    'docs/adr/ADR-0012-commits.md': adr('Commits', 'status: accepted', 'supersedes: [trivoallan/ADR-0006]'),
  });
  const r = await check(root);
  assert.equal(r.stdout, '0 failed, 0 passed, 0 unchecked\n');
});

test('shipped ADRs are not read', async () => {
  const root = makeRepository({ tracks: { trivoallan: { 'ADR-0001-a.md': adr('A', 'status: accepted', 'check: exit 1') } } });
  const r = await check(root);
  assert.equal(r.stdout, '0 failed, 0 passed, 0 unchecked\n');
});

test('empty check value: no check; traits without a check: unchecked', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check:'),
    'docs/adr/ADR-0002-b.md': adr('B', 'status: accepted', 'check:', ...traits('b')),
  });
  const r = await check(root);
  assert.equal(r.stdout, 'unchecked  B (local/ADR-0002-b)\n0 failed, 0 passed, 1 unchecked\n');
  assert.equal(r.code, 0);
});

// From "How a command runs" to "ontrack check changes nothing itself"

test('exit 3 fails, true passes, and a failure does not stop the run', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: exit 3'),
    'docs/adr/ADR-0002-b.md': adr('B', 'status: accepted', 'check: true'),
  });
  const r = await check(root);
  assert.match(r.stdout, /^fail {7}A \(local\/ADR-0001-a\)$/m);
  assert.match(r.stdout, /^pass {7}B \(local\/ADR-0002-b\)$/m);
  assert.equal(r.code, 2);
});

test('exit 78: unchecked, output not printed, exit code unchanged', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: echo nothing to check; exit 78'),
    'docs/adr/ADR-0002-b.md': adr('B', 'status: accepted', 'check: true'),
  });
  const r = await check(root);
  assert.equal(r.stdout, 'unchecked  A (local/ADR-0001-a)\npass       B (local/ADR-0002-b)\n0 failed, 1 passed, 1 unchecked\n');
  assert.equal(r.code, 0);
});

test('unknown program: fail, with the shell message', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: no-such-program-xyz') });
  const r = await check(root);
  assert.match(r.stdout, /^fail /);
  assert.match(r.stdout, /^ {2}\| .*no-such-program-xyz/m);
});

test('commands run from the repository root', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: test -d docs/adr') });
  const r = await check(root);
  assert.match(r.stdout, /^pass /);
  assert.equal(r.code, 0);
});

// Conflicting traits stop the run

test('ONTRACK_ADR: each command gets the path of its own ADR, and the caller\'s environment', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: echo "$ONTRACK_ADR"; exit 1'),
    'docs/adr/trivoallan/ADR-0006-commits.md': adr('Commits', 'status: accepted', 'check: echo "$ONTRACK_ADR"; exit 1'),
    'docs/adr/trivoallan/ADR-0009-b.md': adr(
      'B',
      'status: accepted',
      'check: test "$ONTRACK_ADR" = docs/adr/trivoallan/ADR-0009-b.md && test "$ONTRACK_TEST_MARK" = kept',
    ),
  });
  process.env.ONTRACK_TEST_MARK = 'kept';
  try {
    const r = await check(root);
    for (const file of ['docs/adr/ADR-0001-a.md', 'docs/adr/trivoallan/ADR-0006-commits.md']) {
      assert.ok(r.stdout.includes(`  adr: ${file}\n  check: echo "$ONTRACK_ADR"; exit 1\n  | ${file}\n`), file);
    }
    assert.match(r.stdout, /^pass {7}B \(trivoallan\/ADR-0009-b\)$/m);
  } finally {
    delete process.env.ONTRACK_TEST_MARK;
  }
});

/** Runs `body` with `npm_config_loglevel` set to `value`, or unset when undefined, then restores it. */
async function withLoglevel<T>(value: string | undefined, body: () => Promise<T>): Promise<T> {
  const saved = process.env.npm_config_loglevel;
  if (value === undefined) delete process.env.npm_config_loglevel;
  else process.env.npm_config_loglevel = value;
  try {
    return await body();
  } finally {
    if (saved === undefined) delete process.env.npm_config_loglevel;
    else process.env.npm_config_loglevel = saved;
  }
}

// A stand-in for npx on npm 12: a notice unless the log level is warn.
const npmNotice = 'check: test "$npm_config_loglevel" = warn || echo "npm notice run x"; echo "the useful line"; exit 1';

test('npm_config_loglevel: warn by default, so npm notices stay out of a failure', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', npmNotice) });
  const r = await withLoglevel(undefined, () => check(root));
  assert.doesNotMatch(r.stdout, /^ {2}\| npm notice/m);
  assert.match(r.stdout, /^ {2}\| the useful line$/m);
});

test('npm_config_loglevel: a level the caller set is kept', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', npmNotice) });
  const r = await withLoglevel('notice', () => check(root));
  assert.match(r.stdout, /^ {2}\| npm notice run x$/m);
});

test('trait conflict: exit 1, empty stdout, nothing ran', async () => {
  const root = makeTree({
    'docs/adr/trivoallan/ADR-0006-commits.md': adr('Commits', 'status: accepted', 'check: touch marker', ...traits('commits')),
    'docs/adr/ADR-0012-commits.md': adr('Commits', 'status: accepted', ...traits('commits')),
  });
  const r = await check(root);
  assert.equal(r.code, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /commits/);
  assert.equal(existsSync(path.join(root, 'marker')), false);
});

// "One line per reported ADR", "The lines after a failure" and "The count line"

test('one of each: the commands reference example, byte for byte', async () => {
  const root = makeTree({
    'docs/adr/trivoallan/ADR-0001-record-architecture-decisions.md':
      adr('Record architecture decisions', 'status: accepted', ...traits('record-architecture-decisions')),
    'docs/adr/trivoallan/ADR-0006-commits.md':
      adr('Commits', 'status: accepted', 'check: echo "scope may not be empty"; exit 1', ...traits('commits')),
    'docs/adr/trivoallan/ADR-0009-branching.md': adr('Branching', 'status: accepted', 'check: true'),
  });
  const r = await check(root);
  const example = readFileSync(new URL('fixtures/check/output.txt', import.meta.url), 'utf8');
  assert.equal(r.stdout, example);
  assert.equal(r.code, 2);
});

test('a failed check: the last line on stderr says that this 2 is a failure', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: exit 1') });
  const r = await check(root);
  assert.equal(r.code, 2);
  assert.equal(r.stderr, 'exit code 2: at least one check listed above failed, this is a failure\n');
});

test('no failed check, or --json: nothing on stderr', async () => {
  const passing = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: true') });
  assert.equal((await check(passing)).stderr, '');
  const failing = makeTree({ 'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'check: exit 1') });
  const r = await check(failing, '--json');
  assert.equal(r.code, 2);
  assert.equal(r.stderr, '');
});

test('without a title, the reference stands alone', async () => {
  const root = makeTree({ 'docs/adr/ADR-0001-a.md': ['---', 'status: accepted', 'check: true', '---', '', 'Body.', ''].join('\n') });
  const r = await check(root);
  assert.match(r.stdout, /^pass {7}local\/ADR-0001-a$/m);
});

test('no docs/adr: the count line alone', async () => {
  const r = await check(makeTree({ 'README.md': '' }));
  assert.equal(r.stdout, '0 failed, 0 passed, 0 unchecked\n');
  assert.equal(r.code, 0);
});

// "The decided traits reach every command" and "Unparsable traits stop the run"

/** Exits 0 when the JSON of ONTRACK_TRAITS equals `expected`, else prints it and exits 1. */
const traitsEqual = (expected: unknown) =>
  `check: node -e 'const a = process.env.ONTRACK_TRAITS; process.exit(a === process.argv[1] ? 0 : (console.log(a), 1))' '${JSON.stringify(expected)}'`;

test('ONTRACK_TRAITS: the traits of every ADR in force, merged, values parsed', async () => {
  const root = makeTree({
    'docs/adr/trivoallan/ADR-0003-architecture.md': adr('Architecture', 'status: accepted', 'traits:', '  architecture:', '    pattern: monolithic'),
    'docs/adr/trivoallan/ADR-0006-commits.md': adr('Commits', 'status: accepted', 'traits:', '  commits:', '    tool: commitlint', '    scopes: [cli, check]'),
    'docs/adr/trivoallan/ADR-0010-docs.md': adr(
      'Docs',
      'status: accepted',
      traitsEqual({
        architecture: { pattern: 'monolithic', document: 'arc42' },
        commits: { tool: 'commitlint', scopes: ['cli', 'check'] },
        delivery: { environments: [{ name: 'npm', trigger: 'tag' }], empty: null },
      }),
      'traits:',
      '  architecture:',
      '    document: arc42',
      '  delivery:',
      '    environments:',
      '      - { name: npm, trigger: tag }',
      '    empty:',
    ),
  });
  const r = await check(root);
  assert.match(r.stdout, /^pass {7}Docs \(trivoallan\/ADR-0010-docs\)$/m, r.stdout);
});

test('ONTRACK_TRAITS: a superseded ADR contributes nothing', async () => {
  const root = makeTree({
    'docs/adr/trivoallan/ADR-0006-commits.md': adr('Commits', 'status: accepted', 'traits:', '  commits:', '    tool: commitlint'),
    'docs/adr/local/ADR-0012-commits.md': adr(
      'Commits',
      'status: accepted',
      'supersedes: [trivoallan/ADR-0006-commits]',
      traitsEqual({ commits: { tool: 'none' } }),
      'traits:',
      '  commits:',
      '    tool: none',
    ),
  });
  const r = await check(root);
  assert.match(r.stdout, /^pass /m, r.stdout);
});

test('ONTRACK_TRAITS: {} when only a proposed ADR has traits, and a caller value is replaced', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: proposed', 'traits:', '  commits:', '    tool: x'),
    'docs/adr/ADR-0002-b.md': adr('B', 'status: accepted', 'check: test "$ONTRACK_TRAITS" = "{}"'),
  });
  process.env.ONTRACK_TRAITS = 'stale';
  try {
    const r = await check(root);
    assert.equal(r.stdout, 'pass       B (local/ADR-0002-b)\n0 failed, 1 passed, 0 unchecked\n');
  } finally {
    delete process.env.ONTRACK_TRAITS;
  }
});

test('ONTRACK_TRAITS: a key that would reach Object.prototype is dropped', () => {
  const root = makeTree({
    'docs/adr/a.md': adr('A', 'status: accepted', 'traits:', '  commits:', '    tool: x'),
    'docs/adr/b.md': adr('B', 'status: accepted', 'traits:', '  commits:', '    __proto__:', '      polluted: yes', '  constructor:', '    prototype: 1'),
  });
  assert.equal(JSON.stringify(decidedTraits(adrsInForce(root))), '{"commits":{"tool":"x"}}');
  assert.equal(({} as { polluted?: unknown }).polluted, undefined);
});

test('broken traits block: exit 1 with E210, empty stdout, nothing ran', async () => {
  const root = makeTree({
    'docs/adr/ADR-0001-a.md': adr('A', 'status: accepted', 'traits:', '  commits: { tool: commitlint'),
    'docs/adr/ADR-0002-b.md': adr('B', 'status: accepted', 'check: touch marker'),
  });
  const r = await check(root);
  assert.equal(r.code, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /E210.*docs\/adr\/ADR-0001-a\.md/);
  assert.equal(existsSync(path.join(root, 'marker')), false);
});

test('every ADR the engineering track ships, and every ADR in force here, parses', () => {
  const dir = path.join(import.meta.dirname, '..', 'node_modules', '@trivoallan', 'ontrack-engineering', 'adr');
  const shipped = readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => ({ file, doc: readAdr(readFileSync(path.join(dir, file), 'utf8')) }));
  assert.ok(shipped.filter(({ doc }) => doc?.traits).length > 10);
  for (const { file, doc } of shipped) assert.deepEqual(doc?.problems ?? [], [], file);
  assert.doesNotThrow(() => decidedTraits(adrsInForce(path.join(import.meta.dirname, '..'))));
});
