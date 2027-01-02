import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { buildInstructions, formatInstructions, qualify } from '../../src/instructions.ts';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Relative path to content. */
export type Files = Record<string, string>;

const roots: string[] = [];

/** Removes every repository built so far. Call from `after()`. */
export function cleanup(): void {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
}

/**
 * Writes `files` ({ relative path: content }) under a new temporary root,
 * with the bin npm links when a repository installs ontrack, so printed commands
 * say `npx ontrack`. Delete `node_modules/.bin/ontrack` to test without it.
 */
export function makeTree(files: Files): string {
  const root = mkdtempSync(path.join(tmpdir(), 'ontrack-'));
  roots.push(root);
  for (const [rel, content] of Object.entries({ 'node_modules/.bin/ontrack': '', ...files })) {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

/**
 * A repository depending on `tracks` ({ alias: { file: content } }) installed
 * with an `ontrack` key and `adr: "adr"`, plus `local` files under the root.
 * `ontrack` is the key of the repository's own package.json.
 */
export function makeRepository({
  tracks = {},
  local = {},
  ontrack,
}: { tracks?: Record<string, Files>; local?: Files; ontrack?: unknown } = {}): string {
  const files: Files = {
    'package.json': JSON.stringify({
      name: 'repository',
      devDependencies: Object.fromEntries(Object.keys(tracks).map((a) => [a, '1'])),
      ontrack,
    }),
    ...local,
  };
  for (const [alias, adrs] of Object.entries(tracks)) {
    files[`node_modules/${alias}/package.json`] = JSON.stringify({
      name: alias,
      ontrack: { namespace: alias, adr: 'adr' },
    });
    for (const [name, content] of Object.entries(adrs)) {
      files[`node_modules/${alias}/adr/${name}`] = content;
    }
  }
  return makeTree(files);
}

/** Sets the `ontrack` key of the repository's own package.json, which it writes when there is none; returns the root. */
export function declare(root: string, ontrack: unknown): string {
  const file = path.join(root, 'package.json');
  const manifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { name: 'repository' };
  writeFileSync(file, JSON.stringify({ ...manifest, ontrack }));
  return root;
}

/** A minimal ADR with the given revision (omit it for none) and optional title. */
export const adr = (revision?: number, status = 'proposed', title?: string) =>
  [
    '---',
    `status: ${status}`,
    ...(revision === undefined ? [] : [`revision: ${revision}`]),
    ...(title === undefined ? [] : [`title: ${title}`]),
    '---',
    '',
    'Body.',
    '',
  ].join('\n');

/** Writes a current instructions block into the repository's AGENTS.md; returns the root. */
export function withAgents(root: string, { before = '', after = '' }: { before?: string; after?: string } = {}): string {
  const block = qualify(root, formatInstructions(buildInstructions(root)));
  writeFileSync(path.join(root, 'AGENTS.md'), before + block + after);
  return root;
}
