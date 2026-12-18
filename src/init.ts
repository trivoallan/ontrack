// `ontrack init --track`: turns a directory into the skeleton of a track,
// and nothing more. What ontrack requires of a track is an `ontrack` key and
// a directory of ADRs; ADR-0022, ADR-0027 and ADR-0032 add the
// `ontrack-tracks` keyword and the default namespace. Everything else a track
// may want (CI, releases, a check binary) is a decision of its own, which it
// rules by importing a track: nothing here writes it.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { OntrackError } from './errors.ts';
import { manifestError } from './tracks.ts';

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

// npm's rules for a package name, as `validate-npm-package-name` applies them
// to a new package: lower case, URL-safe, no leading dot or underscore.
const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

/** A track's default namespace: its package name without the scope (ADR-0032). */
export const namespaceOf = (name: string) => name.replace(/^@[^/]+\//, '');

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

function readme(name: string, namespace: string): string {
  return [
    `# ${name}`,
    '',
    'An [ontrack](https://github.com/trivoallan/ontrack) track: conventions that a',
    'repository imports as ADRs, then rules on.',
    '',
    '## Use it',
    '',
    '```bash',
    `npm i -D ${namespace}@npm:${name}`,
    'npx -p @trivoallan/ontrack ontrack apply',
    '```',
    '',
    `You may install it under another alias than \`${namespace}\`.`,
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
  if (nameOption !== undefined && existing !== undefined && nameOption !== existing) {
    throw new OntrackError('E404', `${manifestPath} names the package "${existing}", not "${nameOption}"; drop --name, or change the name there`);
  }
  const name = existing ?? nameOption ?? path.basename(path.resolve(root));
  if (name.length > 214 || !NPM_NAME.test(name)) {
    throw new OntrackError('E402', `cannot name the track "${name}": it is not a valid npm package name; pass --name`);
  }
  const declared = ontrack?.namespace;
  const namespace = typeof declared === 'string' && declared !== '' ? declared : namespaceOf(name);
  if (namespace === 'local') {
    throw new OntrackError('E403', 'the track\'s namespace would be "local", which names a repository\'s own ADRs; pass another --name');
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
  const writes = [
    { path: 'package.json', content: `${JSON.stringify(next, null, 2)}\n` },
    ...(adrExists ? [] : [{ path: `${ADR_DIR}/`, content: null }]),
    ...(readmeExists ? [] : [{ path: 'README.md', content: readme(name, namespace) }]),
  ];
  return { name, namespace, files, writes };
}

/** Writes what `planInit` planned. A `null` content is a directory. */
export function runInit(root: string, plan: InitPlan): void {
  for (const { path: rel, content } of plan.writes) {
    const target = path.join(root, rel);
    if (content === null) mkdirSync(target, { recursive: true });
    else writeFileSync(target, content);
  }
}

/** The text form: one line per file. */
export function formatInit(plan: InitPlan, dryRun: boolean): string {
  const verb: Record<InitAction, string> = dryRun
    ? { created: 'to create', updated: 'to update', unchanged: 'unchanged' }
    : { created: 'created', updated: 'updated', unchanged: 'unchanged' };
  return plan.files.map((f) => `${f.path}: ${verb[f.action]}\n`).join('');
}

/** The next step, which the text form writes on standard error. */
export function initNext(root: string, plan: InitPlan): string {
  const dir = path.basename(path.resolve(root));
  return (
    `next: write a first convention in ${ADR_DIR}/, then try the track from a repository next to it:\n` +
    `  npm i -D ${plan.namespace}@file:../${dir}\n` +
    '  npx ontrack plan\n' +
    '  see https://trivoallan.github.io/ontrack/write-your-own-track/\n'
  );
}
