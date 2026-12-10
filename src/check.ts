// Runs the check command each decided ADR declares in its frontmatter
// (`check:`). ontrack judges nothing itself: it links a failed tool back to
// the decision it enforces.
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { OntrackError } from './errors.ts';
import { adrsInForce, heading } from './instructions.ts';
import type { Adr } from './instructions.ts';

export type CheckResult = { adr: Adr; status: 'pass' | 'fail' | 'unchecked'; output: string[] };

type Mapping = Record<string, unknown>;
const isMapping = (v: unknown): v is Mapping => typeof v === 'object' && v !== null && !Array.isArray(v);

// Adds `from` into `into`, key by key. E203 has already refused two ADRs
// deciding one key, so a value never overwrites another: mappings only nest.
// A key that would reach Object.prototype is no trait name and is dropped.
const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
function merge(into: Mapping, from: Mapping) {
  for (const [key, value] of Object.entries(from)) {
    if (UNSAFE.has(key)) continue;
    const here = into[key];
    if (isMapping(here) && isMapping(value)) merge(here, value);
    else into[key] = value;
  }
}

/**
 * The decided traits of the ADRs in force, parsed as YAML and merged into one
 * object: what a check reads in ONTRACK_TRAITS. Only `check` parses values;
 * AGENTS.md still copies each block verbatim. Throws E210 on a block that is
 * not a YAML mapping.
 */
export function decidedTraits(adrs: Adr[]): Mapping {
  const merged: Mapping = {};
  for (const adr of adrs) {
    if (adr.traits === null) continue;
    let value: unknown;
    try {
      value = parse(adr.traits.join('\n'));
    } catch {
      value = undefined;
    }
    if (!isMapping(value)) throw new OntrackError('E210', `${adr.path}: its traits block is not valid YAML; no check ran`);
    merge(merged, value);
  }
  return merged;
}

/**
 * One { adr, status, output } per ADR in force that has a check or decided
 * traits, sorted by reference. `status` is pass, fail or unchecked; `output`
 * holds the lines a failed command printed. A command that exits with 78 is
 * unchecked. Throws, before running anything,
 * when the traits conflict or one block is not valid YAML.
 */
export function runChecks(root: string): CheckResult[] {
  const inForce = adrsInForce(root);
  const traits = JSON.stringify(decidedTraits(inForce));
  return inForce
    .filter((adr) => adr.check || adr.traits)
    .map((adr): CheckResult => {
      if (!adr.check) return { adr, status: 'unchecked', output: [] };
      // ponytail: sequential and without timeout; CI has its own.
      const r = spawnSync(adr.check, {
        shell: true,
        cwd: root,
        // The command learns which ADR it enforces, the path of the `adr:`
        // line, and what the repository decided, so it parses no ADR itself.
        // npm 12 prints `npm notice run` lines on every npx call; warn keeps
        // them out of a failure's output, unless the caller chose a level.
        env: { ...process.env, npm_config_loglevel: process.env.npm_config_loglevel ?? 'warn', ONTRACK_ADR: adr.path, ONTRACK_TRAITS: traits },
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (r.status === 0) return { adr, status: 'pass', output: [] };
      // Reserved (EX_CONFIG): the command had nothing to verify for this ruling.
      if (r.status === 78) return { adr, status: 'unchecked', output: [] };
      const output = [r.stdout, r.stderr].join('').split('\n');
      while (output.length > 0 && output[output.length - 1].trim() === '') output.pop();
      return { adr, status: 'fail', output };
    });
}

/** The contract output (see docs/commands.md). */
export function formatChecks(results: CheckResult[]): string {
  const lines: string[] = [];
  const count = { fail: 0, pass: 0, unchecked: 0 };
  for (const { adr, status, output } of results) {
    count[status] += 1;
    lines.push(`${status.padEnd(11)}${heading(adr)}`);
    if (status !== 'fail') continue;
    lines.push(`  adr: ${adr.path}`, `  check: ${adr.check}`, ...output.map((l) => `  | ${l}`));
  }
  lines.push(`${count.fail} failed, ${count.pass} passed, ${count.unchecked} unchecked`);
  return `${lines.join('\n')}\n`;
}
