import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  formatCarried,
  formatImport,
  formatReread,
  formatReview,
  formatRevision,
  formatRevisions,
  formatSequence,
  formatSupersession,
  newAdrs,
  pendingAdrs,
  rereads,
  revisedAdrs,
  selectAdr,
  tracksPlan,
} from '../src/review.ts';
import { importReminder } from '../src/import-note.ts';
import { main } from '../src/cli.ts';
import { buildPlan } from '../src/plan.ts';
import { reviewDocument } from '../src/documents.ts';
import { CHECK_SCOPE, NUMBERING, TRAIT_KEYS, writeAdr } from '../src/new-adr.ts';
import type { Adr } from '../src/instructions.ts';
import { readAdrs, supersededBy, supersedingInForce, withExitNote } from '../src/instructions.ts';
import { cleanup, declare, makeRepository, makeTree } from './helpers/repository.ts';

after(cleanup);

// Every command ontrack prints names the package (trivoallan/ontrack#344).
const canonical = (text: string) => text.replaceAll('npx ontrack', 'npx -p @trivoallan/ontrack ontrack');

/** An ADR with the given frontmatter lines and, unless null, a `# title` heading. */
const adr = (title: string | null, ...frontmatter: string[]) =>
  ['---', ...frontmatter, '---', '', ...(title === null ? [] : [`# ${title}`, '']), 'Body.', ''].join('\n');

const COMMITS = 'docs/adr/trivoallan/ADR-0006-commits.md';
const LOCALIZATION = 'docs/adr/trivoallan/ADR-0002-localization.md';
const RECORD = 'docs/adr/trivoallan/ADR-0001-record-architecture-decisions.md';
const RELEASE = 'docs/adr/local/ADR-0020-release.md';

const tree = () =>
  makeTree({
    [RECORD]: adr('Record architecture decisions', 'adr: ADR-0001', 'status: accepted'),
    [LOCALIZATION]: adr('Localization', 'adr: ADR-0002', 'status: proposed'),
    [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: proposed'),
  });

async function review(root: string, ...args: string[]) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd: () => root,
    stdout: { write: (s: string) => { stdout += s; } },
    stderr: { write: (s: string) => { stderr += s; } },
  };
  const code = await main(['review', ...args], io);
  return { code, stdout, stderr };
}

function snapshot(dir: string, base = dir): [string, string][] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? snapshot(full, base) : [[path.relative(base, full), readFileSync(full, 'utf8')]];
  });
}

const refs = (adrs: Adr[]) => adrs.map((a) => a.ref);

// Every pending ADR

test('pending: reference order, local before a namespace', () => {
  const root = makeTree({
    [RELEASE]: adr('Release', 'status: proposed'),
    [LOCALIZATION]: adr('Localization', 'status: proposed'),
    [COMMITS]: adr('Commits', 'status: proposed'),
  });
  assert.deepEqual(refs(pendingAdrs(root)), [
    'local/ADR-0020-release',
    'trivoallan/ADR-0002-localization',
    'trivoallan/ADR-0006-commits',
  ]);
});

test('pending: decided ADRs are skipped', () => {
  assert.deepEqual(refs(pendingAdrs(tree())), ['trivoallan/ADR-0002-localization', 'trivoallan/ADR-0006-commits']);
});

test('pending: nothing pending, or no docs/adr/, gives none', () => {
  assert.deepEqual(pendingAdrs(makeTree({ [RECORD]: adr('R', 'status: accepted'), [COMMITS]: adr('C', 'status: rejected') })), []);
  assert.deepEqual(pendingAdrs(makeTree({ 'README.md': '' })), []);
});

test('a conflict between decided ADRs does not stop the review', () => {
  const decided = (title: string) => adr(title, 'status: accepted', 'traits:', '  commits:', '    tool: commitlint');
  const root = makeTree({
    [COMMITS]: decided('Commits'),
    'docs/adr/ADR-0012-commits.md': decided('Commits again'),
    [LOCALIZATION]: adr('Localization', 'status: proposed'),
  });
  assert.deepEqual(refs(pendingAdrs(root)), ['trivoallan/ADR-0002-localization']);
});

// From "ADR named by the argument" to "Prompt for a named ADR"

for (const name of ['trivoallan/ADR-0006-commits', 'ADR-0006', 'ADR-0006-commits']) {
  test(`named: ${name}`, () => {
    assert.equal(selectAdr(tree(), name).ref, 'trivoallan/ADR-0006-commits');
  });
}

test('named: an ADR with an accented title, under the slug decide asks for', () => {
  const file = 'docs/adr/local/ADR-0001-la-documentation-est-redigee-en-francais.md';
  const root = makeTree({ [file]: adr('La documentation est rédigée en français', 'adr: ADR-0001', 'status: accepted') });
  for (const name of ['ADR-0001', 'ADR-0001-la-documentation-est-redigee-en-francais', 'local/ADR-0001-la-documentation-est-redigee-en-francais']) {
    assert.equal(selectAdr(root, name).path, file);
  }
  assert.throws(() => selectAdr(root, 'ADR-0001-la-documentation-est-rédigée-en-français'), /did you mean local\/ADR-0001-la-documentation-est-redigee-en-francais\?/);
});

test('named: unknown', () => {
  assert.throws(() => selectAdr(tree(), 'ADR-0099'), /ADR-0099/);
  assert.throws(() => selectAdr(tree(), 'local/ADR-0006-commits'), /local\/ADR-0006-commits/);
});

test('named: ambiguous lists both references', () => {
  const root = makeTree({
    'docs/adr/ADR-0006-release.md': adr('Release', 'adr: ADR-0006', 'status: proposed'),
    [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: proposed'),
  });
  assert.throws(
    () => selectAdr(root, 'ADR-0006'),
    (err) => err instanceof Error && err.message.includes('local/ADR-0006-release') && err.message.includes('trivoallan/ADR-0006-commits'),
  );
});

test('named: an accepted ADR in force is selected', () => {
  assert.equal(selectAdr(tree(), 'ADR-0001').ref, 'trivoallan/ADR-0001-record-architecture-decisions');
});

test('named: already superseded names both, unless the superseding ADR is only proposed', () => {
  const files = (status: string) => ({
    [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: accepted'),
    'docs/adr/ADR-0001-commits.md': adr('Own commits', `status: ${status}`, 'supersedes: [trivoallan/ADR-0006]'),
  });
  assert.throws(
    () => selectAdr(makeTree(files('accepted')), 'ADR-0006'),
    /trivoallan\/ADR-0006-commits is already superseded by local\/ADR-0001-commits/,
  );
  assert.equal(selectAdr(makeTree(files('proposed')), 'ADR-0006').ref, 'trivoallan/ADR-0006-commits');
});

test('named: rejected, or without a status', () => {
  const rejected = makeTree({ [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: rejected') });
  assert.throws(() => selectAdr(rejected, 'ADR-0006'), /trivoallan\/ADR-0006-commits is rejected/);
  const root = makeTree({ [COMMITS]: adr('Commits', 'adr: ADR-0006') });
  assert.throws(() => selectAdr(root, 'ADR-0006'), /without a status/);
});

test('named: a trait conflict does not stop a supersession', () => {
  const decided = (title: string) => adr(title, 'status: accepted', 'traits:', '  commits:', '    tool: commitlint');
  const root = makeTree({ [COMMITS]: decided('Commits'), 'docs/adr/ADR-0012-commits.md': decided('Commits again') });
  assert.equal(selectAdr(root, 'ADR-0006-commits').ref, 'trivoallan/ADR-0006-commits');
});

// From "Prompt output" to "Existing tracking items"

test('prompt: names one ADR by path and title, and no other', () => {
  const out = formatReview(selectAdr(tree(), 'ADR-0006'));
  assert.ok(out.includes(`\`${COMMITS}\` (Commits).`));
  assert.ok(!out.includes(LOCALIZATION));
  assert.ok(!out.includes(RECORD));
});

test('prompt: agreement comes before writing, and apply closes it', () => {
  const out = formatReview(selectAdr(tree(), 'ADR-0002'));
  const stop = out.indexOf('Write nothing until the user agrees');
  assert.ok(stop > 0);
  assert.ok(stop < out.indexOf('set the status'));
  assert.ok(out.indexOf('set the status') < out.indexOf('npx ontrack apply'));
  assert.deepEqual(out.match(/^\d\./gm), ['1.', '2.', '3.', '4.', '5.', '6.', '7.']);
});

test('prompt: both forms start from the practice, and compare with the recommendation after', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const step = out.match(/^2\. .*$/m)?.[0] ?? '';
    assert.ok(step.startsWith('2. Start from what this repository does today'));
    assert.ok(step.includes('an absence is evidence too'));
    assert.ok(step.indexOf('an absence is evidence too') < step.indexOf('no practice of its own to read'));
    assert.ok(step.includes('not as the other `proposed` ADRs would make it'));
    assert.ok(step.indexOf('does today') < step.indexOf('compare with the recommendation'));
  }
});

test('prompt: both forms mark every value observed, absent or recommended, and present the mark', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const choose = out.match(/^4\. .*$/m)?.[0] ?? '';
    assert.ok(choose.includes('mark it `observed` when the repository does it today'));
    assert.ok(choose.includes('`absent` when it does not and the ruling would make it do so'));
    assert.ok(choose.includes('`recommended` when the repository has no practice to read and the value is the one the ADR recommends'));
    assert.ok(choose.includes('In a repository with a practice to read, a value it does not follow stays `absent`, even when the ADR recommends it.'));
    assert.ok(choose.includes('Where the ADR recommends no value, ask the user for it: nothing can be marked `recommended`.'));
    const present = out.match(/^6\. .*$/m)?.[0] ?? '';
    assert.ok(present.includes('one line per trait key with its value, marked observed, absent or recommended, and its evidence'));
  }
});

test('prompt: both forms take the recommendation in a repository with no practice to read', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const step = out.match(/^2\. .*$/m)?.[0] ?? '';
    assert.ok(step.includes('its files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote'));
    assert.ok(step.includes('say so in one line'));
    assert.ok(step.includes('an absence is not evidence, since nobody has decided yet'));
    assert.ok(step.includes('the recommendation is the value to propose'));
  }
});

test('prompt: both forms leave conditions and rejection to the user in a repository with no practice', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const condition = out.match(/^3\. .*$/m)?.[0] ?? '';
    assert.ok(condition.includes('In a repository with no practice to read'));
    assert.ok(condition.includes('the rulings already taken: cite the one that settles it, or else ask the user about the condition instead'));
    const reject = out.match(/^5\. .*$/m)?.[0] ?? '';
    assert.ok(reject.includes('In a repository with no practice to read, propose it only when the user says the convention will not apply'));
  }
});

test('prompt: both forms record recommended values in the ADR', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const write = out.match(/^7\. .*$/m)?.[0] ?? '';
    assert.ok(write.includes("when values are marked `recommended`, that they come from the track's recommendation, with no practice to observe"));
  }
});

test('prompt: every form that rules names both statuses, and where the reasons go', () => {
  const revised = revisedAdrs(stale());
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree())), formatRevision(revised[1]), formatRevisions(revised)]) {
    const present = out.match(/^6\. .*$/m)?.[0] ?? '';
    assert.ok(present.includes('the status, `accepted` when the convention applies here, with the recommended values or others, or `rejected` when it does not'));
    const write = out.match(/^7\. .*$/m)?.[0] ?? '';
    assert.ok(write.includes('at the end of its Decision section, without a new heading, the reason for a rejection or for every departure from the recommendation'));
  }
});

test('sequence: an adopted ADR says so in the same place as a ruled one', () => {
  assert.ok(formatSequence(pendingAdrs(tree())).includes('write in it, at the end of its Decision section, without a new heading, that its values were adopted'));
});

test('prompt: both forms say that apply keeps the ruling and plan does not report it', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    const write = out.match(/^7\. .*$/m)?.[0] ?? '';
    assert.ok(write.endsWith("Editing the ADR's file is how a ruling is recorded: `npx ontrack apply` keeps its status, its traits and its text, and `npx ontrack plan` does not report them as a change. When the ADR comes from a track, leave its `check:` and `instructions:` lines alone: `npx ontrack apply` writes the track's back."));
  }
});

test('command: after a ruling, plan counts the ADR as unchanged and apply leaves its file as ruled', async () => {
  const shipped = (status: string, tool: string, reason: string) =>
    ['---', 'adr: ADR-0006', `status: ${status}`, 'revision: 1', 'traits:', '  commits:', `    tool:${tool}`, '---', '', '# Commits', '', '## Decision', '', `Use commitlint.${reason}`, ''].join('\n');
  const ruled = shipped('accepted', ' none', '\n\nDeparture: one author.');
  const root = makeRepository({
    tracks: { trivoallan: { 'ADR-0006-commits.md': shipped('proposed', '', '') } },
    local: { [COMMITS]: ruled },
  });
  let out = '';
  const io = { cwd: () => root, stdout: { write: (s: string) => { out += s; } }, stderr: { write: () => {} } };
  await main(['plan'], io);
  assert.match(out, /1 unchanged/);
  assert.equal(await main(['apply'], io), 0);
  assert.equal(readFileSync(path.join(root, COMMITS), 'utf8'), ruled);
});

test('prompt: an own ADR sits in docs/adr/local/', () => {
  const root = makeTree({ [RELEASE]: adr('Release', 'status: proposed') });
  assert.ok(formatReview(selectAdr(root, 'ADR-0020-release')).includes(`\`${RELEASE}\``));
});

test('prompt: same text for every ADR, and an untitled ADR is named by its path', () => {
  const root = makeTree({
    [COMMITS]: adr('Commits', 'status: proposed'),
    [RELEASE]: ['---', 'status: proposed', '---', ''].join('\n'),
  });
  const a = selectAdr(root, 'ADR-0006-commits');
  const b = selectAdr(root, 'ADR-0020-release');
  const strip = (x: Adr) => formatReview(x).replace(x.path, '').replace(x.title ? ` (${x.title})` : '', '');
  assert.equal(strip(a), strip(b));
  assert.ok(formatReview({ ...b, title: '' }).includes(`\`${RELEASE}\`.`));
});

test('sequence: lists every ADR in order and holds the steps once', () => {
  const out = formatSequence(pendingAdrs(tree()));
  assert.ok(out.includes(`- \`${LOCALIZATION}\` (Localization)\n- \`${COMMITS}\` (Commits)\n`));
  assert.ok(out.includes('one at a time, in the order agreed with the user'));
  assert.deepEqual(out.match(/^\d\./gm), ['1.', '2.', '3.', '4.', '5.', '6.', '7.']);
  assert.ok(!out.includes(RECORD));
});

test('sequence: the next ADR comes after agreement and apply', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const stop = out.indexOf('Write nothing until the user agrees');
  const apply = out.indexOf('npx ontrack apply');
  assert.ok(stop > 0 && stop < apply);
  assert.ok(apply < out.indexOf('Then take the next ADR in the list'));
});

test('sequence: same steps as the single prompt, and a list of one', () => {
  const steps = (out: string) => out.slice(out.indexOf('1. '), out.indexOf('AGENTS.md.', out.indexOf('1. ')) + 10);
  const root = makeTree({ [LOCALIZATION]: adr('Localization', 'status: proposed') });
  const sequence = formatSequence(pendingAdrs(root));
  assert.equal(steps(sequence), steps(formatReview(selectAdr(root, 'ADR-0002-localization'))));
  assert.ok(sequence.includes('one at a time, in the order agreed with the user'));
});

test('sequence: rulings are optional, and check runs only the decided ADRs', () => {
  const out = formatSequence(pendingAdrs(tree()));
  assert.match(out, /None of them has to be ruled now: the repository works with them open, and `npx ontrack check` runs only the decided ADRs\./);
});

test('sequence: a survey in two groups, agreed before the first ruling, writing nothing', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const survey = out.indexOf('First, when the list holds more than one ADR, survey them');
  assert.ok(survey > 0 && survey < out.indexOf('1. '));
  assert.match(out, /survey them, writing nothing\./);
  assert.match(out, /For each ADR, take every value it asks for \(every key under `traits:`\) and look for a citation/);
  assert.match(out, /- `shows the value`: the citation states the value itself\./);
  assert.match(out, /- `next to it`: the citation shows something from which you would infer the value\./);
  assert.match(out, /An absence counts as a citation only when the thing, if it existed, would have to leave a file or a configuration in this repository, and none is there/);
  assert.match(out, /An absence does not count for a thing that could exist without leaving a trace in this repository, such as a dependency-update app, the provenance a registry records, a convention like the language of the documentation, or which agents contributors use: an ADR that rests on such an absence goes to the second group\./);
  assert.match(out, /A value read from the file tree also shows the value: the main language, counted from the source files listed by `git ls-files`\./);
  assert.match(out, /Put an ADR in the first group only when every one of its values has a citation labelled `shows the value`\. Put every other ADR in the second group, including one where a single value is held outside this repository or is inferred\./);
  assert.match(out, /Do not put an ADR in the first group on a `next to it` citation, however likely the value seems\. Do not leave a value you could not show without saying where it lives/);
  assert.match(out, /a heading per group with its number of ADRs, equal to the ADRs listed under it;\n- for the first group, one row per value: ADR, key, value, citation;\n- for the second group, one row per value you could not show, and no row for the values you could: ADR, key, where the value lives or "unknown", and any citation you have, with its label\./);
  assert.match(out, /Give a count only when it comes from a command you ran, and name the command\. Label each citation with exactly one of these two labels, word for word:/);
  assert.match(out, /A citation drawn from history alone, such as scopes read from past commits, is `next to it`\./);
  assert.match(out, /Then ask the user to agree to that order or give another, with a question tool such as `AskUserQuestion`/);
  assert.match(out, /ask the user to agree to that order or give another, with a question tool such as `AskUserQuestion`/);
});

test('sequence: an order by dependency, in place of the survey, in a repository with no practice to read', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const order = out.indexOf('When this repository has no practice of its own to read');
  const survey = out.indexOf('First, when the list holds more than one ADR, survey them');
  assert.ok(order > 0 && order < survey);
  const text = out.slice(order, survey);
  assert.match(text, /its files and history hold nothing beyond what setting up the repository, ontrack and its tracks wrote/);
  assert.match(text, /When the list holds a single ADR, go straight to its ruling\. Otherwise, do not survey them: read every ADR in the list/);
  assert.match(text, /An ADR depends on another when its recommendation, or a condition it states, rests on a value the other decides\./);
  assert.match(text, /Read the dependencies in the ADRs themselves/);
  assert.match(text, /When more than one ADR is left to rule, order them by dependency, writing nothing\. Put every ADR after those it depends on, the foundations first/);
  assert.match(text, /for each foundation, and for an ADR put first among those that depend on each other, why it comes first/);
  assert.match(text, /ask the user to agree to that order or give another, with a question tool such as `AskUserQuestion`/);
  assert.match(text, /In any other repository, adopt nothing from a list: rule every ADR one at a time, after surveying them as follows\.\n\n$/);
});

test('sequence: one list of unconditional recommendations, agreed before anything is written, in a repository with no practice to read', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const start = out.indexOf('When this repository has no practice of its own to read');
  const text = out.slice(start, out.indexOf('First, when the list holds more than one ADR, survey them'));
  const present = text.indexOf('Present the list of recommendations: one row per value, with the ADR, the key and the value.');
  const agree = text.indexOf('Write nothing until the user agrees to the list of recommendations.');
  const write = text.indexOf('Once the user agrees, write every ADR left in the list of recommendations');
  const order = text.indexOf('When more than one ADR is left to rule, order them by dependency');
  assert.ok(present > 0 && present < agree && agree < write && write < order);
  assert.match(text, /only when the ADR recommends exactly one value for every key under `traits:`, with no condition/);
  assert.match(text, /A key the ADR recommends to leave empty has a recommended value: empty\./);
  assert.match(text, /Leave out an ADR with a key that has no recommended value/);
  assert.match(text, /Leave out an ADR that names, anywhere in its text, a kind of repository it does not apply to or for which another value is better; a general note that any ADR can be rejected does not count\./);
  assert.match(text, /depends on an ADR already ruled, put it in only if that ruling supports the recommendation/);
  assert.match(text, /when there is one, present the list of recommendations again and ask again\./);
  assert.match(text, /The user can take any ADR out of it, to discuss it or to change a value: it is then ruled one at a time, like the rest\./);
  assert.match(text, /Take out with it every ADR of the list of recommendations that depends on it/);
  assert.match(text, /write in it, at the end of its Decision section, without a new heading, that its values were adopted from the track's recommendation/);
});

test('sequence: the order by dependency names no convention of a track', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const text = out.slice(out.indexOf('When this repository has no practice of its own to read'), out.indexOf('First, when the list'));
  assert.doesNotMatch(text, /ADR-\d|language|forge|tracker|release|commit/i);
});

test('sequence: skip and stop, then a summary, before the tracking items', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const skip = out.indexOf('the user can also skip the ADR: leave its file untouched');
  assert.ok(skip > out.indexOf('npx ontrack apply'));
  assert.match(out, /The user can stop the review at any time: then write nothing more for the open ADR\./);
  assert.match(out, /Do not start an ADR before the previous one is ruled or skipped\./);
  const summary = out.indexOf('When the list is done or the user stops, give a summary');
  assert.ok(skip < summary && summary < out.indexOf('Once the review ends'));
  assert.match(out, /the ADRs still `proposed`, with the group each belongs to if you surveyed them, and a sentence saying the repository works with them open\./);
});

test('sequence: in a repository with no practice to read, tracking items for the foundations first, the others on request', () => {
  const out = formatSequence(pendingAdrs(tree()));
  const start = out.indexOf('When you found no practice of its own to read in this repository');
  const tracking = out.indexOf('Once the review ends');
  assert.ok(start > out.indexOf('give a summary') && start < tracking);
  const text = out.slice(start, tracking);
  assert.match(text, /in this repository, take the tracking step below in two rounds/);
  const first = text.indexOf('First propose the items of the foundations only');
  const ask = text.indexOf('Then say how many other rulings are left without an item and, when there are any, ask the user whether to propose items for those too');
  const last = text.indexOf('End with a list, in your reply, of every ruling left without an item');
  assert.ok(first > 0 && first < ask && ask < last);
  assert.match(text, /whether ruled in the order by dependency, adopted from the list of recommendations or ruled in an earlier review\./);
  assert.match(text, /Propose those items only if the user asks for them\./);
  assert.match(text, /When no foundation has an item to propose, say so and go on to the next round\./);
  assert.match(text, /When it has you create nothing, give the whole list in your reply and leave out the rounds\. When you cannot list the existing items, keep the two rounds\./);
  assert.match(text, /In any other repository, take the tracking step as it stands\./);
});

test('named ADR: no survey, no skip, no summary', () => {
  const out = formatReview(selectAdr(tree(), 'ADR-0006'));
  for (const text of ['survey them', 'by dependency', 'list of recommendations', 'skip the ADR', 'give a summary', 'two rounds', 'None of them has to be ruled']) assert.ok(!out.includes(text), text);
});

test('prompt: both forms ask for agreement with a question tool when there is one', () => {
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))]) {
    assert.match(out, /question tool such as `AskUserQuestion` when you have one\. Write nothing/);
  }
});

test('prompt: both forms end with tracking items, proposed after the whole review', () => {
  const single = formatReview(selectAdr(tree(), 'ADR-0006'));
  const sequence = formatSequence(pendingAdrs(tree()));
  const tail = (out: string) => out.slice(out.indexOf('Once the review ends'));
  for (const out of [single, sequence]) {
    const at = out.indexOf('Once the review ends');
    assert.ok(at > out.indexOf('npx ontrack apply'));
    assert.match(tail(out), /propose a tracking item/);
    assert.match(tail(out), /`tracking\.tool`, in `tracking\.project`\) only the items the user agrees to/);
    assert.match(tail(out), /`tracking\.tool` is `none`, give the list in your reply and create nothing\.\n$/);
  }
  assert.ok(sequence.indexOf('Then take the next ADR in the list') < sequence.indexOf('Once the review ends'));
  assert.equal(tail(single), tail(sequence));
});

test('prompt: tracking items are labelled ontrack, titled by ruling, and checked for duplicates first', () => {
  const tail = (out: string) => out.slice(out.indexOf('Once the review ends'));
  for (const out of [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree()))].map(tail)) {
    const list = out.indexOf('list the items in that tracker that carry the label `ontrack`, open and closed');
    assert.ok(list > 0 && list < out.indexOf('propose a tracking item'));
    assert.match(out, /`\[trivoallan\/ADR-0015\] secrets\.guard`/);
    assert.match(out, /propose nothing for a ruling whose identifier starts the title of one of those items/);
    assert.match(out, /say in one line which closed items name a ruling this repository still does not follow/);
    assert.match(out, /When you cannot list the tracker's items, propose every ruling and say that duplicates were not checked/);
    assert.match(out, /its title starts with the ruling's identifier, as in `\[trivoallan\/ADR-0015\] secrets\.guard: install gitleaks`/);
    assert.match(out, /each with the label `ontrack`, creating the label first when the tracker requires it/);
  }
});

test('prompts: what stands in for a rejected convention is proposed as a local decision, as decide writes it', () => {
  const [, delivery] = revisedAdrs(stale());
  const prompts = [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree())), formatRevision(delivery), formatRevisions([delivery])];
  for (const out of prompts) {
    assert.match(out.match(/^5\. .*$/m)?.[0] ?? '', /say what stands in for it, or that nothing does, as described after these steps/);
    const from = out.indexOf('When you propose `rejected`, or the user chooses it');
    assert.ok(from > out.indexOf('\n7. ') && from < out.indexOf('Once the review ends'));
    const text = out.slice(from, out.indexOf('\n\n', from));
    assert.ok(text.includes('When nothing stands in for it, because the subject does not arise in this repository, say so and propose no local decision.'));
    assert.ok(text.includes('When an `accepted` ADR in force already decides what stands in, name that ADR in the proposed ruling and propose no second one.'));
    assert.ok(text.includes('present with the ruling a local decision to record'));
    for (const shared of [TRAIT_KEYS, NUMBERING, CHECK_SCOPE, writeAdr(false)]) assert.ok(text.includes(shared));
    assert.ok(text.includes('the user can agree to the rejection and decline the local decision'));
    assert.ok(text.includes('the rejected ADR refers to it by its reference'));
    assert.ok(text.indexOf('Ask about the rejection') < text.indexOf('write the new ADR'));
  }
  assert.ok(!formatSupersession(selectAdr(tree(), 'ADR-0001')).includes('stands in'));
});

test('prompt: every ruling says, before the agreement, whether its check is expected to fail', () => {
  const revised = revisedAdrs(stale());
  const forms = [
    formatReview(selectAdr(tree(), 'ADR-0006')),
    formatSequence(pendingAdrs(tree())),
    formatSupersession(selectAdr(tree(), 'ADR-0001')),
    formatRevision(revised[1]),
    formatRevisions(revised),
  ];
  for (const out of forms) {
    const step = out.split('\n').find((line) => /^\d\. Present the proposal|^\d\. Present the proposed ruling/.test(line)) ?? '';
    const expected = step.indexOf('this repository does not follow the ruling yet, also say whether that check is expected to fail once the ruling is written, and why.');
    assert.ok(expected > 0 && expected < step.indexOf('Write nothing until the user agrees'));
    const tail = out.slice(out.indexOf('Once the review ends'));
    assert.match(tail, /When that ADR's `check:` command fails until this repository follows the ruling, the item names that command too/);
  }
});

test('prompt: every form is its fixture, byte for byte', () => {
  const fixture = (name: string) => readFileSync(new URL(`fixtures/review/${name}.txt`, import.meta.url), 'utf8');
  assert.equal(formatReview(selectAdr(tree(), 'ADR-0006')), fixture('one-adr'));
  assert.equal(formatSequence(pendingAdrs(tree())), fixture('sequence'));
  assert.equal(formatSupersession(selectAdr(tree(), 'ADR-0001')), fixture('supersession'));
  const revised = revisedAdrs(stale());
  assert.equal(formatRevision(revised[1]), fixture('revision'));
  assert.equal(formatRevisions(revised), fixture('revisions'));
  assert.equal(formatReread(revisedAdrs(replaced())), fixture('reread'));
  const fresh = newAdrs(
    makeRepository({
      tracks: {
        platform: {
          'ADR-0015-observability.md': asked('Observability', 1),
          'ADR-0002-localization.md': asked('Localization', 1),
        },
      },
    }),
  );
  assert.equal(formatImport(fresh), fixture('import'));
});

// From "Supersession prompt output" to "Stable supersession text"

test('supersession: numbers the new ADR after every number used, deleted files included', () => {
  assert.match(formatSupersession(selectAdr(tree(), 'ADR-0001')), /the highest number ever used in that directory, by a file there or one the git history shows deleted/);
});

test('supersession: names one ADR by path, title and reference, and no other', () => {
  const out = formatSupersession(selectAdr(tree(), 'ADR-0001'));
  assert.ok(out.includes(`\`${RECORD}\` (Record architecture decisions).`));
  assert.ok(out.includes('`supersedes: [trivoallan/ADR-0001]`'));
  assert.ok(!out.includes(LOCALIZATION));
  assert.ok(!out.includes(COMMITS));
  assert.deepEqual(out.match(/^\d\./gm), ['1.', '2.', '3.', '4.', '5.', '6.']);
});

test('supersession: agreement comes before writing, and apply closes it', () => {
  const out = formatSupersession(selectAdr(tree(), 'ADR-0001'));
  const stop = out.indexOf('question tool such as `AskUserQuestion` when you have one. Write nothing until the user agrees');
  const write = out.indexOf('write the new ADR');
  assert.ok(stop > 0 && stop < write);
  assert.ok(write < out.indexOf('npx ontrack apply'));
});

test('supersession: no trait key left out, marking left to the repository rules', () => {
  const out = formatSupersession(selectAdr(tree(), 'ADR-0001'));
  assert.match(out, /Leave no key out: a key the new ADR omits is no longer decided/);
  assert.match(out, /`check:` command, propose to keep it, change it or drop it/);
  assert.match(out, /Mark the superseded ADR only as the repository's rules spell out; when they do not say what to write in it, leave its file untouched/);
  assert.ok(!out.includes('status: superseded'));
});

test('supersession: ends with the tracking items of the review prompt', () => {
  const tail = (out: string) => out.slice(out.indexOf('Once the review ends'));
  const out = formatSupersession(selectAdr(tree(), 'ADR-0001'));
  assert.ok(out.indexOf('Once the review ends') > out.indexOf('npx ontrack apply'));
  assert.equal(tail(out), tail(formatReview(selectAdr(tree(), 'ADR-0006'))));
});

test('supersession: same text for every ADR, an own ADR by its local reference', () => {
  const root = makeTree({
    [COMMITS]: adr('Commits', 'status: accepted'),
    [RELEASE]: ['---', 'status: accepted', '---', ''].join('\n'),
  });
  const a = selectAdr(root, 'ADR-0006-commits');
  const b = selectAdr(root, 'ADR-0020-release');
  const strip = (x: Adr) => formatSupersession(x).replace(x.path, '').replace(x.title ? ` (${x.title})` : '', '').replace(`${x.ns}/${x.id}`, '');
  assert.equal(strip(a), strip(b));
  assert.ok(formatSupersession(b).includes(`\`${RELEASE}\``));
  assert.ok(formatSupersession(b).includes('`supersedes: [local/ADR-0020-release]`'));
});

// Command

test('command: prints the sequence prompt, exits 2, leaves the tree unchanged', async () => {
  const root = tree();
  const before = snapshot(root);
  const r = await review(root);
  assert.equal(r.code, 2);
  assert.equal(r.stdout, canonical(withExitNote(formatSequence(pendingAdrs(root)))));
  assert.equal(r.stderr, '');
  assert.deepEqual(snapshot(root), before);
});

test('command: without ontrack installed, every command in the prompt names the package', async () => {
  const root = behind();
  rmSync(path.join(root, 'node_modules/.bin/ontrack'));
  const r = await review(root);
  assert.equal(r.code, 2);
  assert.equal(r.stdout, canonical(withExitNote(formatImport(newAdrs(root)))));
  assert.ok(r.stdout.includes('`npx -p @trivoallan/ontrack ontrack apply`') && r.stdout.includes('`npx -p @trivoallan/ontrack ontrack review`'));
  assert.doesNotMatch(r.stdout, /npx ontrack/);
});

test('command: a named ADR', async () => {
  const root = tree();
  const r = await review(root, 'ADR-0006');
  assert.equal(r.code, 2);
  assert.equal(r.stdout, canonical(withExitNote(formatReview(selectAdr(root, 'ADR-0006')))));
});

test('command: nothing to review exits 0 with an empty stdout', async () => {
  for (const root of [makeTree({ 'package.json': '{}', [RECORD]: adr('R', 'status: accepted') }), makeTree({ 'package.json': '{}' })]) {
    const r = await review(root);
    assert.equal(r.code, 0);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /no ADR is proposed or revised/);
  }
});

test('command: nothing to print and tracks that cannot be read is an error, not "nothing to review"', async () => {
  const root = makeTree({ [RECORD]: adr('R', 'status: accepted') });
  const r = await review(root);
  assert.equal(r.code, 1);
  assert.equal(r.stdout, '');
  assert.equal(r.stderr, `ontrack[E101]: cannot read ${path.join(root, 'package.json')}; run ontrack from the root of an npm project, or create one there with \`npm init -y\`\n`);
});

test('command: a proposed ADR gets its prompt without a package.json', async () => {
  const r = await review(makeTree({ [RECORD]: adr('R', 'status: proposed') }));
  assert.equal(r.code, 2);
  assert.notEqual(r.stdout, '');
});

test('command: an accepted name prints the supersession prompt, exits 2, leaves the tree unchanged', async () => {
  const root = tree();
  const before = snapshot(root);
  const r = await review(root, 'ADR-0001');
  assert.equal(r.code, 2);
  assert.equal(r.stdout, canonical(withExitNote(formatSupersession(selectAdr(root, 'ADR-0001')))));
  assert.equal(r.stderr, '');
  assert.deepEqual(snapshot(root), before);
});

test('command: a rejected name exits 1 with an empty stdout', async () => {
  const r = await review(makeTree({ [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: rejected') }), 'ADR-0006');
  assert.equal(r.code, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /rejected/);
});

// Revised ADRs

const DELIVERY = 'docs/adr/trivoallan/ADR-0012-delivery.md';
const asked = (title: string, revision: number, status = 'proposed') => adr(title, `status: ${status}`, `revision: ${revision}`);

/** A track asking two questions again, and one that never was ruled. */
const stale = (local: Record<string, string> = {}) =>
  makeRepository({
    tracks: {
      trivoallan: {
        'ADR-0001-record-architecture-decisions.md': asked('Record architecture decisions', 3),
        'ADR-0002-localization.md': asked('Localization', 2),
        'ADR-0012-delivery.md': `${asked('Delivery', 2)}\n**Revisions.**\n\n- Revision 2: a new key, \`delivery.release_notes\`.\n  Rule on it.\n`,
      },
    },
    local: {
      [RECORD]: asked('Record architecture decisions', 1, 'accepted'),
      [LOCALIZATION]: asked('Localization', 2, 'accepted'),
      [DELIVERY]: asked('Delivery', 1, 'rejected'),
      ...local,
    },
  });

test('revised: ruled ADRs behind their track, in reference order, with the track copy and both revisions', () => {
  assert.deepEqual(
    revisedAdrs(stale()).map(({ adr: a, notes, ...rest }) => ({ ref: a.ref, ...rest })),
    [
      { ref: 'trivoallan/ADR-0001-record-architecture-decisions', track: 'node_modules/trivoallan/adr/ADR-0001-record-architecture-decisions.md', from: 1, to: 3, by: [] },
      { ref: 'trivoallan/ADR-0012-delivery', track: 'node_modules/trivoallan/adr/ADR-0012-delivery.md', from: 1, to: 2, by: [] },
    ],
  );
});

test('revised: a proposed copy is left to the review prompt, and unreadable tracks give none', () => {
  const root = stale({ [DELIVERY]: asked('Delivery', 1) });
  assert.deepEqual(refs(revisedAdrs(root).map((r) => r.adr)), ['trivoallan/ADR-0001-record-architecture-decisions']);
  assert.deepEqual(revisedAdrs(makeTree({ [RECORD]: asked('R', 1, 'accepted') })), []);
});

test('revised prompt: names both copies and both revisions, seven steps, the tracking paragraph', () => {
  const [, delivery] = revisedAdrs(stale());
  const out = formatRevision(delivery);
  assert.ok(out.startsWith(`Rule again one architecture decision record of this repository: \`${DELIVERY}\` (Delivery).`));
  assert.ok(out.includes('ruled on revision 1, and `node_modules/trivoallan/adr/ADR-0012-delivery.md` asks revision 2'));
  assert.ok(!out.includes(RECORD));
  assert.deepEqual(out.match(/^\d\./gm), ['1.', '2.', '3.', '4.', '5.', '6.', '7.']);
  assert.ok(out.includes('Once the review ends'));
});

test('revised prompt: what changed, from the track copy\'s Revisions list, before the steps', () => {
  const [record, delivery] = revisedAdrs(stale());
  const out = formatRevision(delivery);
  const list = "What changed in the convention, as the track's copy lists it:\n\n- Revision 2: a new key, `delivery.release_notes`. Rule on it.\n\n1. ";
  assert.ok(out.includes(list));
  assert.ok(out.indexOf(list) > out.indexOf('asks revision 2'));
  // A revision the track's copy does not list is said so, one line each.
  assert.match(formatRevision(record), /:\n\n- Revision 2: the track's copy does not say; read it in full\.\n- Revision 3: the track's copy does not say; read it in full\.\n\n1\. /);
  // The prompt for every revised ADR carries no list.
  assert.ok(!formatRevisions([record, delivery]).includes('What changed in the convention'));
});

test('prompts: step 6 asks for the reason of a departure the user chose, and never makes one up', () => {
  const [, delivery] = revisedAdrs(stale());
  const prompts = [formatReview(selectAdr(tree(), 'ADR-0006')), formatSequence(pendingAdrs(tree())), formatRevision(delivery)];
  for (const out of prompts) {
    const present = out.match(/^6\. .*$/m)?.[0] ?? '';
    assert.ok(present.includes('When the user departs from the recommendation without saying why, ask for their reason before writing'));
    assert.ok(present.includes('if they give none, the ADR says that no reason was given'));
    assert.ok(present.includes('Never write a reason of your own for a departure the user chose.'));
  }
});

test('command: a revised name prints the prompt to rule again, even rejected, and leaves the tree unchanged', async () => {
  const root = stale();
  const before = snapshot(root);
  const [record, delivery] = revisedAdrs(root);
  assert.deepEqual(await review(root, 'ADR-0001-record-architecture-decisions'), { code: 2, stdout: canonical(withExitNote(formatRevision(record))), stderr: '' });
  assert.deepEqual(await review(root, 'trivoallan/ADR-0012-delivery'), { code: 2, stdout: canonical(withExitNote(formatRevision(delivery))), stderr: '' });
  assert.deepEqual(snapshot(root), before);
});

test('command: an accepted name that is not revised still prints the supersession prompt', async () => {
  const root = stale();
  const r = await review(root, 'ADR-0002-localization');
  assert.equal(r.stdout, canonical(withExitNote(formatSupersession(selectAdr(root, 'ADR-0002-localization')))));
});

test('command: without an argument, the revised ADRs come once no ADR is proposed', async () => {
  const root = stale();
  assert.deepEqual(await review(root), { code: 2, stdout: canonical(withExitNote(formatRevisions(revisedAdrs(root)))), stderr: '' });
  const mixed = stale({ [LOCALIZATION]: asked('Localization', 2) });
  assert.equal((await review(mixed)).stdout, canonical(withExitNote(formatSequence(pendingAdrs(mixed)))));
});

// "Carried-over revisions"

const TESTS = 'docs/adr/trivoallan/ADR-0007-tests.md';
const keyed = (status: string, revision: number, value = '') => adr('Tests', `status: ${status}`, `revision: ${revision}`, 'traits:', '  tests:', `    coverage_target:${value}`);

test('carried: listed apart from the revised ADRs, named to rule again, noted in the revisions prompt', async () => {
  const root = stale({ [TESTS]: keyed('accepted', 1, ' 95') });
  writeFileSync(path.join(root, 'node_modules/trivoallan/adr/ADR-0007-tests.md'), keyed('proposed', 2));
  const carried = revisedAdrs(root, undefined, 'carried');
  assert.deepEqual(refs(carried.map((r) => r.adr)), ['trivoallan/ADR-0007-tests']);
  assert.deepEqual(refs(revisedAdrs(root).map((r) => r.adr)), ['trivoallan/ADR-0001-record-architecture-decisions', 'trivoallan/ADR-0012-delivery']);
  const prompt = formatRevisions(revisedAdrs(root), carried);
  assert.ok(prompt.includes(`their revision changes no trait key: \`npx ontrack apply\` carries their ruling over. Do not rule them again unless the user asks, with \`npx ontrack review <adr>\`:\n\n- \`${TESTS}\` (Tests), revision 1 → 2\n`));
  assert.equal((await review(root)).stdout, canonical(withExitNote(prompt)));
  assert.deepEqual(await review(root, 'ADR-0007-tests'), { code: 2, stdout: canonical(withExitNote(formatRevision(carried[0]))), stderr: '' });
});

test('carried: with nothing to review, stderr lists them; exit 0', async () => {
  const root = makeRepository({ tracks: { trivoallan: { 'ADR-0007-tests.md': keyed('proposed', 2) } }, local: { [TESTS]: keyed('accepted', 1, ' 95') } });
  const r = await review(root);
  assert.equal(r.code, 0);
  assert.equal(r.stdout, '');
  assert.equal(r.stderr, canonical(`ontrack: no ADR is proposed or revised, nothing to review\n${formatCarried(revisedAdrs(root, undefined, 'carried'))}`));
  assert.equal(formatCarried(revisedAdrs(root, undefined, 'carried')), 'carried over: 1 revised ADR whose revision changes no trait key; `npx ontrack apply` keeps the ruling, `npx ontrack review <adr>` rules one again\n  trivoallan/ADR-0007-tests (revision 1 → 2)\n');
  assert.equal(formatCarried([]), '');
});

// "Revisions that ask for a new ruling" (trivoallan/ontrack#445)

const askingAgain = (list: string, local: Record<string, string> = {}) =>
  makeRepository({ tracks: { trivoallan: { 'ADR-0007-tests.md': keyed('proposed', 3).replace('traits:', `rule_again: ${list}\ntraits:`) } }, local: { [TESTS]: keyed('accepted', 1, ' 95'), ...local } });

test('rule again: review prepares the new ruling, and has the reasons of the values that did not move checked too', async () => {
  const root = askingAgain('[2, 3]');
  const asks = 'The track asks for a new ruling at revisions 2 and 3, whether or not a trait key moved: in step 3, keep a value only once you have checked it, and the reason written for it, against what changed.';
  const [revised] = revisedAdrs(root);
  for (const [prompt, args] of [[formatRevisions([revised]), []], [formatRevision(revised), ['ADR-0007-tests']]] as const) {
    assert.ok(prompt.includes(asks), prompt);
    assert.deepEqual(await review(root, ...args), { code: 2, stdout: canonical(withExitNote(prompt)), stderr: '' });
  }
  assert.ok(formatRevision(revisedAdrs(askingAgain('3'))[0]).includes('a new ruling at revision 3, '));
});

test('rule again: an invalid entry is named in the prompt as the reason', () => {
  const [revised] = revisedAdrs(askingAgain('[two, 9]'));
  assert.ok(formatRevision(revised).includes("The track's copy lists \"two\" and \"9\" under `rule_again:`, which are none of its revisions after the first, and ontrack carries no ruling over until they are corrected: tell the user, so that the track's author hears of it."));
});

test('rule again: for a superseded ADR, the decision in force is re-read', async () => {
  const root = askingAgain('[2]', { 'docs/adr/local/ADR-0001-t.md': superseding('T', 'trivoallan/ADR-0007-tests') });
  assert.equal((await review(root)).stdout, canonical(withExitNote(formatReread(revisedAdrs(root)))));
});

// "Superseded revised ADRs" (trivoallan/ontrack#436)

const OWN_DELIVERY = 'docs/adr/local/ADR-0001-deliver-by-hand.md';
const superseding = (title: string, ...names: string[]) => adr(title, 'status: accepted', `supersedes: [${names.join(', ')}]`);
/** The track moved the key of `ADR-0012-delivery`, which a local decision supersedes. */
const replaced = (local: Record<string, string> = {}) => {
  const ships = (revision: number, key: string, value = '') => ['status: proposed', `revision: ${revision}`, 'check: exit 0', 'traits:', '  delivery:', `    ${key}:${value}`];
  return makeRepository({
    tracks: { trivoallan: { 'ADR-0012-delivery.md': `${adr('Delivery', ...ships(2, 'release_notes'))}\n- Revision 2: a new key, \`delivery.release_notes\`.\n` } },
    local: {
      [DELIVERY]: adr('Delivery', ...ships(1, 'target', ' package')).replace('proposed', 'accepted'),
      [OWN_DELIVERY]: superseding('Deliver by hand', 'trivoallan/ADR-0012-delivery'),
      ...local,
    },
  });
};
const inForce = (root: string) => {
  const adrs = readAdrs(root);
  return refs(supersedingInForce(adrs, adrs.find((a) => a.path === DELIVERY) as Adr));
};

test('reread: the decision in force is the end of the chain, or each of several; none for a cycle or a proposed one', () => {
  assert.deepEqual(inForce(replaced()), ['local/ADR-0001-deliver-by-hand']);
  const second = { 'docs/adr/local/ADR-0002-b.md': superseding('B', 'ADR-0001-deliver-by-hand', 'trivoallan/ADR-0012-delivery') };
  assert.deepEqual(inForce(replaced(second)), ['local/ADR-0002-b']);
  assert.deepEqual(inForce(replaced({ 'docs/adr/local/ADR-0002-b.md': superseding('B', 'trivoallan/ADR-0012-delivery') })), ['local/ADR-0001-deliver-by-hand', 'local/ADR-0002-b']);
  assert.deepEqual(inForce(replaced({ [OWN_DELIVERY]: superseding('A', 'trivoallan/ADR-0012-delivery', 'ADR-0002-b'), ...second })), []);
  assert.deepEqual(inForce(replaced({ [OWN_DELIVERY]: superseding('A', 'trivoallan/ADR-0012-delivery').replace('accepted', 'proposed') })), []);
});

test('reread prompt: names the decision, the copies and the notes, and asks for no new ruling', async () => {
  const root = replaced();
  const before = snapshot(root);
  const prompt = formatReread(revisedAdrs(root));
  for (const named of [DELIVERY, OWN_DELIVERY, 'node_modules/trivoallan/adr/ADR-0012-delivery.md', 'local/ADR-0001-deliver-by-hand', '- Revision 2: a new key, `delivery.release_notes`.']) assert.ok(prompt.includes(named), named);
  assert.doesNotMatch(prompt, /Rule again|ruling stands/);
  assert.ok(prompt.indexOf('Write nothing until the user answers') < prompt.indexOf('set `revision:`'));
  const expected = { code: 2, stdout: canonical(withExitNote(prompt)), stderr: '' };
  assert.deepEqual(await review(root), expected);
  assert.deepEqual(await review(root, 'ADR-0012-delivery'), expected);
  assert.deepEqual(snapshot(root), before);
});

test('reread: comes after the revised ADRs to rule again, which name no superseded one', async () => {
  const root = stale({ [OWN_DELIVERY]: superseding('Deliver by hand', 'trivoallan/ADR-0012-delivery') });
  const [record, delivery] = revisedAdrs(root);
  assert.equal((await review(root)).stdout, canonical(withExitNote(formatRevisions([record]))));
  assert.equal((await review(root, 'ADR-0012-delivery')).stdout, canonical(withExitNote(formatReread([delivery]))));
});

test('reread: a carried ADR is not selected, and named it is re-read', async () => {
  const root = makeRepository({
    tracks: { trivoallan: { 'ADR-0007-tests.md': keyed('proposed', 2) } },
    local: { [TESTS]: keyed('accepted', 1, ' 95'), 'docs/adr/local/ADR-0001-t.md': superseding('T', 'trivoallan/ADR-0007-tests') },
  });
  assert.equal((await review(root)).code, 0);
  assert.match((await review(root, 'ADR-0007-tests')).stdout, /^Re-read the decisions/);
});

test('reread: --json gives the kind, both revisions and the decisions', async () => {
  const document = JSON.parse((await review(replaced(), '--json')).stdout);
  assert.equal(document.kind, 'reread');
  assert.deepEqual(document.adrs, [
    {
      ref: 'trivoallan/ADR-0012-delivery', title: 'Delivery', status: 'accepted', path: DELIVERY, revision: { from: 1, to: 2 },
      supersededBy: [{ ref: 'local/ADR-0001-deliver-by-hand', title: 'Deliver by hand', status: 'accepted', path: OWN_DELIVERY }],
    },
  ]);
  assert.ok(reviewDocument.safeParse(document).success);
});

test('reread: plan names the decision and exits 2; once the copy takes the revision and apply runs, it exits 0', async () => {
  const root = replaced();
  const run = async (...args: string[]) => {
    let stdout = '';
    let stderr = '';
    const code = await main(args, { cwd: () => root, stdout: { write: (s: string) => { stdout += s; } }, stderr: { write: (s: string) => { stderr += s; } } });
    return { code, stdout, stderr };
  };
  const applied = await run('apply');
  assert.match(applied.stderr, /^next: 1 revised ADR superseded by a decision, to re-read against the revision\n {2}from a shell: /);
  assert.deepEqual(JSON.parse((await run('apply', '--json')).stdout).next, { proposed: 0, revised: 0, reread: 1 });
  const planned = await run('plan');
  assert.equal(planned.code, 2);
  assert.ok(planned.stdout.includes('\nreread: 1 decision superseding a revised ADR, to re-read against the revision\n  reread        local/ADR-0001-deliver-by-hand supersedes trivoallan/ADR-0012-delivery\n'), planned.stdout);
  const document = JSON.parse((await run('plan', '--json')).stdout);
  assert.deepEqual(document.reread, [{ ref: 'local/ADR-0001-deliver-by-hand', supersedes: 'trivoallan/ADR-0012-delivery' }]);
  // What the prompt asks for when the user keeps the decision.
  const copy = path.join(root, DELIVERY);
  const decision = readFileSync(path.join(root, OWN_DELIVERY), 'utf8');
  writeFileSync(copy, readFileSync(copy, 'utf8').replace('revision: 1', 'revision: 2'));
  await run('apply');
  const settled = await run('plan');
  assert.deepEqual([settled.code, settled.stdout.includes('reread')], [0, false]);
  assert.equal(readFileSync(path.join(root, OWN_DELIVERY), 'utf8'), decision);
});

test('reread: ADRs that cannot be read give none, and leave the report to AGENTS.md', () => {
  const root = replaced({ 'docs/adr/local/ADR-0003-x.md': adr('X', 'status: accepted', 'traits: nope') });
  assert.deepEqual(rereads(root, buildPlan(root)), []);
});

// "New ADRs found", "New ADRs imported first" and "New ADRs not named"

const OBSERVABILITY = 'docs/adr/trivoallan/ADR-0015-observability.md';

/** `stale()`, whose track also ships two questions the repository never imported, one without a title. */
const behind = (local: Record<string, string> = {}) =>
  makeRepository({
    tracks: {
      trivoallan: {
        'ADR-0001-record-architecture-decisions.md': asked('Record architecture decisions', 3),
        'ADR-0015-observability.md': asked('Observability', 1),
        'ADR-0003-architecture.md': adr(null, 'status: proposed', 'revision: 1'),
      },
    },
    local: { [RECORD]: asked('Record architecture decisions', 1, 'accepted'), ...local },
  });

test('new: the ADRs plan reports as new, in reference order, where apply writes them; none when tracks cannot be read', () => {
  assert.deepEqual(newAdrs(behind()), [
    { path: 'docs/adr/trivoallan/ADR-0003-architecture.md', title: null },
    { path: OBSERVABILITY, title: 'Observability' },
  ]);
  assert.deepEqual(newAdrs(stale()), []);
  assert.deepEqual(newAdrs(makeTree({ [RECORD]: asked('R', 1) })), []);
});

test('import prompt: lists paths and titles, apply before review, none of the ruling steps', () => {
  const out = formatImport(newAdrs(behind()));
  assert.ok(out.startsWith('Import the architecture decision records this repository does not hold yet, then review them.'));
  assert.ok(out.includes('   - `docs/adr/trivoallan/ADR-0003-architecture.md`\n   - `docs/adr/trivoallan/ADR-0015-observability.md` (Observability)\n'));
  assert.ok(out.indexOf('npx ontrack apply') < out.indexOf('npx ontrack review'));
  assert.deepEqual(out.match(/^\d\./gm), ['1.', '2.']);
  assert.ok(!out.includes('status'));
  assert.ok(out.includes('writes nothing to an ADR this repository has ruled'));
  assert.ok(out.includes('If `apply` fails, stop and report its error.'));
  assert.ok(out.includes('exits with `2` when it prints a prompt: that is not an error'));
});

test('command: new ADRs come first, before revised and before proposed ones, and the tree is unchanged', async () => {
  const root = behind();
  const before = snapshot(root);
  assert.deepEqual(await review(root), { code: 2, stdout: canonical(withExitNote(formatImport(newAdrs(root)))), stderr: '' });
  assert.deepEqual(snapshot(root), before);
  const mixed = behind({ [LOCALIZATION]: asked('Localization', 1) });
  const r = await review(mixed);
  assert.equal(r.stdout, canonical(withExitNote(formatImport(newAdrs(mixed)))));
  assert.ok(!r.stdout.includes(LOCALIZATION));
  assert.ok(!r.stdout.includes(RECORD));
});

test('command: new ADRs alone, in a repository without docs/adr, print the import prompt', async () => {
  const root = makeRepository({ tracks: { platform: { 'ADR-0015-observability.md': asked('Observability', 1) } } });
  const r = await review(root);
  assert.equal(r.code, 2);
  assert.ok(r.stdout.includes('`docs/adr/platform/ADR-0015-observability.md` (Observability)'));
});

test('command: without tracks, a proposed ADR still gets the sequence prompt', async () => {
  const root = makeTree({ [LOCALIZATION]: asked('Localization', 1) });
  assert.equal((await review(root)).stdout, canonical(withExitNote(formatSequence(pendingAdrs(root)))));
});

test('command: a named ADR that is not imported is unknown, and a named one only warns that apply would import the new ADRs', async () => {
  const root = behind({ [LOCALIZATION]: asked('Localization', 1) });
  const unknown = await review(root, 'ADR-0015');
  assert.equal(unknown.code, 1);
  assert.equal(unknown.stdout, '');
  assert.match(unknown.stderr, /ADR-0015/);
  assert.equal((await review(root, 'ADR-0002-localization')).stdout, canonical(withExitNote(formatReview(selectAdr(root, 'ADR-0002-localization')) + importReminder(tracksPlan(root)))));
});

test('supersession: the reference it gives does supersede the ADR', () => {
  const root = makeTree({ [COMMITS]: adr('Commits', 'adr: ADR-0006', 'status: accepted') });
  const old = selectAdr(root, 'ADR-0006-commits');
  const ref = formatSupersession(old).match(/`supersedes: \[([^\]]+)\]`/)![1];
  mkdirSync(path.join(root, 'docs/adr/local'), { recursive: true });
  writeFileSync(path.join(root, 'docs/adr/local/ADR-0001-own.md'), ['---', 'adr: ADR-0001', 'status: accepted', `supersedes: [${ref}]`, '---', ''].join('\n'));
  const by = supersededBy(readAdrs(root));
  assert.equal([...by.keys()].find((a) => a.ref === old.ref)?.ref, old.ref);
});

// E301: a name that matches no ADR says which one was meant, or where the names are

test('E301 suggests the ADRs a name that matches none was meant for', async () => {
  const proposed = ['---', 'status: proposed', '---', '', 'Body.', ''].join('\n');
  const root = makeTree({
    'package.json': '{}',
    'docs/adr/engineering/ADR-0006-commits.md': proposed,
    'docs/adr/local/ADR-0006-scopes.md': proposed,
    'docs/adr/local/ADR-0007-commit-signing.md': proposed,
  });
  const error = async (name: string) => {
    const r = await review(root, name);
    assert.equal(r.code, 1);
    return r.stderr;
  };
  const prefix = (name: string) => `ontrack[E301]: no ADR named "${name}" under docs/adr/; `;
  // The same number wins, in reference order, whatever the namespace.
  assert.equal(await error('ADR-6'), `${prefix('ADR-6')}did you mean engineering/ADR-0006-commits, local/ADR-0006-scopes?\n`);
  assert.equal(await error('local/ADR-006'), `${prefix('local/ADR-006')}did you mean engineering/ADR-0006-commits, local/ADR-0006-scopes?\n`);
  // Without a number, the slug as a substring.
  assert.equal(await error('commit'), `${prefix('commit')}did you mean engineering/ADR-0006-commits, local/ADR-0007-commit-signing?\n`);
  assert.equal(await error('ADR-0006-commit.md'), `${prefix('ADR-0006-commit.md')}did you mean engineering/ADR-0006-commits, local/ADR-0006-scopes?\n`);
  // Nothing close: where the names are.
  assert.equal(await error('ADR-9999'), `${prefix('ADR-9999')}run \`npx -p @trivoallan/ontrack ontrack plan --all\` to list them\n`);
  assert.equal(await error('ADR-'), `${prefix('ADR-')}run \`npx -p @trivoallan/ontrack ontrack plan --all\` to list them\n`);
});

test('E301 suggests at most three ADRs', async () => {
  const proposed = ['---', 'status: proposed', '---', '', 'Body.', ''].join('\n');
  const root = makeTree({
    'package.json': '{}',
    ...Object.fromEntries(['a', 'b', 'c', 'd'].map((ns) => [`docs/adr/${ns}/ADR-0001-x.md`, proposed])),
  });
  const r = await review(root, 'ADR-1');
  assert.equal(r.stderr, 'ontrack[E301]: no ADR named "ADR-1" under docs/adr/; did you mean a/ADR-0001-x, b/ADR-0001-x, c/ADR-0001-x?\n');
});

// Trait keys shared by two tracks

/** Two tracks whose proposed copies declare `forge.vendor`; `platform` also ships an ADR of its own. */
const sharing = () => {
  const forge = (title: string, id: string) =>
    ['---', `adr: ${id}`, 'status: proposed', 'revision: 1', 'traits:', '  forge:', '    vendor:', '---', '', `# ${title}`, '', 'Body.', ''].join('\n');
  const copies = {
    'engineering/ADR-0011-forge.md': forge('Forge', 'ADR-0011'),
    'platform/ADR-0004-forge.md': forge('Forge and CI', 'ADR-0004'),
    'platform/ADR-0005-observability.md': adr('Observability', 'adr: ADR-0005', 'status: proposed', 'revision: 1'),
  };
  return makeRepository({
    tracks: {
      engineering: { 'ADR-0011-forge.md': copies['engineering/ADR-0011-forge.md'] },
      platform: { 'ADR-0004-forge.md': copies['platform/ADR-0004-forge.md'], 'ADR-0005-observability.md': copies['platform/ADR-0005-observability.md'] },
    },
    local: Object.fromEntries(Object.entries(copies).map(([file, text]) => [`docs/adr/${file}`, text])),
  });
};

test('sequence: an ADR that shares a key names the other, and the prompt keeps them together', async () => {
  const r = await review(sharing());
  assert.ok(r.stdout.includes(
    '- `docs/adr/engineering/ADR-0011-forge.md` (Forge); `forge.vendor` is also declared by `platform/ADR-0004-forge`\n' +
    '- `docs/adr/platform/ADR-0004-forge.md` (Forge and CI); `forge.vendor` is also declared by `engineering/ADR-0011-forge`\n' +
    '- `docs/adr/platform/ADR-0005-observability.md` (Observability)\n\n' +
    'An ADR whose line names a trait key shares it with an ADR of another track: once both are accepted, two rulings decide that key and ontrack fails with E203. Keep them next to each other in the order, and rule them so that only one of them decides each key. Adopt none of them from a list of recommendations.\n\n' +
    'Each is a convention this repository has not ruled on yet. Its Decision section gives the values its track recommends. Propose',
  ), r.stdout);
});

test('one ADR: a shared key is named before the steps; an ADR that shares none is unchanged', async () => {
  const root = sharing();
  const r = await review(root, 'engineering/ADR-0011-forge');
  assert.ok(r.stdout.includes(
    'Its Decision section gives the values its track recommends. Propose a ruling; the user decides. Where the ADR itself says how to rule, it prevails over this prompt.\n\n' +
    'It shares trait keys with ADRs of another track: `forge.vendor` is also declared by `platform/ADR-0004-forge`. Read them too: once both are accepted, two rulings decide that key and ontrack fails with E203. Propose a ruling in which only one of them decides each key.\n\n' +
    '1. Read its file in full.',
  ), r.stdout);
  const plain = await review(root, 'platform/ADR-0005-observability');
  assert.equal(plain.stdout, canonical(withExitNote(formatReview(selectAdr(root, 'platform/ADR-0005-observability')))));
});

// "Frontmatter that is not valid YAML" (trivoallan/ontrack#381)

test('invalid YAML: the revision prompts say which copy kept the ruling from carrying over', () => {
  const unquoted = adr('Tests', 'status: accepted', 'revision: 1', "check: node -e 'process.exit(t.tests ? 0 : 1)'", 'traits:', '  tests:', '    coverage_target: 95');
  const root = stale({ [TESTS]: unquoted });
  writeFileSync(path.join(root, 'node_modules/trivoallan/adr/ADR-0007-tests.md'), keyed('proposed', 2));
  const tests = revisedAdrs(root).find((r) => r.adr.path === TESTS);
  assert.ok(tests);
  const error = 'Nested mappings are not allowed in compact mappings';
  assert.ok(formatRevision(tests).includes(`since \`${TESTS}\` is not valid YAML (${error} (line `), formatRevision(tests));
  assert.ok(formatRevision(tests).includes('often a `check:` value to quote, and run `npx ontrack review` again'));
  const prompt = formatRevisions(revisedAdrs(root));
  assert.ok(prompt.includes(`these copies are not valid YAML:\n\n- \`${TESTS}\`: ${error} (line `), prompt);
  assert.ok(!formatRevisions(revisedAdrs(stale())).includes('not valid YAML'));
});

test('on-demand: available ADRs are not to import, and alone leave nothing to review', async () => {
  const shipped = { 'ADR-0001-a.md': adr('A', 'status: proposed', 'revision: 1'), 'ADR-0002-b.md': adr('B', 'status: proposed', 'revision: 1') };
  const ontrack = { import: { platform: {} } };
  const empty = await review(makeRepository({ ontrack, tracks: { platform: shipped } }));
  assert.equal(empty.code, 0);
  assert.equal(empty.stdout, '');
  const held = await review(makeRepository({ ontrack, tracks: { platform: shipped }, local: { 'docs/adr/platform/ADR-0001-a.md': shipped['ADR-0001-a.md'] } }));
  assert.equal(held.code, 2);
  assert.match(held.stdout, /ADR-0001-a/);
  assert.doesNotMatch(held.stdout, /ADR-0002-b|Import the/);
});

// A repository that declares itself public (trivoallan/ontrack#298)

const REMINDER = /declares itself public/g;

/** The prompts that lead to writing in an ADR: several rulings, one, a supersession, every revised ADR, one. */
const WRITING: [() => string, ...string[]][] = [[tree], [tree, 'ADR-0006'], [tree, 'ADR-0001'], [stale], [stale, 'ADR-0012-delivery']];

test('public repository: every prompt that leads to writing in an ADR holds the reminder once, before the exit note', async () => {
  for (const [build, ...args] of WRITING) {
    const { code, stdout } = await review(declare(build(), { visibility: 'public' }), ...args);
    const form = `${build === tree ? 'proposed' : 'revised'} ${args.join(' ')}`;
    assert.equal(code, 2, form);
    assert.equal(stdout.match(REMINDER)?.length, 1, form);
    assert.ok(stdout.indexOf('declares itself public') < stdout.indexOf('ontrack exits with `2`'), form);
    for (const said of ['- a person;\n- an internal system;\n- an open legal question;\n- an unfixed security gap.\n', 'keep it, reword it or drop it', 'only once the user agrees to it', 'it may say less, not something else', 'a reason was given and is not published']) {
      assert.ok(stdout.includes(said), `${form}: ${said}`);
    }
  }
});

test('public repository: the prompts to import and to re-read, which write no reason, stay the same', async () => {
  for (const build of [behind, replaced]) {
    const root = build();
    const { stdout } = await review(root);
    assert.equal((await review(declare(root, { visibility: 'public' }))).stdout, stdout);
  }
});

test('a repository that declares itself private, nothing or an unknown value gets the same prompts, byte for byte', async () => {
  for (const [build, ...args] of WRITING) {
    const root = build();
    const { code, stdout } = await review(root, ...args);
    assert.equal(code, 2);
    for (const ontrack of [{ visibility: 'private' }, {}, { visibility: 'internal' }]) {
      assert.equal((await review(declare(root, ontrack), ...args)).stdout, stdout, JSON.stringify(ontrack));
    }
  }
});

// A required ADR the repository rejected (trivoallan/ontrack#470)

const requiring = (title: string, requires: string[], status = 'proposed') => adr(title, `status: ${status}`, 'revision: 1', `requires: [${requires.join(', ')}]`);

/** A track whose pipeline requires its tests and hosting, and whose release requires its pipeline; `tests` is the ruling on the tests. */
const refusing = (tests: string, dir = 'platform', own: Record<string, string> = {}) => {
  const shipped = {
    'ADR-0003-tests.md': asked('Tests', 1),
    'ADR-0004-pipeline.md': requiring('Pipeline', ['ADR-0003-tests', 'ADR-0006-hosting']),
    'ADR-0005-release.md': requiring('Release', ['ADR-0004-pipeline']),
    'ADR-0006-hosting.md': asked('Hosting', 1),
  };
  const held = { ...shipped, 'ADR-0003-tests.md': asked('Tests', 1, tests) };
  return makeRepository({
    tracks: { platform: shipped },
    local: { ...Object.fromEntries(Object.entries(held).map(([file, text]) => [`docs/adr/${dir}/${file}`, text])), ...own },
  });
};

/** What both forms ask of the agent, in this order. */
const CONFLICT = ['before you propose a ruling', 'say that the ADR requires one this repository rejected', '- accept the ADR all the same', '- rule on the rejected one again', '- reject the ADR too'];

const inOrder = (text: string, parts: string[]) => {
  const at = parts.map((part) => text.toLowerCase().indexOf(part.toLowerCase()));
  assert.ok(at.every((i, n) => i >= 0 && (n === 0 || i > at[n - 1])), `${at.join()}\n${text}`);
};

test('required and rejected: the prompt for one ADR names it and puts the choice to the user before the steps', async () => {
  const root = refusing('rejected');
  const r = await review(root, 'platform/ADR-0004-pipeline');
  assert.equal(r.code, 2);
  inOrder(r.stdout, ['It requires `docs/adr/platform/ADR-0003-tests.md` (Tests), which this repository rejected.', ...CONFLICT, '1. Read its file in full.']);
  assert.doesNotMatch(r.stdout, /ADR-0006-hosting/, 'a required ADR that is not rejected is not named');
});

test('required and rejected: the sequence prompt names it on the line of each ADR that requires it', async () => {
  const r = await review(refusing('rejected'));
  assert.equal(r.code, 2);
  inOrder(r.stdout, [
    '- `docs/adr/platform/ADR-0004-pipeline.md` (Pipeline); requires `docs/adr/platform/ADR-0003-tests.md` (Tests), which this repository rejected\n' +
    '- `docs/adr/platform/ADR-0005-release.md` (Release)\n' +
    '- `docs/adr/platform/ADR-0006-hosting.md` (Hosting)\n',
    ...CONFLICT,
    'Adopt no such ADR from a list of recommendations.',
    '1. Read its file in full.',
  ]);
});

test('required and rejected: nothing is added when no required ADR is rejected, or only an indirect one is', async () => {
  for (const status of ['accepted', 'proposed']) {
    const root = refusing(status);
    assert.equal((await review(root, 'ADR-0004-pipeline')).stdout, canonical(withExitNote(formatReview(selectAdr(root, 'ADR-0004-pipeline')))));
    assert.equal((await review(root)).stdout, canonical(withExitNote(formatSequence(pendingAdrs(root)))));
  }
  const root = refusing('rejected');
  assert.equal((await review(root, 'ADR-0005-release')).stdout, canonical(withExitNote(formatReview(selectAdr(root, 'ADR-0005-release')))));
});

test('required and rejected: named where its copy is, before apply moves it', async () => {
  const r = await review(refusing('rejected', 'old'), 'old/ADR-0004-pipeline');
  assert.match(r.stdout, /It requires `docs\/adr\/old\/ADR-0003-tests\.md` \(Tests\), which this repository rejected\./);
});

test('required and rejected: not named once an ADR in force supersedes the rejected one', async () => {
  const superseding = (status: string) => ({ 'docs/adr/local/ADR-0001-tests.md': adr('Our tests', `status: ${status}`, 'supersedes: [platform/ADR-0003-tests]') });
  assert.match((await review(refusing('rejected'), 'ADR-0004-pipeline')).stdout, /`supersedes:` names the rejected ADR/);
  assert.match((await review(refusing('rejected', 'platform', superseding('proposed')), 'ADR-0004-pipeline')).stdout, /which this repository rejected\./);
  for (const args of [[], ['ADR-0004-pipeline']]) {
    assert.doesNotMatch((await review(refusing('rejected', 'platform', superseding('accepted')), ...args)).stdout, /which this repository rejected/);
  }
});

test('an ADR a track ships and the repository does not hold: the error names add', async () => {
  const shipped = { 'ADR-0006-commits.md': adr('Commits', 'adr: ADR-0006', 'status: proposed', 'revision: 1') };
  const error = async (root: string, name: string) => {
    const r = await review(root, name);
    assert.deepEqual([r.code, r.stdout], [1, '']);
    return r.stderr;
  };
  const one = makeRepository({ ontrack: { import: { platform: {} } }, tracks: { platform: shipped } });
  for (const name of ['ADR-0006', 'ADR-0006-commits', 'platform/ADR-0006-commits']) {
    assert.equal(await error(one, name), `ontrack[E301]: no ADR named "${name}" under docs/adr/; the track ships platform/ADR-0006-commits: run \`npx -p @trivoallan/ontrack ontrack add platform ADR-0006-commits\` to import it\n`);
  }
  const two = makeRepository({ tracks: { one: shipped, two: shipped } });
  assert.equal(await error(two, 'ADR-0006'), 'ontrack[E301]: no ADR named "ADR-0006" under docs/adr/; tracks ship one/ADR-0006-commits, two/ADR-0006-commits: run `npx -p @trivoallan/ontrack ontrack add <track> <adr>` to import one\n');
});

test('two ADRs of one track under one identifier: the error names that track', async () => {
  const twin = adr('Commits', 'adr: ADR-0006', 'status: proposed', 'revision: 1');
  const root = makeRepository({ tracks: { platform: { 'ADR-0006-a.md': twin, 'ADR-0006-b.md': twin } } });
  assert.equal((await review(root, 'ADR-0006')).stderr, 'ontrack[E301]: no ADR named "ADR-0006" under docs/adr/; the track ships platform/ADR-0006-a, platform/ADR-0006-b: run `npx -p @trivoallan/ontrack ontrack add platform <adr>` to import one\n');
});

test('a track whose folder waits to be renamed is not offered: add would refuse it', async () => {
  const shipped = { 'A.md': adr('A', 'status: proposed', 'revision: 1'), 'B.md': adr('B', 'status: proposed', 'revision: 1') };
  const root = makeRepository({ tracks: { platform: shipped }, local: { 'docs/adr/old/B.md': shipped['B.md'] } });
  assert.equal(buildPlan(root)[0].rename, 'old');
  for (const name of ['A', 'typo']) {
    assert.equal((await review(root, name)).stderr, `ontrack[E301]: no ADR named "${name}" under docs/adr/; run \`npx -p @trivoallan/ontrack ontrack plan --all\` to list them\n`);
  }
});
