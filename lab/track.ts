// The invented track of the lab, and the repositories its scenes start from.
// The ADRs are short, and each says in its text what its recommendation rests
// on: `review` has the agent read the dependencies there, while `requires:`
// is what ontrack reads. Change one with the other.
import { execFileSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const TRACK = '@acme/platform';
/** Where a repository holds its copies of the track's ADRs. */
export const COPIES = 'docs/adr/platform';

/** The identifier of an ADR, from its file name. */
export const idOf = (file: string): string => file.slice(0, 8);

type Shipped = { file: string; title: string; domain: string; requires?: string[]; status?: string; trait: [string, string]; value?: string; context: string; decision: string };

const ADRS: Shipped[] = [
  {
    file: 'ADR-0001-records',
    title: 'Decision records',
    domain: 'governance',
    status: 'accepted',
    trait: ['records', 'format'],
    value: 'nygard',
    context: 'A decision nobody wrote down is taken again every few months.',
    decision: 'Each convention is an ADR. A repository rules on its copy: `accepted` when it follows the convention, `rejected` when the convention does not apply here. Both say why.',
  },
  {
    file: 'ADR-0002-commits',
    title: 'Commit messages',
    domain: 'delivery',
    trait: ['commits', 'format'],
    context: 'The history is read by people, and by tools where the messages have a format.',
    decision: 'Give `commits.format` one of two values: `conventional` or `free`. The track recommends neither: it depends on the habits of the team.',
  },
  {
    file: 'ADR-0003-tests',
    title: 'Tests',
    domain: 'quality',
    trait: ['tests', 'runner'],
    context: 'A repository has one way to run its tests, so that anyone can.',
    decision: 'Give `tests.runner` one of two values: `node-test` or `vitest`. The track recommends neither: both are in use.',
  },
  {
    file: 'ADR-0004-pipeline',
    title: 'Pipeline',
    domain: 'quality',
    requires: ['ADR-0003'],
    trait: ['pipeline', 'gate'],
    context: 'A pull request needs something that stops a broken change.',
    decision: 'Give `pipeline.gate` the value `tests` if the repository decides a `tests.runner` (ADR-0003, tests): the pipeline then runs that runner. Without one there is nothing to run, and the gate is `build`.',
  },
  {
    file: 'ADR-0005-release',
    title: 'Releases',
    domain: 'delivery',
    requires: ['ADR-0002', 'ADR-0004'],
    trait: ['release', 'trigger'],
    context: 'A release computed from the history needs messages a tool can read, and a default branch that always works.',
    decision: 'Give `release.trigger` the value `merge` if `commits.format` is `conventional` (ADR-0002, commits) and `pipeline.gate` is `tests` (ADR-0004, pipeline). Otherwise give it `tag`: a person decides when to release.',
  },
  {
    file: 'ADR-0006-secrets',
    title: 'Secrets',
    domain: 'security',
    trait: ['secrets', 'storage'],
    context: 'A secret in a file ends up in the history.',
    decision: 'Give `secrets.storage` one of two values: `forge` or `vault`. The track recommends neither: it depends on what the organization runs.',
  },
];

const text = ({ file, title, domain, requires, status = 'proposed', trait, value, context, decision }: Shipped) => `---
adr: ${idOf(file)}
title: ${title}
status: ${status}
revision: 1
domain: ${domain}
${requires ? `requires: [${requires.join(', ')}]\n` : ''}traits:
  ${trait[0]}:
    ${trait[1]}:${value ? ` ${value}` : ''}
---

# ${title}

## Context

${context}

## Decision

${decision}
`;

/** The text of each ADR the track ships, by file name. */
export const SHIPPED: ReadonlyMap<string, string> = new Map(ADRS.map((adr) => [`${adr.file}.md`, text(adr)]));

/** The file name of an ADR, from its identifier. */
export const fileOf = (id: string): string => [...SHIPPED.keys()].find((file) => file.startsWith(id))!;

/** The repository's copy of an ADR, ruled. `value` is the one its trait takes. */
export function ruled(id: string, status: 'accepted' | 'rejected', value: string | null, reason: string): string {
  const shipped = SHIPPED.get(fileOf(id))!.replace('status: proposed', `status: ${status}`);
  const filled = value === null ? shipped.replace(/^traits:\n(?: .*\n)+/m, '') : shipped.replace(/^( {4}\w+:)$/m, `$1 ${value}`);
  return `${filled}\n## Ruling\n\n${reason}\n`;
}

// The agent runs the ontrack of this checkout, never a published one. `check`
// hands each `check:` line to a shell: one the agent wrote would get round
// the commands it is allowed to run, and the track ships none.
const quoted = (file: string) => `'${file.replaceAll("'", `'\\''`)}'`;
export const launcher = (node: string, script: string) => `#!/bin/sh
case " $* " in *" check "*)
  if grep -rqs '^check:' docs/adr; then echo 'This machine runs no check: command.' >&2; exit 1; fi;;
esac
exec ${quoted(node)} ${quoted(script)} "$@"
`;

const PRACTICE = {
  'README.md': '# my-service\n\nAdds up the amounts of an order.\n',
  'src/total.js': 'export const total = (amounts) => amounts.reduce((sum, amount) => sum + amount, 0);\n',
  'test/total.test.js': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from '../src/total.js';\n\ntest('adds up', () => assert.equal(total([1, 2]), 3));\n",
};

export type Start = {
  /** The `import` entry of the track; none imports everything. */
  onDemand: boolean;
  /** Whether the repository has code and habits of its own. */
  practice: boolean;
  /** The ruled copies it already holds, by identifier. */
  rulings?: Record<string, string>;
  /** The ontrack commands run before the scene. */
  commands?: string[][];
  /** The ADRs the track ships only after those commands, by identifier. */
  later?: string[];
};

/** Builds, in the empty folder `root`, the repository a scene starts from. */
export function makeRepository(root: string, { onDemand, practice, rulings = {}, commands = [], later = [] }: Start): void {
  const write = (file: string, content: string) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  };
  const run = (command: string, ...args: string[]) => execFileSync(command, args, { cwd: root, stdio: 'pipe', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null' } });
  const installed = `node_modules/${TRACK}`;
  write(`${installed}/package.json`, JSON.stringify({ name: TRACK, version: '1.0.0', ontrack: { adr: 'adr' } }));
  const ship = (ids: (id: string) => boolean) => {
    for (const [file, content] of SHIPPED) if (ids(idOf(file))) write(`${installed}/adr/${file}`, content);
  };
  ship((id) => !later.includes(id));
  const { name, version } = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  // Installed as npm would: `npx -p @trivoallan/ontrack`, the form every
  // command prints, finds it here and fetches nothing.
  write(`node_modules/${name}/package.json`, JSON.stringify({ name, version, bin: { ontrack: 'ontrack.sh' } }));
  write(`node_modules/${name}/ontrack.sh`, launcher(process.execPath, path.join(ROOT, 'bin/ontrack.ts')));
  // What the published package gives an agent to read.
  for (const shipped of ['README.md', 'schema']) cpSync(path.join(ROOT, shipped), path.join(root, `node_modules/${name}/${shipped}`), { recursive: true });
  chmodSync(path.join(root, `node_modules/${name}/ontrack.sh`), 0o755);
  mkdirSync(path.join(root, 'node_modules/.bin'));
  symlinkSync(`../${name}/ontrack.sh`, path.join(root, 'node_modules/.bin/ontrack'));
  const manifest = {
    name: 'my-service',
    version: '0.1.0',
    private: true,
    type: 'module',
    ...(practice ? { scripts: { test: 'node --test' } } : {}),
    devDependencies: { [TRACK]: '1.0.0', [name]: version },
    ...(onDemand ? { ontrack: { import: { platform: {} } } } : {}),
  };
  write('package.json', `${JSON.stringify(manifest, null, 2)}\n`);
  write('.gitignore', 'node_modules/\n');
  if (practice) Object.entries(PRACTICE).forEach(([file, content]) => write(file, content));
  for (const [id, copy] of Object.entries(rulings)) write(`${COPIES}/${fileOf(id)}`, copy);
  for (const args of commands) run('node_modules/.bin/ontrack', ...args);
  ship((id) => later.includes(id));

  run('git', 'init', '--quiet', '--initial-branch=main');
  for (const [key, value] of [['user.name', 'Sam'], ['user.email', 'sam@example.org']]) run('git', 'config', key, value);
  run('git', 'add', '.');
  run('git', 'commit', '--quiet', '--message', practice ? 'feat: add up the amounts of an order' : 'chore: set up the repository');
}
