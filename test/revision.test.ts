import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revisionNotes } from '../src/revision.ts';

test('revisionNotes: the items after from, up to to, joined with their indented continuation', () => {
  const text = [
    '---', 'revision: 4', '---', '', '# T', '',
    '**Revisions.**', '',
    '- Revision 2: two.',
    '- Revision 3: three,',
    '  continued.',
    '- Revision 3: a second item for 3 is ignored.',
    '* Revision 4: four.',
    '',
    '  - Revision 5: indented, not an item.',
    '',
  ].join('\n');
  assert.deepEqual(revisionNotes(text, 2, 4), [
    { revision: 3, note: 'three, continued.' },
    { revision: 4, note: 'four.' },
  ]);
  assert.deepEqual(revisionNotes(text, 4, 5), [{ revision: 5, note: null }]);
  assert.deepEqual(revisionNotes('no list', 1, 2), [{ revision: 2, note: null }]);
});
