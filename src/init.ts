// `ontrack init --track`: turns a directory into the skeleton of a track,
// and nothing more. What ontrack requires of a track is an `ontrack` key and
// a directory of ADRs; ADR-0022, ADR-0027 and ADR-0040 add the
// `ontrack-tracks` keyword and the default namespace. Everything else a track
// may want (CI, releases, a check binary) is a decision of its own, which it
// rules by importing a track: nothing here writes it.
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { OntrackError } from './errors.ts';
import { manifestError, namespaceOf } from './tracks.ts';

/** The directory of the ADRs, as the `ontrack` key names it. */
export const ADR_DIR = 'adr';
const KEYWORD = 'ontrack-tracks';

export type InitAction = 'created' | 'updated' | 'unchanged';
export type InitFile = { path: string; action: InitAction };
export type InitPlan = {
  name: string;
  namespace: string;
  files: InitFile[];
  /** What to write, by path; only for the files that change. */
  writes: { path: string; content: string | null }[];
};

// npm's rules for a new package name, as `validate-npm-package-name` applies
// them: lower case, URL-safe, no leading dot or underscore, none of `~'!()*`,
// at most 214 characters, and not a name npm reserves.
const NPM_NAME = /^(?:@[a-z0-9-][a-z0-9-._]*\/)?[a-z0-9-][a-z0-9-._]*$/;
const RESERVED = new Set(['node_modules', 'favicon.ico']);
const nameError = (name: string, fix: string) => new OntrackError('E402', `cannot name the track "${name}": it is not a valid npm package name; ${fix}`);
const validName = (name: string) => name.length <= 214 && NPM_NAME.test(name) && !RESERVED.has(name);

type Manifest = Record<string, unknown>;

function readManifest(file: string): Manifest | null {
  let raw: string;
  try {
    raw = readFileSync(file, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw manifestError(file, err);
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (err) {
    throw manifestError(file, err);
  }
  if (!isObject(value)) throw shapeError(file, 'it must hold a JSON object');
  return value;
}

/** A package.json that parses, with a field of the wrong type. */
const shapeError = (file: string, what: string) => new OntrackError('E405', `cannot use ${file}: ${what}`);

const isObject = (value: unknown): value is Manifest => typeof value === 'object' && value !== null && !Array.isArray(value);

function list(manifest: Manifest, field: string, file: string): unknown[] | undefined {
  const value = manifest[field];
  if (value === undefined || Array.isArray(value)) return value;
  throw shapeError(file, `"${field}" must be a list`);
}

function readme(root: string, name: string, namespace: string): string {
  const installed = installName(name, namespace);
  return [
    `# ${name}`,
    '',
    'An [ontrack](https://github.com/trivoallan/ontrack) track: conventions that a',
    'repository imports as ADRs, then rules on.',
    '',
    '## Use it',
    '',
    'Once the track is published on npm:',
    '',
    '```bash',
    `npm i -D ${installed === name ? name : `${installed}@npm:${name}`}`,
    'npx -p @trivoallan/ontrack ontrack apply',
    '```',
    '',
    `Its ADRs land in \`docs/adr/${namespace}/\`. If another track of the repository`,
    'has that name, install this one under an alias:',
    `\`npm i -D <alias>@npm:${name}\`.`,
    '',
    '## Try it before publishing',
    '',
    'From a repository next to this directory, install the track from it. It',
    'needs no commit and no publish, and each edit shows in the next `plan`:',
    '',
    '```bash',
    `npm i -D ${fileSpec(root, name, namespace)}`,
    'npx -p @trivoallan/ontrack ontrack plan',
    '```',
    '',
    `Publish it before other repositories install it from npm: see [Publish it](${PUBLISH_GUIDE}).`,
    '',
    '## Conventions',
    '',
    'One row per domain, with the numbers of its conventions:',
    '`| **Commits** (0001, 0002) | What a repository gains |`.',
    '',
    '| Domain | What you gain |',
    '| --- | --- |',
    '',
  ].join('\n');
}

/**
 * What `init --track` would do in `root`, without writing. Throws an
 * `OntrackError` when the directory cannot become a track as it is.
 */
export function planInit(root: string, nameOption?: string): InitPlan {
  const manifestPath = path.join(root, 'package.json');
  const manifest = readManifest(manifestPath);
  const ontrack = manifest?.ontrack;
  if (ontrack !== undefined && !isObject(ontrack)) {
    throw shapeError(manifestPath, '"ontrack" must be an object');
  }
  if (ontrack && 'adr' in ontrack) {
    throw new OntrackError('E401', `${manifestPath} already declares a track: its ontrack key has adr ${JSON.stringify(ontrack.adr)}; nothing was written`);
  }

  const existing = manifest?.name;
  if (existing !== undefined && typeof existing !== 'string') {
    throw shapeError(manifestPath, '"name" must be a string');
  }
  if (existing !== undefined && !validName(existing)) throw nameError(existing, `change "name" in ${manifestPath}`);
  if (nameOption !== undefined && existing !== undefined && nameOption !== existing) {
    throw new OntrackError('E404', `${manifestPath} names the package "${existing}", not "${nameOption}"; drop --name, or change the name there`);
  }
  const name = existing ?? nameOption ?? path.basename(path.resolve(root));
  if (!validName(name)) throw nameError(name, 'pass --name');
  const declared = ontrack?.namespace;
  const kept = typeof declared === 'string' && declared !== '';
  const namespace = kept ? declared : namespaceOf(name);
  // It names a folder under docs/adr/, and serves as an npm alias in the next
  // step: an unscoped package name, and never `local`.
  if (namespace === 'local' || namespace.startsWith('@') || !validName(namespace)) {
    const fix = kept ? `change "ontrack.namespace" in ${manifestPath}` : 'pass another --name';
    throw new OntrackError('E403', `cannot use "${namespace}" as the track's namespace: it must be an unscoped npm package name other than "local", which names a repository's own ADRs; ${fix}`);
  }

  const adrPath = path.join(root, ADR_DIR);
  const adrExists = existsSync(adrPath);
  if (adrExists && !statSync(adrPath).isDirectory()) {
    throw new OntrackError('E406', `${adrPath} exists and is not a directory; nothing was written`);
  }

  // A new manifest lists only the ADRs under `files`. An existing one keeps
  // what it publishes: adding `files` would stop publishing the rest.
  let next: Manifest;
  if (manifest === null) {
    next = { name, version: '0.1.0', keywords: [KEYWORD], files: [`${ADR_DIR}/`], ontrack: { adr: ADR_DIR, namespace } };
  } else {
    const keywords = list(manifest, 'keywords', manifestPath);
    const files = list(manifest, 'files', manifestPath);
    next = { ...manifest, name };
    next.keywords = keywords === undefined ? [KEYWORD] : keywords.includes(KEYWORD) ? keywords : [...keywords, KEYWORD];
    if (files !== undefined) {
      const published = files.some((f) => typeof f === 'string' && f.replace(/^\.\//, '').replace(/\/+$/, '') === ADR_DIR);
      next.files = published ? files : [...files, `${ADR_DIR}/`];
    }
    next.ontrack = { ...(ontrack ?? {}), adr: ADR_DIR, namespace };
  }

  const readmeExists = existsSync(path.join(root, 'README.md'));
  const files: InitFile[] = [
    { path: 'package.json', action: manifest === null ? 'created' : 'updated' },
    { path: `${ADR_DIR}/`, action: adrExists ? 'unchanged' : 'created' },
    { path: 'README.md', action: readmeExists ? 'unchanged' : 'created' },
  ];
  // package.json last: it marks the directory as a track, so a failure
  // before it leaves a directory that a plain retry completes.
  const writes = [
    ...(adrExists ? [] : [{ path: `${ADR_DIR}/`, content: null }]),
    ...(readmeExists ? [] : [{ path: 'README.md', content: readme(root, name, namespace) }]),
    { path: 'package.json', content: `${JSON.stringify(next, null, 2)}\n` },
  ];
  return { name, namespace, files, writes };
}

/** Writes what `planInit` planned. A `null` content is a directory. */
export function runInit(root: string, plan: InitPlan): void {
  for (const { path: rel, content } of plan.writes) {
    const target = path.join(root, rel);
    if (content === null) mkdirSync(target, { recursive: true });
    else {
      // Through a temporary file, so that a failed write never truncates it.
      const temporary = `${target}.ontrack-init`;
      writeFileSync(temporary, content);
      renameSync(temporary, target);
    }
  }
}

/** The text form: one line per file. */
export function formatInit(plan: InitPlan, dryRun: boolean): string {
  const verb: Record<InitAction, string> = dryRun
    ? { created: 'to create', updated: 'to update', unchanged: 'unchanged' }
    : { created: 'created', updated: 'updated', unchanged: 'unchanged' };
  return plan.files.map((f) => `${f.path}: ${verb[f.action]}\n`).join('');
}

/** The name to install a track under: its own, or `namespace` as an alias when its own gives another one. */
const installName = (name: string, namespace: string) => (namespace === namespaceOf(name) ? name : namespace);

/** The `file:` install of the track in `root`, quoted for a POSIX shell when its directory's name needs it. */
function fileSpec(root: string, name: string, namespace: string): string {
  const spec = `${installName(name, namespace)}@file:../${path.basename(path.resolve(root))}`;
  return /^[\w@%+=:,./-]+$/.test(spec) ? spec : `'${spec.replaceAll("'", "'\\''")}'`;
}

/**
 * The commands that try the track in `root` from a repository next to it,
 * installed from `file:`, two spaces in.
 */
export function tryFromNeighbour(root: string, name: string, namespace: string): string {
  return `  npm i -D ${fileSpec(root, name, namespace)}\n  npx ontrack plan\n`;
}

/** Where the guide says how to publish a track. */
export const PUBLISH_GUIDE = 'https://trivoallan.github.io/ontrack/write-your-own-track/publish-it/';

/**
 * A first convention, complete and real, that an author can save as is. An
 * agent with no network borrowed the format of a repository's own ADR from
 * `decide`, left out `revision:`, and hard-coded its check
 * (trivoallan/ontrack#395); shown placeholders, another guessed where the
 * recommended value and the check go (trivoallan/ontrack#401). The guide
 * "Write your own track" shows the same one. Its check holds no `: `, which
 * would make the line invalid YAML.
 */
const FIRST_CONVENTION = `---
adr: ADR-0001
title: Commits
status: proposed
revision: 1
check: node -e 'if (!JSON.parse(process.env.ONTRACK_TRAITS).commits?.tool) { console.log("commits.tool is empty"); process.exit(1) }'
supersedes: []
traits:
  commits:
    tool:
---

# Commits

## Context

Without a tool that checks them, commit messages drift, and the history cannot
be filtered.

## Decision

We recommend \`tool: commitlint\`: it refuses a malformed message before the
commit exists.
`;

/** What each part of `FIRST_CONVENTION` asks of a track. */
const FIRST_CONVENTION_FORMAT = [
  '- status: always proposed; each repository that installs the track rules on it',
  '- revision: required, so that plan can compare the copies; raise it with each revision',
  '- traits: what each repository chooses, here `tool`; name the top key after the subject, as `commits`',
  '  plan warns a repository when two tracks declare the same key',
  '  a convention with nothing to choose, such as "a README exists", needs no traits',
  '- recommended value: write it under ## Decision, and leave the key empty in the frontmatter',
  '  each repository fills the key in when it rules',
  '- check: optional, a frontmatter key that holds a command on one line',
  '  it runs in a shell at the root of each repository that accepted the ADR',
  '  it reads what the repository ruled from ONTRACK_TRAITS, a JSON object of every decided trait, here {"commits":{"tool":"commitlint"}}',
  '  never hard-code a value in it',
].map((line) => `${line}\n`).join('');

/**
 * The next step, which the text form writes on standard error: a first
 * convention and its format, then how to try the track and when to publish it.
 * It says that a `file:` install needs no commit and no publish: an agent
 * left the README's npm install unsure which to keep (trivoallan/ontrack#397).
 */
export function initNext(root: string, plan: InitPlan): string {
  return (
    `next: write a first convention in ${ADR_DIR}/, such as this one, saved as ${ADR_DIR}/ADR-0001-commits.md:\n` +
    `\`\`\`markdown\n${FIRST_CONVENTION}\`\`\`\n` +
    FIRST_CONVENTION_FORMAT +
    'then try the track from a repository next to it:\n' +
    tryFromNeighbour(root, plan.name, plan.namespace) +
    '  a file: install needs no commit and no publish, and each edit shows in the next plan\n' +
    '  see https://trivoallan.github.io/ontrack/write-your-own-track/\n' +
    `then publish it before other repositories install it from npm: ${PUBLISH_GUIDE}\n`
  );
}
