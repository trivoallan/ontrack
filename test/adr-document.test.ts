import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareAdr, editAdr, readAdr, readTitle } from '../src/adr-document.ts';

const adr = (...frontmatter: string[]) => ['---', ...frontmatter, '---', '', '# Title', ''].join('\n');
const read = (...frontmatter: string[]) => {
  const doc = readAdr(adr(...frontmatter));
  assert.ok(doc);
  return doc;
};
const codes = (...frontmatter: string[]) => read(...frontmatter).problems.map((p) => p.code);
const hasCode = (code: string) => (e: Error & { code?: string }) => e.code === code;

// "Bounded frontmatter"

test('a truncated frontmatter never takes a body example for its end', () => {
  const text = ['---', 'status: proposed', 'This prose line ends the search.', '```yaml', '---', 'revision: 5', '---', '```'].join('\n');
  assert.equal(readAdr(text), null);
});

test('no opening fence, or no closing one: unreadable', () => {
  assert.equal(readAdr('# Title\n\nrevision: 1\n'), null);
  assert.equal(readAdr('---\nrevision: 1\n'), null);
});

test('sequences at column zero, comments, blank lines and indented lines belong to the frontmatter', () => {
  assert.equal(read('authors:', '- Jane', '- Bob', 'revision: 1').revision, 1);
  assert.equal(read('# note', '', 'traits:', '  commits:', 'revision: 4').revision, 4);
});

// "Reading the revision", identifier, status and check

test('revision: an integer at column zero of the frontmatter, or null', () => {
  assert.equal(read('revision: 3').revision, 3);
  assert.equal(read('revision: two').revision, null);
  assert.equal(read('traits:', '  revision: 3').revision, null);
  assert.equal(readAdr(`${adr('status: proposed')}\n---\nrevision: 5\n---\n`)?.revision, null);
});

test('status: the first one, without comment or quotes; null when absent or empty', () => {
  assert.equal(read('status: accepted     # proposed as shipped').status, 'accepted');
  assert.equal(read('status: "accepted"').status, 'accepted');
  assert.equal(read('status: accepted', 'status: rejected').status, 'accepted');
  for (const line of ['revision: 1', 'status:', 'status: # to rule']) assert.equal(read(line).status, null);
});

test('id and check: their value, null when absent or empty; the check line is kept as written', () => {
  const doc = read('adr: ADR-0006 # id', 'check: "exit 1" # why  ');
  assert.equal(doc.id, 'ADR-0006');
  assert.deepEqual(doc.check, { line: 'check: "exit 1" # why', command: 'exit 1' });
  assert.deepEqual(read('check:').check, { line: 'check:', command: null });
  assert.equal(read('adr:').id, null);
  assert.equal(read('status: accepted').check, null);
});

// "Supersedes entries"

test('requires: a list read as supersedes: is, none when absent or empty', () => {
  const names = (...lines: string[]) => read('status: proposed', ...lines).requires;
  assert.deepEqual(names('requires: [ADR-1, "ADR-2"] # two'), ['ADR-1', 'ADR-2']);
  assert.deepEqual(names('requires:', '  - ADR-1 # first', "- 'ADR-2'", 'traits:'), ['ADR-1', 'ADR-2']);
  assert.deepEqual(names('requires: ADR-1 # alone'), ['ADR-1']);
  assert.deepEqual(names('requires:', '  - ADR-1', '  # Needed to deploy.', '  - ADR-2'), ['ADR-1', 'ADR-2']);
  for (const line of ['requires: []', 'requires:', 'adr: A']) assert.deepEqual(names(line), []);
});

test('supersedes: a flow list or items below, each with its line in the file', () => {
  assert.deepEqual(read('status: accepted', 'supersedes: [a/ADR-1, "ADR-2"] # two').supersedes, [
    { name: 'a/ADR-1', line: 3 },
    { name: 'ADR-2', line: 3 },
  ]);
  assert.deepEqual(read('supersedes:', '', '  - a/ADR-1 # old', "- 'ADR-2'", 'traits:').supersedes, [
    { name: 'a/ADR-1', line: 4 },
    { name: 'ADR-2', line: 5 },
  ]);
  assert.deepEqual(read('supersedes:', '  -\tADR-2').supersedes, [{ name: 'ADR-2', line: 3 }]);
  for (const line of ['supersedes: []', 'supersedes:', 'status: accepted']) assert.deepEqual(read(line).supersedes, []);
});

// "The traits block" and "Trait key paths"

test('traits: the dedented block as written, its values and its key paths', () => {
  const { traits, problems } = read('traits:', '  a:', '    b: [x, y]  # kept', '    c:', '', 'revision: 1');
  assert.deepEqual(traits?.block, ['a:', '  b: [x, y]  # kept', '  c:']);
  assert.deepEqual(traits?.values, { a: { b: ['x', 'y'], c: null } });
  assert.deepEqual([...(traits?.keys.paths ?? [])], ['a', 'a.b', 'a.c']);
  assert.deepEqual([...(traits?.keys.leaves ?? [])], ['a.b', 'a.c']);
  assert.deepEqual(problems, []);
});

test('trait keys are those a YAML parser reads: quoted, in a flow mapping, never in a text or a list', () => {
  const leaves = (...lines: string[]) => [...(read('traits:', ...lines).traits?.keys.leaves ?? [])];
  assert.deepEqual(leaves('  "commits": one'), ['commits']);
  assert.deepEqual(leaves('  commits: { tool: x, scopes: [] }'), ['commits.tool', 'commits.scopes']);
  assert.deepEqual(leaves('  note: |', '    tool: see below'), ['note']);
  assert.deepEqual(leaves('  envs:', '    - name: npm'), ['envs']);
  assert.deepEqual(leaves('  a: {}'), ['a']);
  // The block is read once dedented: a tab, or a first line indented more.
  assert.deepEqual(leaves('\tcommits: one'), ['commits']);
  assert.deepEqual(leaves('    a: 1', '  b: 2'), ['a', 'b']);
  // A dot inside a key is not a level.
  assert.deepEqual(leaves('  a.b: 1'), ['"a.b"']);
});

test('no traits: an absent key, {}, or nothing below; a comment alone holds no key', () => {
  for (const lines of [['status: accepted'], ['traits: {}'], ['traits:', '']]) assert.equal(read(...lines).traits, null);
  const { traits, problems } = read('traits:', '  # to come');
  assert.deepEqual([traits?.block, traits?.values, problems], [['# to come'], {}, []]);
});

test('problems: inline traits (E202), inline instructions (E208), traits that are not a YAML mapping (E210)', () => {
  assert.deepEqual(codes('traits: { a: 1 }'), ['E202']);
  assert.deepEqual(codes('instructions: Write in French'), ['E208']);
  assert.deepEqual(codes('traits:', '  - a'), ['E210']);
  assert.deepEqual(codes('traits:', '  a: 1', '  a: 2'), ['E210']);
  assert.deepEqual(codes('traits:', '  a: &x', '    b: *x'), ['E210']);
  // An alias whose anchor is outside the block: the parser gives no position.
  assert.match(read('owner: &o me', 'traits:', '  ok: 1', '  a: *o').problems[0].message, /: o \(block at line 4\)$/);
  // An explicit null is a value, not a block still to fill.
  assert.deepEqual(codes('traits:', '  ~'), ['E210']);
  assert.match(read('traits:', '    a: 1', '  b: x: y').problems[0].message, /\(line 4, column 6\)$/);
  const broken = read('status: accepted', 'traits:', '  commits: [a');
  assert.equal(broken.traits, null);
  assert.match(broken.problems[0].message, /^its traits block is not valid YAML: .*\(line 4, column \d+\)$/);
});

// Instructions

test('instructions: indented, column-zero and quoted items; blank lines and empty items skipped', () => {
  const lines = ['instructions:', '  - Write in French.', '', '- "Restate the idea."', "  - 'Quoted: a # stays.'", '  -'];
  assert.deepEqual(read('status: accepted', ...lines, 'traits:', '  a: b').instructions, {
    lines,
    texts: ['Write in French.', 'Restate the idea.', 'Quoted: a # stays.'],
  });
  assert.deepEqual(read('instructions: []').instructions, { lines: ['instructions: []'], texts: [] });
  assert.equal(readAdr(`${adr('status: accepted')}\ninstructions:\n- Not one.\n`)?.instructions, null);
});

test('CRLF: every value reads as with LF, the traits block included', () => {
  const lines = ['adr: A', 'status: accepted', 'supersedes: [x/B]', 'check: exit 0', 'instructions:', '  - One.', 'traits:', '  a: b'];
  assert.deepEqual(readAdr(adr(...lines).replaceAll('\n', '\r\n')), read(...lines));
});

// "Reading the title"

test('title: the frontmatter key, else the first heading without the repeated name', () => {
  const title = (text: string, name = 'X') => readTitle(text, name);
  assert.equal(title(adr('title: "Forge and CI"')), 'Forge and CI');
  assert.equal(title('---\r\ntitle: Commits\r\n---\r\n'), 'Commits');
  assert.equal(title('---\nrevision: 1\n---\n\n# ADR-0001: Record decisions\n', 'ADR-0001'), 'Record decisions');
  assert.equal(title('---\n---\n# Commits: a convention\n', 'ADR-0006'), 'Commits: a convention');
  assert.equal(title('---\nrevision: 1\n---\n# Real title\n\n---\ntitle: Example\n---\n'), 'Real title');
  assert.equal(title('# Rules\n\nBody.\n'), 'Rules');
  for (const text of ['---\nrevision: 1\n---\n\nNo heading.\n', adr('title: ""'), '---\n---\n# X:\n']) assert.equal(title(text), null);
});

// editAdr

test('editAdr: replaces only the line it is given', () => {
  const text = '---\nstatus: accepted\nrevision: 0\ncheck: exit 0\nauthors:\n- Jane\n---\n\n# T\n\nrevision: 9\ncheck: body\n';
  assert.equal(editAdr(text, { revision: 2 }), text.replace('revision: 0', 'revision: 2'));
  assert.equal(editAdr(text, { check: 'check: exit 1  # stricter' }), text.replace('check: exit 0', 'check: exit 1  # stricter'));
  assert.equal(editAdr(text, { check: null }), text.replace('check: exit 0\n', ''));
  assert.equal(editAdr(text, {}), text);
});

test('editAdr: inserts the revision after status, the check after it, the instructions last', () => {
  const lines = ['instructions:', '  - B.'];
  assert.equal(editAdr(adr('title: X', 'status: proposed', 'traits:'), { revision: 3, check: 'check: x', instructions: lines }), adr('title: X', 'status: proposed', 'revision: 3', 'check: x', ...lines, 'traits:'));
  assert.equal(editAdr(adr('title: X'), { revision: 3 }), adr('revision: 3', 'title: X'));
  assert.equal(editAdr(adr('status: x'), { instructions: lines }), adr(...lines, 'status: x'));
});

test('editAdr: replaces or removes the instructions; removing what is absent changes nothing', () => {
  const text = adr('revision: 1', 'instructions:', '  - A.', 'traits:');
  assert.equal(editAdr(text, { instructions: ['instructions:', '  - B.'] }), text.replace('A.', 'B.'));
  assert.equal(editAdr(text, { instructions: null }), adr('revision: 1', 'traits:'));
  assert.equal(editAdr(adr('status: x'), { check: null, instructions: null }), adr('status: x'));
});

test('editAdr: keeps CRLF line endings', () => {
  assert.equal(
    editAdr('---\r\nstatus: x\r\n---\r\n', { revision: 4, check: 'check: x', instructions: ['instructions:', '- A.'] }),
    '---\r\nstatus: x\r\nrevision: 4\r\ncheck: x\r\ninstructions:\r\n- A.\r\n---\r\n',
  );
});

test('editAdr: refuses an unreadable frontmatter, with the code of what it had to write', () => {
  assert.throws(() => editAdr('none', { revision: 1 }), hasCode('E206'));
  assert.throws(() => editAdr('none', { check: 'check: x' }), hasCode('E207'));
  assert.throws(() => editAdr('none', { instructions: [] }), hasCode('E209'));
});

// "Classification order" and "Only the revision is compared"

const category = (copy: string, shipped: string) => compareAdr(copy, shipped).category;

test('compareAdr: classification order', () => {
  assert.equal(category('no frontmatter', adr('revision: 9')), 'unreadable');
  assert.equal(category(adr('revision: 0'), adr('revision: 0')), 'undetermined');
  assert.equal(category(adr('status: proposed'), adr('revision: 1')), 'undetermined');
  assert.equal(category(adr('revision: 1'), adr('status: proposed')), 'undetermined');
  assert.equal(category(adr('revision: 1'), 'no frontmatter'), 'undetermined');
  assert.equal(category(adr('revision: 1'), adr('revision: 2')), 'revised');
  assert.equal(category(adr('revision: 3'), adr('revision: 2')), 'unchanged');
  assert.equal(category(adr('status: accepted', 'revision: 2', 'authors:', '- Jane'), adr('status: proposed', 'revision: 2', 'authors: []')), 'unchanged');
});

test('compareAdr: an up-to-date copy whose check or instructions differ', () => {
  const shipped = adr('revision: 1', 'check: x', 'instructions:', '- A.');
  assert.deepEqual(compareAdr(adr('status: accepted', 'revision: 1', 'check: x'), shipped), {
    category: 'instructions',
    status: 'accepted',
    instructions: { from: null, to: { lines: ['instructions:', '- A.'], texts: ['A.'] } },
  });
  assert.equal(category(adr('revision: 1'), shipped), 'check');
  // Another indentation is another text, as `apply` writes the track's lines.
  assert.equal(category(adr('revision: 1', 'check: x', 'instructions:', '  - A.'), shipped), 'instructions');
});

// "Same trait keys", seen through the category: carried when they are the same

const traits = (status: string, revision: number, ...lines: string[]) => adr(`status: ${status}`, `revision: ${revision}`, ...lines);
const ruled = (...lines: string[]) => traits('accepted', 1, ...lines);
const revised = (...lines: string[]) => traits('proposed', 2, ...lines);
const REVIEW = ['traits:', '  review:', '    by:', '    approvals:'];

test('carried: only an accepted ruling, whatever its values', () => {
  const values = ['traits:', '  review:', '    by: [a, b]', '    approvals:', '      min: 1'];
  assert.deepEqual(compareAdr(ruled(...values), revised(...REVIEW, 'check: x')), {
    category: 'carried', status: 'accepted', from: 1, to: 2, check: { from: null, to: 'check: x' },
  });
  assert.equal(category(traits('rejected', 1, ...values), revised(...REVIEW)), 'revised');
});

test('revised: a key added, removed, renamed or turned into a mapping', () => {
  const copy = ruled('traits:', '  review:', '    by: maintainer', '    approvals: 0');
  for (const shipped of [[...REVIEW, '    bots:'], REVIEW.slice(0, 3), [...REVIEW.slice(0, 3), '    count:'], ['traits:', '  merge:', '    by:', '    approvals:'], ['traits:', '  review:', '    by:', '      kind:', '    approvals:']]) {
    assert.equal(category(copy, revised(...shipped)), 'revised');
  }
});

test('revised: no key to compare', () => {
  assert.equal(category(ruled(), revised()), 'revised');
  assert.equal(category(ruled('traits: {}'), revised('traits: {}')), 'revised');
  assert.equal(category(ruled(), revised(...REVIEW)), 'revised');
});

// "Revisions that ask for a new ruling" (trivoallan/ontrack#445)

const at = (revision: number, ...lines: string[]) => traits('proposed', revision, ...lines, ...REVIEW);

test('rule again: a listed revision the repository has not ruled on makes an accepted ruling revised', () => {
  assert.deepEqual(compareAdr(ruled(...REVIEW), at(2, 'rule_again: [2]')), { category: 'revised', status: 'accepted', from: 1, to: 2, ruleAgain: [2] });
  // Jumping over the listed revision, or over several.
  assert.deepEqual(compareAdr(ruled(...REVIEW), at(5, 'rule_again: [2, 4]')).ruleAgain, [2, 4]);
  assert.equal(category(traits('accepted', 2, ...REVIEW), at(3, 'rule_again: [2]')), 'carried', 'already ruled on the listed one');
  assert.equal(category(traits('accepted', 2, ...REVIEW), at(2, 'rule_again: [2]')), 'unchanged');
  assert.equal(category(ruled('rule_again: [2]', ...REVIEW), at(2)), 'carried', "the repository's copy asks nothing");
});

test('rule again: the forms of the list', () => {
  for (const lines of [['rule_again: [2, 3] # why'], ['rule_again:', '  - 2', '# a comment', '  - "3"'], ['rule_again:', '- 2', '- 3'], ['rule_again: [2,', '  3]']]) {
    assert.deepEqual(readAdr(at(3, ...lines))?.ruleAgain, { revisions: [2, 3], invalid: [] }, lines.join('|'));
  }
  assert.deepEqual(readAdr(at(3, 'rule_again: 3'))?.ruleAgain, { revisions: [3], invalid: [] });
  for (const lines of [[], ['rule_again:'], ['rule_again: []']]) assert.deepEqual(readAdr(at(3, ...lines))?.ruleAgain, { revisions: [], invalid: [] });
});

test('rule again: an entry that is no revision after the first is invalid, and carries nothing over', () => {
  const invalid = (...lines: string[]) => readAdr(at(3, ...lines))?.ruleAgain.invalid;
  assert.deepEqual(readAdr(at(3, 'rule_again: [1, 2, 4, two, 2.5, -1]'))?.ruleAgain, { revisions: [2], invalid: ['1', '4', 'two', '2.5', '-1'] });
  assert.deepEqual(invalid('rule_again: true'), ['true']);
  assert.deepEqual(invalid('rule_again:', '  -', '  - [2]'), ['null', '[2]']);
  assert.deepEqual(invalid('rule_again:', '  revision: 2'), ['{"revision":2}']);
  assert.deepEqual(invalid('rule_again: [2'), ['[2']);
  // No alias loop stops a command, no text spans two lines, and no second key is lost.
  assert.deepEqual(invalid('rule_again: &a [*a]'), ['&a [*a]']);
  assert.deepEqual(invalid('rule_again: |', '  two', '  three'), ['two three']);
  assert.deepEqual(invalid('rule_again : [2]'), ['rule_again : [2]']);
  assert.deepEqual(readAdr(at(3, 'rule_again: [2]', 'rule_again: [3]'))?.ruleAgain, { revisions: [2], invalid: ['rule_again: [3]'] });
  assert.equal(category(ruled(...REVIEW), at(2, 'rule_again: [3]')), 'revised');
});

test('rule again: the trait keys are not read when the list decides', () => {
  const check = "check: node -e 't ? 0 : 1'";
  assert.equal(compareAdr(ruled(check, ...REVIEW), at(2, 'rule_again: [2]')).invalidYaml, undefined);
});

// "Frontmatter that is not valid YAML" (trivoallan/ontrack#381)

test('invalidYaml: the parser message, with the line and column in the file, of the copy at fault', () => {
  const check = "check: node -e 'const t = JSON.parse(process.env.ONTRACK_TRAITS); process.exit(t.commits?.tool ? 0 : 1)'";
  const why = 'Nested mappings are not allowed in compact mappings (line 4, column 8)';
  assert.deepEqual(compareAdr(ruled(check, ...REVIEW), revised(...REVIEW)).invalidYaml, { copy: why, shipped: null });
  assert.deepEqual(compareAdr(ruled(...REVIEW), revised(check, ...REVIEW)).invalidYaml, { copy: null, shipped: why });
  assert.equal(compareAdr(ruled(...REVIEW), revised()).invalidYaml, undefined);
});
