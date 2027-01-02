import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { main } from '../src/cli.ts';
import { documents, schemaOf } from '../src/documents.ts';
import { formatDecide } from '../src/decide.ts';
import { formatSuggest, NO_RULES, suggestInputs, visibilityRequest } from '../src/suggest.ts';
import { importReminder } from '../src/import-note.ts';
import { tracksPlan } from '../src/review.ts';
import { EXIT_NOTE } from '../src/instructions.ts';
import { adr, cleanup, makeRepository, makeTree } from './helpers/repository.ts';

after(cleanup);

async function suggest(root: string, ...args: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(['suggest', ...args], io);
  return { code, stdout, stderr };
}

function snapshot(dir: string, base = dir): [string, string][] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? snapshot(full, base) : [[path.relative(base, full), readFileSync(full, 'utf8')]];
  });
}

// The example of the prompt fixture: one ADR here, one to import.
const example = () =>
  makeRepository({
    tracks: { platform: { 'ADR-0006-commits.md': adr(1, 'proposed', 'Commits') } },
    local: { 'docs/adr/local/ADR-0001-release.md': adr(undefined, 'accepted', 'Release') },
  });

test('suggest: writes nothing and exits with 2', async () => {
  const root = example();
  const before = snapshot(root);
  const r = await suggest(root);
  assert.equal(r.code, 2);
  assert.equal(r.stderr, '');
  assert.deepEqual(snapshot(root), before);
});

test('suggest: lists the ADRs here, with their status, and those to import', async () => {
  const { stdout } = await suggest(example());
  assert.ok(stdout.includes('- `docs/adr/local/ADR-0001-release.md` (Release), accepted\n'));
  assert.ok(stdout.includes('Its tracks would import these ADRs:\n\n- `docs/adr/platform/ADR-0006-commits.md` (Commits)\n'));
});

test('suggest: no package.json and no docs/adr/ still prints the prompt, with one line per empty list', async () => {
  const r = await suggest(makeTree({}));
  assert.equal(r.code, 2);
  assert.equal(r.stderr, '');
  assert.ok(r.stdout.includes('The repository holds no ADR.\n'));
  assert.ok(r.stdout.includes('Its tracks would import no ADR.\n'));
  // No ADR at all: no line on the decisions they cover, and the format to use.
  assert.ok(r.stdout.includes(`Its tracks would import no ADR.\n\n${NO_RULES}\n\n1. `), r.stdout);
  assert.doesNotMatch(r.stdout, /one of them covers/);
});

test('suggest: with no ADR here, the prompt gives the format ontrack reads; with one, it does not', () => {
  assert.match(NO_RULES, /`ADR-NNNN-<slug>\.md`/);
  assert.match(NO_RULES, /file-formats\/the-frontmatter-of-an-adr\//);
  assert.match(NO_RULES, /find-a-track\//);
  const fresh = [{ path: 'docs/adr/platform/ADR-0006-commits.md', title: 'Commits' }];
  assert.ok(formatSuggest([], fresh).includes(`do not record it again.\n\n${NO_RULES}\n\n1. `));
  const { held } = suggestInputs(makeTree({ 'docs/adr/local/ADR-0001-a.md': '---\nadr: ADR-0001\nstatus: proposed\n---\n\nBody.\n' }));
  assert.equal(held.length, 1);
  assert.ok(!formatSuggest(held, []).includes(NO_RULES));
});

test('suggest: one list empty keeps the line on the decisions covered', () => {
  const root = makeTree({ 'docs/adr/local/ADR-0001-a.md': '---\nadr: ADR-0001\nstatus: accepted\n---\n\nBody.\n' });
  const { held, fresh } = suggestInputs(root);
  assert.match(formatSuggest(held, fresh), /Its tracks would import no ADR\.\n\nA decision one of them covers/);
});

test('suggest: an ADR with neither title nor status is named by its path', () => {
  const root = makeTree({ 'docs/adr/local/ADR-0001-a.md': '---\nadr: ADR-0001\n---\n\nBody.\n' });
  const { held, fresh } = suggestInputs(root);
  assert.ok(formatSuggest(held, fresh).includes('- `docs/adr/local/ADR-0001-a.md`, no status\n'));
});

test('suggest: the prompt asks for agreement, at most five candidates with evidence, and sends covered ones to review', async () => {
  const root = example();
  const { stdout } = await suggest(root);
  assert.match(stdout, /Write nothing until the user agrees/);
  assert.match(stdout, /`AskUserQuestion`/);
  assert.match(stdout, /at most five candidates/);
  assert.match(stdout, /the alternative it rules out, the traits that state it/);
  assert.match(stdout, /say that `npx -p @trivoallan\/ontrack ontrack review` rules it/);
  assert.match(stdout, /`status: accepted`, `supersedes: \[\]`, its title under `title:`, which AGENTS.md and `check` show as written, its traits under `traits:`/);
  assert.match(stdout, /design notes and change proposals, archived ones included/);
  assert.match(stdout, /or holds no review comment, say so in one line/);
  assert.match(stdout, /An ADR that only mentions a fact in passing does not cover it/);
  assert.match(stdout, /Merge into one the candidates a single decision explains/);
  assert.match(stdout, /the highest number ever used in that directory, by a file there or one the git history shows deleted/);
  assert.match(stdout, /keys under a top-level key that no ADR in force uses/);
  assert.match(stdout, /when the user names a track that decides the subject, the keys that track uses for it/);
  assert.match(stdout, /Write it in the language the rules in force give the documentation, or else in the language of the user's request\./);
  assert.match(stdout, /an ADR with neither traits nor `instructions:` does not reach it/);
  assert.ok(stdout.endsWith(`Then run \`npx -p @trivoallan/ontrack ontrack apply\` to update AGENTS.md: an ADR with neither traits nor \`instructions:\` does not reach it.\n${importReminder(tracksPlan(root)).replaceAll('npx ontrack', 'npx -p @trivoallan/ontrack ontrack')}\n${EXIT_NOTE}\n`));
});

test('suggest: the prompt is its fixture, byte for byte', () => {
  const { held, fresh } = suggestInputs(example());
  assert.equal(formatSuggest(held, fresh), readFileSync(new URL('fixtures/suggest/prompt.txt', import.meta.url), 'utf8'));
});

test('suggest --json: the ADRs here, those to import, and the prompt of the text form', async () => {
  const root = example();
  const r = await suggest(root, '--json');
  assert.equal(r.code, 2);
  const doc = JSON.parse(r.stdout);
  assert.deepEqual(doc, {
    $schema: schemaOf('suggest'),
    adrs: [{ ref: 'local/ADR-0001-release', title: 'Release', status: 'accepted', path: 'docs/adr/local/ADR-0001-release.md' }],
    new: [{ path: 'docs/adr/platform/ADR-0006-commits.md', title: 'Commits' }],
    prompt: (await suggest(root)).stdout,
  });
  documents.suggest.model.parse(doc);
});

// "Visibility to declare"

/** Track `platform` declared `track`, one more track `b` declared `other`; the repository declares `repository` (undefined: nothing). */
function visible(track: string | undefined, repository: string | undefined, other?: string) {
  const root = makeRepository({
    tracks: { platform: { 'A.md': adr(1, 'accepted') }, ...(other ? { b: { 'B.md': adr(1, 'accepted') } } : {}) },
  });
  const set = (file: string, patch: (json: Record<string, unknown>) => void) => {
    const json = JSON.parse(readFileSync(`${root}/${file}`, 'utf8'));
    patch(json);
    writeFileSync(`${root}/${file}`, JSON.stringify(json));
  };
  if (track !== undefined) set('node_modules/platform/package.json', (j) => { (j.ontrack as Record<string, unknown>).visibility = track; });
  if (other !== undefined) set('node_modules/b/package.json', (j) => { (j.ontrack as Record<string, unknown>).visibility = other; });
  if (repository !== undefined) set('package.json', (j) => { j.ontrack = { visibility: repository }; });
  return root;
}

test('suggest: a private track and no declared visibility ask the agent to propose one, before the steps', async () => {
  const root = visible('private', undefined);
  const before = snapshot(root);
  const r = await suggest(root);
  assert.equal(r.code, 2);
  assert.deepEqual(snapshot(root), before);
  const request = visibilityRequest(['platform']);
  assert.ok(request.startsWith('The track `platform` declares itself private'));
  assert.match(request, /Write it only when the user agrees/);
  assert.match(request, /"visibility": "public"/);
  const canonical = (t: string) => t.replaceAll('npx ontrack', 'npx -p @trivoallan/ontrack ontrack');
  assert.ok(r.stdout.includes(canonical(`do not record it again.\n\n${NO_RULES}\n\n${request}\n\n1. `)), r.stdout);
});

test('suggest: no visibility request for a declared repository, or a track that is not private', async () => {
  for (const [track, repository] of [['private', 'public'], ['private', 'private'], ['public', undefined], [undefined, undefined]]) {
    const { stdout } = await suggest(visible(track, repository));
    assert.doesNotMatch(stdout, /declares itself private/, `${track} ${repository}`);
  }
});

test('suggest: several private tracks are named in one request, in alias order', async () => {
  const { stdout } = await suggest(visible('private', undefined, 'private'));
  assert.ok(stdout.includes('The tracks `b`, `platform` declare themselves private'), stdout);
});

test('suggest --json: the prompt carries the visibility request', async () => {
  const { stdout } = await suggest(visible('private', undefined), '--json');
  assert.match(JSON.parse(stdout).prompt, /declares itself private/);
});

test('suggest: the visibility paragraph is its fixture', () => {
  assert.equal(`${visibilityRequest(['platform'])}\n`, readFileSync(new URL('fixtures/suggest/visibility.txt', import.meta.url), 'utf8'));
});

test('suggest: the format paragraph is its fixture', () => {
  assert.equal(`${NO_RULES}\n`, readFileSync(new URL('fixtures/suggest/no-adr.txt', import.meta.url), 'utf8'));
});

test('decide, review, suggest: the exit note matches each commands reference page', () => {
  for (const page of ['decide', 'review', 'suggest']) {
    const reference = readFileSync(new URL(`../docs/commands/${page}.md`, import.meta.url), 'utf8');
    assert.ok(reference.includes(`~~~\n${EXIT_NOTE}\n~~~`), page);
  }
});

test('suggest, decide: with no ADR here, steps 1 and 7 refer to the format above, not to rules', () => {
  const none = { suggest: formatSuggest([], []), decide: formatDecide([], []) };
  for (const [name, text] of Object.entries(none)) {
    assert.ok(text.includes('1. Read AGENTS.md when there is one, and the format above. Write nothing yet.\n'), name);
    assert.ok(text.includes('write the new ADR in `docs/adr/local/`, in the format above, with'), name);
    assert.doesNotMatch(text, /rules prescribe|rules of this repository/, name);
  }
  const { held } = suggestInputs(makeTree({ 'docs/adr/local/ADR-0001-a.md': '---\nadr: ADR-0001\nstatus: accepted\n---\n\nBody.\n' }));
  for (const text of [formatSuggest(held, []), formatDecide(held, [])]) {
    assert.match(text, /1\. Read the rules of this repository on recording decisions/);
    assert.match(text, /in the format the repository's rules prescribe/);
  }
});

test('suggest: the slug has only the letters a to z, digits and hyphens, and the body is named', () => {
  assert.match(NO_RULES, /accents dropped, with only the letters a to z, digits and hyphens/);
  assert.match(NO_RULES, /the context, the decision and the alternative it rules out, and its consequences/);
});

test('suggest, decide: the format names the frontmatter keys inline, and an ADR with no check is fine', () => {
  assert.match(NO_RULES, /`check` \(one shell command on one line\) and `instructions` \(a list of sentences for coding agents\)/);
  for (const text of [formatSuggest([], []), formatDecide([], [])]) {
    assert.match(text, /without one, `npx ontrack check` lists the ADR as unchecked, which is fine/);
  }
});

test('suggest, decide: a check verifies the decision from now on, and history that fails it goes to the user (#356)', () => {
  for (const text of [formatSuggest([], []), formatDecide([], [])]) {
    const step5 = text.split('\n').find((line) => line.startsWith('5. ')) ?? '';
    assert.ok(step5.includes('A check verifies the decision from now on'));
    assert.match(step5, /let the user choose to fix them, narrow the check, or record none; never pin a commit hash in it\./);
  }
});
