import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { main } from '../src/cli.ts';
import { documents } from '../src/documents.ts';
import { planInit } from '../src/init.ts';
import { cleanup, makeRepository, makeTree } from './helpers/repository.ts';

after(cleanup);

async function run(cwd: string, ...argv: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => cwd,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(argv, io);
  return { code, stdout, stderr };
}

/** A directory named `name`, holding `files`, inside a fresh temporary root. */
function dir(name: string, files: Record<string, string> = {}): string {
  const root = makeTree(Object.fromEntries(Object.entries(files).map(([rel, content]) => [path.join(name, rel), content])));
  const at = path.join(root, name);
  mkdirSync(at, { recursive: true });
  return at;
}

const manifest = (at: string) => JSON.parse(readFileSync(path.join(at, 'package.json'), 'utf8'));

test('an empty directory: package.json, adr/ and a README', async () => {
  const at = dir('platform-governance');
  const r = await run(at, 'init', '--track');
  assert.equal(r.code, 0);
  assert.equal(r.stdout, 'package.json: created\nadr/: created\nREADME.md: created\n');
  assert.deepEqual(manifest(at), {
    name: 'platform-governance',
    version: '0.1.0',
    keywords: ['ontrack-tracks'],
    files: ['adr/'],
    ontrack: { adr: 'adr', namespace: 'platform-governance' },
  });
  assert.deepEqual(readdirSync(path.join(at, 'adr')), []);
  const readme = readFileSync(path.join(at, 'README.md'), 'utf8');
  assert.match(readme, /^# platform-governance$/m);
  assert.match(readme, /^npm i -D platform-governance$/m);
  assert.match(readme, /^## Try it before publishing$/m);
  assert.match(readme, /^npm i -D platform-governance@file:\.\.\/platform-governance$/m);
  assert.match(readme, /no commit and no publish/);
  assert.match(readme, /write-your-own-track\/publish-it\//);
  assert.match(readme, /^\| Domain \| What you gain \|$/m);
});

test('the next step goes to standard error, with the canonical command', async () => {
  const at = dir('platform-governance');
  const r = await run(at, 'init', '--track');
  assert.match(r.stderr, /^next: write a first convention in adr\//);
  assert.match(r.stderr, /npm i -D platform-governance@file:\.\.\/platform-governance/);
  assert.match(r.stderr, /npx -p @trivoallan\/ontrack ontrack plan/);
});

test('the next step says file: needs no commit nor publish, and when to publish', async () => {
  const r = await run(dir('platform-governance'), 'init', '--track');
  assert.match(r.stderr, /^ {2}a file: install needs no commit and no publish, and each edit shows in the next plan$/m);
  assert.match(r.stderr, /^then publish it before other repositories install it from npm: https:\/\/trivoallan\.github\.io\/ontrack\/write-your-own-track\/publish-it\/$/m);
});

// "Format of a first convention" (trivoallan/ontrack#395, trivoallan/ontrack#401)

/** The convention the next step shows, as an author saves it. */
async function firstConvention(): Promise<string> {
  const { stderr } = await run(dir('product'), 'init', '--track');
  return stderr.match(/^```markdown\n([\s\S]*?)^```$/m)?.[1] ?? assert.fail(stderr);
}

test('the convention of the next step, saved as is, imports with no warning, and its check follows the ruling', async () => {
  const repository = makeRepository({ tracks: { product: { 'ADR-0001-commits.md': await firstConvention() } } });
  const plan = await run(repository, 'plan');
  assert.match(plan.stdout, /product: 1 new/);
  assert.doesNotMatch(plan.stdout + plan.stderr, /^\s*!|warning/m);
  assert.equal((await run(repository, 'apply')).code, 0);

  const copy = path.join(repository, 'docs/adr/product/ADR-0001-commits.md');
  const accepted = readFileSync(copy, 'utf8').replace('status: proposed', 'status: accepted');
  writeFileSync(copy, accepted);
  const empty = await run(repository, 'check');
  assert.match(empty.stdout, /1 failed, 0 passed, 0 unchecked/);
  assert.match(empty.stdout, /commits\.tool is empty/);
  assert.equal(empty.code, 2);

  writeFileSync(copy, accepted.replace(/^ {4}tool:$/m, '    tool: commitlint'));
  const ruled = await run(repository, 'check');
  assert.match(ruled.stdout, /0 failed, 1 passed, 0 unchecked/);
  assert.equal(ruled.code, 0);
});

test('the next step explains its convention: the trait, the recommended value and the check', async () => {
  const r = await run(dir('product'), 'init', '--track');
  assert.match(r.stderr, /^next: write a first convention in adr\/, such as this one, saved as adr\/ADR-0001-commits\.md:\n```markdown\n---\nadr: ADR-0001\n/);
  for (const line of [
    /^- status: always proposed/m,
    /^- revision: required/m,
    /^- traits: what each repository chooses.*here `tool`; name the top key after the subject, as `commits`$/m,
    /^ {2}plan warns a repository when two tracks declare the same key$/m,
    /^ {2}a convention with nothing to choose, such as "a README exists", needs no traits$/m,
    /^- recommended value: write it under ## Decision, and leave the key empty in the frontmatter$/m,
    /^- check: optional, a frontmatter key that holds a command on one line$/m,
    /^ {2}it runs in a shell at the root of each repository that accepted the ADR$/m,
    /ONTRACK_TRAITS, a JSON object of every decided trait, here \{"commits":\{"tool":"commitlint"\}\}/,
    /^then try the track from a repository next to it:$/m,
  ]) assert.match(r.stderr, line);
});

test('the guide shows the same first convention', async () => {
  const guide = readFileSync(new URL('../docs/write-your-own-track.md', import.meta.url), 'utf8');
  assert.ok(guide.includes(`\`\`\`markdown\n${await firstConvention()}\`\`\`\n`));
});

test('the next step quotes a directory name the shell would split', async () => {
  const at = dir("My Track's");
  const r = await run(at, 'init', '--track', '--name', 'product');
  assert.equal(r.code, 0);
  assert.match(r.stderr, /npm i -D 'product@file:\.\.\/My Track'\\''s'\n/);
  assert.match(readFileSync(path.join(at, 'README.md'), 'utf8'), /^npm i -D 'product@file:\.\.\/My Track'\\''s'$/m);
});

test('package.json is written last, so a failure before it can be retried', () => {
  const plan = planInit(dir('product'));
  assert.deepEqual(plan.writes.map((w) => w.path), ['adr/', 'README.md', 'package.json']);
});

test('a scoped name: the namespace drops the scope', async () => {
  const at = dir('x');
  const r = await run(at, 'init', '--track', '--name', '@acme/ontrack-product');
  assert.equal(r.code, 0);
  assert.equal(manifest(at).name, '@acme/ontrack-product');
  assert.deepEqual(manifest(at).ontrack, { adr: 'adr', namespace: 'ontrack-product' });
  assert.match(readFileSync(path.join(at, 'README.md'), 'utf8'), /^npm i -D @acme\/ontrack-product$/m);
  // Under the same name from npm later: two names would clash (E116).
  assert.match(r.stderr, /^ *npm i -D @acme\/ontrack-product@file:\.\.\/x$/m);
});

test('a declared namespace that is not the package name is installed as an alias', async () => {
  const at = dir('x', { 'package.json': JSON.stringify({ name: '@acme/rules', ontrack: { namespace: 'platform' } }) });
  await run(at, 'init', '--track');
  assert.match(readFileSync(path.join(at, 'README.md'), 'utf8'), /^npm i -D platform@npm:@acme\/rules$/m);
});

test('an existing package.json keeps its fields and gains the track keys', async () => {
  const at = dir('t', {
    'package.json': JSON.stringify({
      name: '@acme/product',
      version: '1.2.0',
      keywords: ['adr'],
      files: ['dist/'],
      scripts: { test: 'x' },
      ontrack: { visibility: 'private' },
    }),
  });
  const r = await run(at, 'init', '--track');
  assert.equal(r.code, 0);
  assert.equal(r.stdout, 'package.json: updated\nadr/: created\nREADME.md: created\n');
  assert.deepEqual(manifest(at), {
    name: '@acme/product',
    version: '1.2.0',
    keywords: ['adr', 'ontrack-tracks'],
    files: ['dist/', 'adr/'],
    scripts: { test: 'x' },
    ontrack: { visibility: 'private', adr: 'adr', namespace: 'product' },
  });
});

test('an existing package.json without files keeps publishing everything', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product', keywords: ['ontrack-tracks'] }) });
  await run(at, 'init', '--track');
  assert.equal(manifest(at).files, undefined);
  assert.deepEqual(manifest(at).keywords, ['ontrack-tracks']);
});

test('files that already publish adr, and a declared namespace, are kept', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product', files: ['./adr'], ontrack: { namespace: 'prod' } }) });
  await run(at, 'init', '--track');
  assert.deepEqual(manifest(at).files, ['./adr']);
  assert.deepEqual(manifest(at).ontrack, { namespace: 'prod', adr: 'adr' });
});

test('a package.json without a name takes --name', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ version: '0.0.1' }) });
  await run(at, 'init', '--track', '--name', 'product');
  assert.equal(manifest(at).name, 'product');
});

test('an existing adr/ and README are left as they are', async () => {
  const at = dir('product', { 'adr/ADR-0001-a.md': 'x', 'README.md': 'mine\n' });
  const r = await run(at, 'init', '--track');
  assert.equal(r.stdout, 'package.json: created\nadr/: unchanged\nREADME.md: unchanged\n');
  assert.equal(readFileSync(path.join(at, 'README.md'), 'utf8'), 'mine\n');
  assert.deepEqual(readdirSync(path.join(at, 'adr')), ['ADR-0001-a.md']);
});

test('--dry-run writes nothing and says what it would do', async () => {
  const at = dir('product');
  const r = await run(at, 'init', '--track', '--dry-run');
  assert.equal(r.code, 0);
  assert.equal(r.stdout, 'package.json: to create\nadr/: to create\nREADME.md: to create\n');
  assert.deepEqual(readdirSync(at), []);
});

test('--json: the init document, and nothing on standard error', async () => {
  const at = dir('product');
  const r = await run(at, '--json', 'init', '--track', '--dry-run');
  assert.equal(r.code, 0);
  assert.equal(r.stderr, '');
  const doc = documents.init.model.parse(JSON.parse(r.stdout));
  assert.equal(doc.dryRun, true);
  assert.equal(doc.name, 'product');
  assert.equal(doc.namespace, 'product');
  assert.deepEqual(doc.files, [
    { path: 'package.json', action: 'created' },
    { path: 'adr/', action: 'created' },
    { path: 'README.md', action: 'created' },
  ]);
  assert.match(doc.next, /^next: /);
});

test('the skeleton is a track a repository can plan', async () => {
  const at = dir('product');
  await run(at, 'init', '--track');
  writeFileSync(path.join(at, 'adr', 'ADR-0001-personas.md'), '---\nadr: ADR-0001\ntitle: Personas\nstatus: proposed\nrevision: 1\n---\n\n# Personas\n');
  const repository = makeRepository();
  writeFileSync(path.join(repository, 'package.json'), JSON.stringify({ name: 'service', devDependencies: { product: 'file:x' } }));
  mkdirSync(path.join(repository, 'node_modules', 'product', 'adr'), { recursive: true });
  writeFileSync(path.join(repository, 'node_modules', 'product', 'package.json'), readFileSync(path.join(at, 'package.json')));
  writeFileSync(path.join(repository, 'node_modules', 'product', 'adr', 'ADR-0001-personas.md'), readFileSync(path.join(at, 'adr', 'ADR-0001-personas.md')));
  const r = await run(repository, 'plan');
  assert.match(r.stdout, /product: 1 new/);
});

// Errors: nothing is written.

async function fails(at: string, code: string, pattern: RegExp, ...argv: string[]) {
  const before = existsSync(path.join(at, 'package.json')) ? readFileSync(path.join(at, 'package.json'), 'utf8') : null;
  const r = await run(at, 'init', '--track', ...argv);
  assert.equal(r.code, 1);
  assert.match(r.stderr, new RegExp(`^ontrack\\[${code}\\]: `));
  assert.match(r.stderr, pattern);
  assert.equal(r.stdout, '');
  assert.equal(existsSync(path.join(at, 'package.json')) ? readFileSync(path.join(at, 'package.json'), 'utf8') : null, before);
  assert.equal(existsSync(path.join(at, 'README.md')) && before === null, false);
}

test('without --track: a usage error', async () => {
  const at = dir('product');
  const r = await run(at, 'init');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E001\]: .*track/);
  assert.deepEqual(readdirSync(at), []);
});

for (const flag of ['--no-track', '--track=false']) {
  test(`${flag}: a usage error, and nothing written`, async () => {
    const at = dir('product');
    const r = await run(at, 'init', flag);
    assert.equal(r.code, 1);
    assert.match(r.stderr, /^ontrack\[E001\]: init needs --track/);
    assert.deepEqual(readdirSync(at), []);
  });
}

test('E401: the directory is already a track', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product', ontrack: { adr: 'docs/adr' } }) });
  await fails(at, 'E401', /already declares a track: its ontrack key has adr "docs\/adr"/);
});

test('E402: a directory name that is not a package name', async () => {
  const at = dir('My Track');
  await fails(at, 'E402', /cannot name the track "My Track".*pass --name/);
});

test('E402: an invalid --name', async () => {
  await fails(dir('t'), 'E402', /"_bad"/, '--name', '_bad');
});

for (const name of ['node_modules', 'favicon.ico', 'product~name']) {
  test(`E402: npm refuses the name ${name}`, async () => {
    await fails(dir('t'), 'E402', /pass --name/, '--name', name);
  });
}

test('E402: an invalid name in package.json is named before --name', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'Bad Name' }) });
  await fails(at, 'E402', /"Bad Name".*change "name" in /, '--name', 'other');
});

test('E403: a namespace of local', async () => {
  await fails(dir('t'), 'E403', /"local".*pass another --name/, '--name', '@acme/local');
});

test('E403: a declared namespace that is not a package name', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product', ontrack: { namespace: 'x; rm -rf ~' } }) });
  await fails(at, 'E403', /"x; rm -rf ~".*change "ontrack\.namespace"/);
});

test('E403: a declared namespace of local names the key to change', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product', ontrack: { namespace: 'local' } }) });
  await fails(at, 'E403', /change "ontrack\.namespace" in /);
});

test('E404: --name differs from the name in package.json', async () => {
  const at = dir('t', { 'package.json': JSON.stringify({ name: 'product' }) });
  await fails(at, 'E404', /names the package "product", not "other"/, '--name', 'other');
});

for (const [what, content, pattern] of [
  ['not an object', '[]', /it must hold a JSON object/],
  ['keywords not a list', JSON.stringify({ name: 'p', keywords: 'adr' }), /"keywords" must be a list/],
  ['files not a list', JSON.stringify({ name: 'p', files: 'adr' }), /"files" must be a list/],
  ['ontrack not an object', JSON.stringify({ name: 'p', ontrack: 'x' }), /"ontrack" must be an object/],
  ['name not a string', JSON.stringify({ name: 1 }), /"name" must be a string/],
] as const) {
  test(`E405: package.json with ${what}`, async () => {
    await fails(dir('t', { 'package.json': content }), 'E405', pattern);
  });
}

test('E102: package.json is not valid JSON', async () => {
  await fails(dir('t', { 'package.json': '{' }), 'E102', /not valid JSON/);
});

test('E104: package.json cannot be read', async () => {
  const at = dir('t');
  mkdirSync(path.join(at, 'package.json'));
  const r = await run(at, 'init', '--track');
  assert.equal(r.code, 1);
  assert.match(r.stderr, /^ontrack\[E104\]: cannot read /);
});

test('E406: adr exists and is not a directory', async () => {
  await fails(dir('product', { adr: 'x' }), 'E406', /adr exists and is not a directory/);
});
