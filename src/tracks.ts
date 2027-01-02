import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ZodError } from 'zod';
import { importEntries, ontrackKey, REPOSITORY_KEYS, repositoryManifest, repositoryOntrack, trackManifest } from './schemas.ts';
import type { Visibility } from './schemas.ts';
import { OntrackError } from './errors.ts';

/**
 * An installed package that ships ADRs. Its namespace is the name it is
 * installed under, without the scope: its alias, or its own name.
 */
export type Track = {
  namespace: string;
  declaredNamespace: string | null;
  /** Who can read the track's ADRs, as its `ontrack` key declares it. */
  visibility: Visibility | null;
  /** Whether the repository imports the track's ADRs on demand rather than all of them. */
  onDemand: boolean;
  /** The domains it subscribes to, whose ADRs are all imported; empty unless on demand. */
  domains: string[];
  packageName: string;
  /** Where the package is installed: under its full name, scope included. */
  packageDir: string;
  adrDir: string;
};

/** A dependency: its key in `package.json`, and the package it installs. */
type Dependency = { key: string; packageName: string };

/** The one to move is an alias when there is one: Dependabot updates the other. */
function namespaceClash(namespace: string, one: Dependency, two: Dependency): OntrackError {
  const aliased = ({ key, packageName }: Dependency) => key !== packageName;
  const name = (d: Dependency) => (aliased(d) ? `"${d.key}" (${d.packageName})` : `"${d.key}"`);
  const moved = aliased(one) ? one : two;
  const reinstall =
    one.packageName === two.packageName ? ''
    : `, then install it under ${aliased(moved) ? 'another' : 'an'} alias, such as npm i -D <alias>@npm:${moved.packageName}`;
  const same = reinstall ? '' : 'they are the same package: ';
  return new OntrackError('E116', `tracks ${name(one)} and ${name(two)} have the same namespace "${namespace}"; ${same}run npm uninstall ${moved.key}${reinstall}`);
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * Why the repository's package.json at `manifest` could not be read. A missing
 * file is a wrong directory far more often than a missing manifest: say where
 * to run from. Any other cause is the file's content, and the reader fixes it
 * only when told which.
 */
export function manifestError(manifest: string, err: unknown): OntrackError {
  const [code, why] =
    (err as NodeJS.ErrnoException).code === 'ENOENT' ? ['E101', '; run ontrack from the root of an npm project, or create one there with `npm init -y`']
    : err instanceof SyntaxError ? ['E102', `: it is not valid JSON (${err.message})`]
    : err instanceof ZodError ? ['E103', `: "${err.issues[0].path.join('.')}" must map names to versions`]
    : ['E104', ''];
  return new OntrackError(code, `cannot read ${manifest}${why}`);
}

/**
 * The domains subscribed to, by namespace of a track imported on demand: the
 * entries of `import` under the `ontrack` key of the repository's
 * package.json. Unlike `visibility`, an invalid one is refused: ignoring it
 * would import every ADR of the track.
 */
function subscribedDomains(manifest: string, pkg: unknown): Map<string, string[]> {
  const declared = repositoryOntrack.parse(pkg).ontrack?.import;
  const entries = importEntries.optional().safeParse(declared);
  if (entries.success) return new Map(Object.entries(entries.data ?? {}).map(([alias, { domains = [] }]) => [alias, [...new Set(domains)]]));
  const [issue] = entries.error.issues;
  const [alias, key] = issue.path;
  const entry = `"ontrack.import.${String(alias)}"`;
  const why =
    alias === undefined ? '"ontrack.import" must map namespaces of installed tracks to objects, such as "import": { "<alias>": {} }'
    : issue.code === 'unrecognized_keys' ? `${entry} has an unknown key "${issue.keys[0]}"; "domains" is the only one it takes`
    : key === 'domains' ? `"ontrack.import.${String(alias)}.domains" must be a list of domain names, such as "import": { "${String(alias)}": { "domains": ["<domain>"] } }`
    : `${entry} must be an object, such as "import": { "${String(alias)}": {} }`;
  throw new OntrackError('E114', `cannot read ${manifest}: ${why}`);
}

/**
 * Lists the repository's tracks: npm dependencies whose installed
 * package.json carries an `ontrack` object. Sorted by namespace.
 */
export function discoverTracks(repositoryRoot: string): Track[] {
  const manifest = path.join(repositoryRoot, 'package.json');
  let aliases: string[];
  let repository: unknown;
  try {
    const parsed = repositoryManifest.parse(readJson(manifest));
    aliases = Object.keys({ ...parsed.dependencies, ...parsed.devDependencies });
    repository = parsed;
  } catch (err) {
    throw manifestError(manifest, err);
  }

  const subscriptions = subscribedDomains(manifest, repository);
  const tracks: Track[] = [];
  const installedAs = new Map<string, Dependency>();

  for (const alias of aliases) {
    const pkgDir = path.join(repositoryRoot, 'node_modules', alias);
    let raw: unknown;
    try {
      raw = readJson(path.join(pkgDir, 'package.json'));
    } catch {
      throw new OntrackError('E105', `dependency "${alias}" is not installed; run npm install`);
    }
    const pkg = trackManifest.safeParse(raw);
    if (!pkg.success) {
      const field = pkg.error.issues[0].path.join('.');
      throw new OntrackError('E106', `dependency "${alias}" has an invalid package.json${field && ` ("${field}")`}`);
    }

    const key = ontrackKey.safeParse(pkg.data.ontrack);
    // An issue at the root means `ontrack` is absent or not an object: the
    // dependency is not a track. Any other issue names a field of the key.
    if (!key.success && key.error.issues[0].path.length === 0) continue;

    const namespace = namespaceOf(alias);
    if (namespace === 'local') {
      throw new OntrackError('E108', `track "${alias}" must be installed under another alias: local names the repository's own ADRs`);
    }
    if (!key.success) {
      const field = key.error.issues[0].path.join('.');
      throw new OntrackError('E109', `track "${alias}" has no "${field}" string in its ontrack key`);
    }
    const { adr, namespace: declaredNamespace, visibility } = key.data;
    const adrDir = path.resolve(pkgDir, adr);
    const inside = path.relative(pkgDir, adrDir);
    if (inside.startsWith('..') || path.isAbsolute(inside)) {
      throw new OntrackError('E110', `track "${alias}" declares adr "${adr}" outside its package`);
    }

    const packageName = pkg.data.name;
    const other = installedAs.get(namespace);
    if (other) throw namespaceClash(namespace, other, { key: alias, packageName });
    installedAs.set(namespace, { key: alias, packageName });

    tracks.push({
      namespace,
      declaredNamespace: declaredNamespace ?? null,
      visibility: visibility ?? null,
      onDemand: subscriptions.has(namespace),
      domains: subscriptions.get(namespace) ?? [],
      packageName,
      packageDir: pkgDir,
      adrDir,
    });
  }

  tracks.sort((a, b) => a.namespace.localeCompare(b.namespace));
  const installed = tracks.map((t) => t.namespace);
  for (const alias of subscriptions.keys()) {
    if (installed.includes(alias)) continue;
    const fix = installed.length > 0 ? `use one of ${installed.join(', ')}` : 'none is installed: install it';
    throw new OntrackError('E115', `${manifest}: "ontrack.import" names "${alias}", which is not an installed track; ${fix}, or remove the entry`);
  }
  return tracks;
}

/** A track's default namespace: its package name without the scope (ADR-0040). */
export const namespaceOf = (name: string) => name.replace(/^@[^/]+\//, '');

/**
 * The track that `repositoryRoot` is itself, when its package.json has a name
 * and an `ontrack` key with `adr`: its name and namespace. Null otherwise, or
 * when the file cannot be read (discoverTracks reports that).
 */
export function ownTrack(repositoryRoot: string): { name: string; namespace: string } | null {
  try {
    const pkg = trackManifest.safeParse(readJson(path.join(repositoryRoot, 'package.json')));
    const key = pkg.success ? ontrackKey.safeParse(pkg.data.ontrack) : null;
    if (!pkg.success || !key?.success) return null;
    return { name: pkg.data.name, namespace: key.data.namespace || namespaceOf(pkg.data.name) };
  } catch {
    return null;
  }
}

/**
 * Who can read the repository, as the `ontrack` key of its own package.json
 * declares it; null when it declares nothing, or when the file cannot be read
 * (discoverTracks reports that). Never guessed from anything else.
 */
export function repositoryVisibility(repositoryRoot: string): Visibility | null {
  try {
    const parsed = repositoryOntrack.safeParse(readJson(path.join(repositoryRoot, 'package.json')));
    return (parsed.success && parsed.data.ontrack?.visibility) || null;
  } catch {
    return null;
  }
}

// Whether one slip separates two words, whatever the case: a letter added,
// removed or replaced, or two neighbors swapped. More than one would report
// `export`, which another tool may read, as `import`.
function oneSlip(a: string, b: string): boolean {
  let [x, y] = [a.toLowerCase(), b.toLowerCase()];
  while (x !== '' && x[0] === y[0]) [x, y] = [x.slice(1), y.slice(1)];
  while (x !== '' && x.at(-1) === y.at(-1)) [x, y] = [x.slice(0, -1), y.slice(0, -1)];
  return (x.length <= 1 && y.length <= 1) || (x.length === 2 && x === y[1] + y[0]);
}

/**
 * The `warning:` lines about the `ontrack` key of the repository's own
 * package.json: a value that is not an object, and a key one slip away from
 * one ontrack reads. Any other unknown key is left alone: another tool, or a
 * later version, may read it. Empty when the file cannot be read, which
 * discoverTracks reports.
 */
export function repositoryKeyWarnings(repositoryRoot: string): string {
  let pkg: unknown;
  try {
    pkg = readJson(path.join(repositoryRoot, 'package.json'));
  } catch {
    return '';
  }
  const key = (pkg as { ontrack?: unknown } | null)?.ontrack;
  if (key === undefined) return '';
  if (typeof key !== 'object' || key === null || Array.isArray(key)) {
    return 'warning: package.json: "ontrack" must be an object, such as "ontrack": { "import": { "<alias>": {} } }; it is ignored\n';
  }
  return Object.keys(key)
    .filter((k) => !REPOSITORY_KEYS.includes(k))
    .flatMap((k) => REPOSITORY_KEYS.filter((name) => oneSlip(k, name)).map((name) => `warning: package.json: "ontrack.${k}" is not a key ontrack reads; did you mean "${name}"?\n`))
    .join('');
}
