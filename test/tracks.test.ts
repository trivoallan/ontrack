import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { discoverTracks, repositoryVisibility } from '../src/tracks.ts';

const roots: string[] = [];
after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
  assert.ok(roots.every((root) => !existsSync(root)));
});

// Builds a repository: `deps` go in package.json, `installed` maps an alias to
// its installed package.json. `devDeps` lands in devDependencies.
function repository({
  deps = {},
  devDeps = {},
  installed = {},
  manifest = true,
  ontrack,
}: {
  deps?: Record<string, string>;
  devDeps?: Record<string, string>;
  installed?: Record<string, unknown>;
  manifest?: boolean;
  ontrack?: unknown;
} = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'ontrack-tracks-'));
  roots.push(root);
  if (manifest) {
    writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({ name: 'repository', dependencies: deps, devDependencies: devDeps, ...(ontrack === undefined ? {} : { ontrack }) }),
    );
  }
  for (const [alias, pkg] of Object.entries(installed)) {
    const dir = path.join(root, 'node_modules', alias);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg));
  }
  return root;
}

const track = (name: string, ontrack: { namespace?: string; adr?: string; visibility?: unknown } = { namespace: name, adr: 'docs/adr' }) => ({ name, ontrack });

test('one track among other dependencies', () => {
  const root = repository({
    deps: { 'left-pad': '^1' },
    devDeps: { platform: 'git+https://example.com/p.git' },
    installed: { platform: track('platform'), 'left-pad': { name: 'left-pad' } },
  });
  assert.deepEqual(discoverTracks(root), [{
    namespace: 'platform',
    declaredNamespace: 'platform',
    visibility: null,
    onDemand: false,
    domains: [],
    packageName: 'platform',
    adrDir: path.join(root, 'node_modules', 'platform', 'docs', 'adr'),
  }]);
});

test('tracks are sorted by namespace', () => {
  const root = repository({
    deps: { zeta: '1', alpha: '1' },
    installed: { zeta: track('zeta'), alpha: track('alpha') },
  });
  assert.deepEqual(discoverTracks(root).map((s) => s.namespace), ['alpha', 'zeta']);
});

test('no track', () => {
  const root = repository({ deps: { 'left-pad': '1' }, installed: { 'left-pad': { name: 'left-pad' } } });
  assert.deepEqual(discoverTracks(root), []);
});

test('a non-object ontrack key is not a track', () => {
  const root = repository({ deps: { odd: '1' }, installed: { odd: { name: 'odd', ontrack: 'yes' } } });
  assert.deepEqual(discoverTracks(root), []);
});

test('alias different from the package name', () => {
  const root = repository({
    deps: { platform: 'git+https://example.com/adr-catalog.git' },
    installed: { platform: track('adr-catalog', { namespace: 'catalog', adr: 'docs/adr' }) },
  });
  const [s] = discoverTracks(root);
  assert.equal(s.namespace, 'platform');
  assert.equal(s.declaredNamespace, 'catalog');
  assert.equal(s.packageName, 'adr-catalog');
});

test('a track without declared namespace', () => {
  const root = repository({ deps: { platform: '1' }, installed: { platform: track('platform', { adr: 'adr' }) } });
  assert.equal(discoverTracks(root)[0].declaredNamespace, null);
});

test('scoped alias is rejected', () => {
  const root = repository({ deps: { '@acme/rules': '1' }, installed: { '@acme/rules': track('@acme/rules') } });
  assert.throws(() => discoverTracks(root), /@acme\/rules.*unscoped alias/);
});

test('the alias local is rejected', () => {
  const root = repository({ deps: { local: '1' }, installed: { local: track('adr-catalog') } });
  assert.throws(() => discoverTracks(root), /"local".*another alias/);
});

test('adr path escaping the package is rejected', () => {
  const root = repository({ deps: { platform: '1' }, installed: { platform: track('platform', { adr: '../../etc' }) } });
  assert.throws(() => discoverTracks(root), /platform.*\.\.\/\.\.\/etc/);
});

test('missing adr is rejected', () => {
  const root = repository({ deps: { platform: '1' }, installed: { platform: track('platform', { namespace: 'x' }) } });
  assert.throws(() => discoverTracks(root), /platform.*"adr"/);
});

test('dependency not installed', () => {
  const root = repository({ deps: { platform: '1' } });
  assert.throws(() => discoverTracks(root), /platform.*npm install/);
});

test('no package.json', () => {
  const root = repository({ manifest: false });
  assert.throws(() => discoverTracks(root), {
    message: `cannot read ${path.join(root, 'package.json')}; run ontrack from the root of an npm project, or create one there with \`npm init -y\``,
  });
});

test('dependencies that are not a string map make the manifest unreadable', () => {
  const root = repository({ manifest: false });
  const manifest = path.join(root, 'package.json');
  writeFileSync(manifest, JSON.stringify({ name: 'repository', dependencies: ['platform'] }));
  assert.throws(() => discoverTracks(root), { message: `cannot read ${manifest}: "dependencies" must map names to versions` });
});

test('a manifest that is not JSON says so, with the parser\'s reason', () => {
  const root = repository({ manifest: false });
  const manifest = path.join(root, 'package.json');
  writeFileSync(manifest, '{bad');
  assert.throws(() => discoverTracks(root), (err: Error) => err.message.startsWith(`cannot read ${manifest}: it is not valid JSON (`));
});

test('an installed manifest without a name is rejected', () => {
  const root = repository({ deps: { platform: '1' }, installed: { platform: { ontrack: { adr: 'docs/adr' } } } });
  assert.throws(() => discoverTracks(root), /dependency "platform".*"name"/);
});

test('a namespace that is not a string is undeclared', () => {
  const root = repository({ deps: { platform: '1' }, installed: { platform: { name: 'platform', ontrack: { adr: 'docs/adr', namespace: 3 } } } });
  assert.equal(discoverTracks(root)[0].declaredNamespace, null);
});

// "Visibility of a track" and "Visibility of the repository"

test('visibility: a track declares public or private; any other value is undeclared', () => {
  const root = repository({
    deps: { a: '1', b: '1', c: '1' },
    installed: {
      a: track('a', { adr: 'adr', visibility: 'private' }),
      b: track('b', { adr: 'adr', visibility: 'public' }),
      c: track('c', { adr: 'adr', visibility: 'internal' }),
    },
  });
  assert.deepEqual(discoverTracks(root).map((t) => t.visibility), ['private', 'public', null]);
});

test('visibility: the repository declares its own in its package.json, never guessed', () => {
  assert.equal(repositoryVisibility(repository({ ontrack: { visibility: 'public' } })), 'public');
  assert.equal(repositoryVisibility(repository({ ontrack: { visibility: 'private' } })), 'private');
  assert.equal(repositoryVisibility(repository({ ontrack: { visibility: 'secret' } })), null);
  assert.equal(repositoryVisibility(repository({ ontrack: 'public' })), null);
  assert.equal(repositoryVisibility(repository()), null);
  assert.equal(repositoryVisibility(repository({ manifest: false })), null);
});

test('visibility: the repository\'s own ontrack key does not make it a track of itself', () => {
  const root = repository({ ontrack: { adr: 'adr', visibility: 'public' } });
  assert.deepEqual(discoverTracks(root), []);
});

test('import: an entry for the alias makes the track on-demand, the others import everything', () => {
  const root = repository({
    deps: { a: '1', b: '1' },
    installed: { a: track('a'), b: track('b') },
    ontrack: { visibility: 'public', import: { b: {} } },
  });
  assert.deepEqual(discoverTracks(root).map((t) => [t.namespace, t.onDemand]), [['a', false], ['b', true]]);
  assert.equal(repositoryVisibility(root), 'public');
});

test('import: an entry of the wrong shape is an error that shows the right one', () => {
  const fails = (entries: unknown, message: RegExp) =>
    assert.throws(() => discoverTracks(repository({ deps: { a: '1' }, installed: { a: track('a') }, ontrack: { import: entries } })), { code: 'E114', message });
  for (const entries of [['a'], 'a', null, true]) fails(entries, /"ontrack\.import" must map aliases of installed tracks to objects, such as "import": \{ "<alias>": \{\} \}$/);
  for (const entry of [true, null, [], 'all']) fails({ a: entry }, /"ontrack\.import\.a" must be an object, such as "import": \{ "a": \{\} \}$/);
  fails({ a: { domain: [] } }, /"ontrack\.import\.a" has an unknown key "domain"; "domains" is the only one it takes$/);
  for (const domains of ['quality', null, [1], ['']]) fails({ a: { domains } }, /"ontrack\.import\.a\.domains" must be a list of domain names, such as "import": \{ "a": \{ "domains": \["<domain>"\] \} \}$/);
});

test('import: an alias that is no installed track is an error that names the tracks', () => {
  const at = (installed: Record<string, unknown>) =>
    repository({ deps: Object.fromEntries(Object.keys(installed).map((a) => [a, '1'])), installed, ontrack: { import: { plattform: {} } } });
  assert.throws(() => discoverTracks(at({ platform: track('platform'), acme: track('acme'), plattform: { name: 'not-a-track' } })), {
    code: 'E115',
    message: /"ontrack\.import" names "plattform", which is not an installed track; use one of acme, platform, or remove the entry$/,
  });
  assert.throws(() => discoverTracks(at({})), { code: 'E115', message: /not an installed track; none is installed: install it under that alias, or remove the entry$/ });
});
