import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  adrFrontmatter,
  ontrackJsonSchema,
  ontrackKey,
  repositoryJsonSchema,
  repositoryManifest,
  trackManifest,
} from '../src/schemas.ts';

const { revision, title } = adrFrontmatter.shape;

test('repositoryManifest: both maps are optional, other keys are kept', () => {
  assert.deepEqual(repositoryManifest.parse({ name: 'p' }), { name: 'p' });
  assert.deepEqual(repositoryManifest.parse({ dependencies: { a: '^1' } }).dependencies, { a: '^1' });
});

test('repositoryManifest: a dependency map must map strings to strings', () => {
  assert.equal(repositoryManifest.safeParse({ dependencies: ['a'] }).success, false);
  assert.equal(repositoryManifest.safeParse({ devDependencies: { a: 1 } }).success, false);
  assert.equal(repositoryManifest.safeParse(null).success, false);
});

test('trackManifest: name is required, ontrack is left unparsed', () => {
  assert.deepEqual(trackManifest.parse({ name: 's', ontrack: 3 }), { name: 's', ontrack: 3 });
  assert.deepEqual(trackManifest.parse({ name: 's' }), { name: 's' });
  assert.equal(trackManifest.safeParse({ ontrack: {} }).success, false);
});

test('ontrackKey: adr is a required string', () => {
  assert.equal(ontrackKey.safeParse({}).success, false);
  const refused = ontrackKey.safeParse({ adr: 1 });
  assert.deepEqual(refused.error?.issues[0].path, ['adr']);
});

test('ontrackKey: only an object is a key at all', () => {
  for (const value of [undefined, null, 'docs/adr', ['docs/adr']]) {
    assert.deepEqual(ontrackKey.safeParse(value).error?.issues[0].path, []);
  }
});

test('ontrackKey: a namespace that is not a string is undeclared', () => {
  assert.equal(ontrackKey.parse({ adr: 'a', namespace: 'n' }).namespace, 'n');
  assert.equal(ontrackKey.parse({ adr: 'a', namespace: null }).namespace, undefined);
  assert.equal(ontrackKey.parse({ adr: 'a' }).namespace, undefined);
});

test('ontrackKey: unknown keys are kept', () => {
  assert.deepEqual(ontrackKey.parse({ adr: 'a', later: true }), { adr: 'a', later: true });
});

test('adrFrontmatter: revision is a string of digits', () => {
  assert.equal(revision.parse('3'), 3);
  assert.equal(revision.parse('0'), 0);
  for (const value of ['1.5', '-1', 'abc', '']) assert.equal(revision.safeParse(value).success, false);
});

test('adrFrontmatter: title loses its quotes and may not be empty', () => {
  assert.equal(title.parse('Use PostgreSQL'), 'Use PostgreSQL');
  assert.equal(title.parse('"Use: PostgreSQL"'), 'Use: PostgreSQL');
  assert.equal(title.parse("'Use PostgreSQL'"), 'Use PostgreSQL');
  for (const value of ['', '""', '"  "']) assert.equal(title.safeParse(value).success, false);
});

test('ontrackJsonSchema: the published file is the one derived from the model', () => {
  const published = JSON.parse(
    readFileSync(new URL('../schema/ontrack.schema.json', import.meta.url), 'utf8'),
  );
  assert.deepEqual(
    published,
    ontrackJsonSchema(),
    'schema/ontrack.schema.json is out of date: run `npm run schema`',
  );
});

test('ontrackJsonSchema: constrains the ontrack property of a package.json, and nothing else', () => {
  const schema = ontrackJsonSchema() as any;
  assert.equal(schema.type, 'object');
  assert.equal(schema.required, undefined);
  assert.notEqual(schema.additionalProperties, false);
  assert.deepEqual(Object.keys(schema.properties), ['ontrack']);

  const key = schema.properties.ontrack;
  assert.deepEqual(key.required, ['adr']);
  assert.equal(key.properties.adr.type, 'string');
  assert.equal(key.properties.namespace.type, 'string');
  assert.deepEqual(key.properties.visibility.enum, ['public', 'private']);
  assert.notEqual(key.additionalProperties, false);
  assert.match(key.description, /inside the package/);
});

test('ontrackJsonSchema: calls the package a track', () => {
  const text = JSON.stringify(ontrackJsonSchema());
  const words = text.replaceAll("ontrack", "");
  assert.match(words, /track/);
  assert.doesNotMatch(words, /source/i);
});

test('adrFrontmatter: adr, status, check and each supersedes entry lose a comment and quotes, and may not be empty', () => {
  const { adr, status, check, supersedes } = adrFrontmatter.shape;
  for (const model of [adr, status, check, supersedes.element]) {
    assert.equal(model.parse(' "a #b" # why'), '"a');
    assert.equal(model.parse(" 'a' # why"), 'a');
    assert.equal(model.parse('a#b'), 'a#b');
    for (const raw of ['', '""', ' # why']) assert.equal(model.safeParse(raw).success, false);
  }
});

test('adrFrontmatter: an instruction loses its quotes and keeps its #', () => {
  const { element } = adrFrontmatter.shape.instructions;
  assert.equal(element.parse(' "See #12 first." '), 'See #12 first.');
  assert.equal(element.safeParse(' ').success, false);
});

test('repositoryJsonSchema: the published file is the one derived from the model', () => {
  const published = JSON.parse(readFileSync(new URL('../schema/repository.schema.json', import.meta.url), 'utf8'));
  assert.deepEqual(published, repositoryJsonSchema(), 'schema/repository.schema.json is out of date: run `npm run schema`');
});

test('repositoryJsonSchema: describes visibility and the on-demand entries, and requires neither', () => {
  const key = (repositoryJsonSchema() as any).properties.ontrack;
  assert.equal(key.required, undefined);
  assert.notEqual(key.additionalProperties, false);
  assert.deepEqual(key.properties.visibility.enum, ['public', 'private']);
  assert.equal(key.properties.import.type, 'object');
  assert.equal(key.properties.import.additionalProperties.type, 'object');
  assert.equal(key.properties.import.additionalProperties.additionalProperties, false);
});
