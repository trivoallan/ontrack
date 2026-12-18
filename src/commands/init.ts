import type { Argv } from 'yargs';
import type { Io } from '../cli.ts';
import { schemaOf } from '../documents.ts';
import type { InitDocument } from '../documents.ts';
import { OntrackError, USAGE } from '../errors.ts';
import { formatInit, initNext, planInit, runInit } from '../init.ts';
import { qualify } from '../instructions.ts';
import { printJson } from '../json.ts';

export const command = 'init';
export const describe = 'Turn the current directory into the skeleton of a track (--track)';

export const builder = (y: Argv) =>
  y
    // Required: a later version may give `init` alone to a consuming repository.
    .option('track', { type: 'boolean', demandOption: true, describe: 'Scaffold a track: its ontrack key, adr/ and a README' })
    .option('name', { type: 'string', requiresArg: true, describe: 'The package name, when package.json has none (default: the directory name)' })
    .option('dry-run', { type: 'boolean', default: false, describe: 'Print what init would do, write nothing' });

export function handler({ io, json, track, name, dryRun }: { io: Io; json: boolean; track: boolean; name?: string; dryRun: boolean }): number {
  // `demandOption` accepts `--no-track` and `--track=false`.
  if (track !== true) throw new OntrackError(USAGE, 'init needs --track: it only scaffolds a track for now; see ontrack --help');
  const root = io.cwd();
  const plan = planInit(root, name);
  if (!dryRun) runInit(root, plan);
  const next = qualify(root, initNext(root, plan));
  if (json) {
    const document: InitDocument = { $schema: schemaOf('init'), dryRun, name: plan.name, namespace: plan.namespace, files: plan.files, next };
    printJson(io.stdout, document);
  } else {
    io.stdout.write(formatInit(plan, dryRun));
    io.stderr.write(next);
  }
  return 0;
}
