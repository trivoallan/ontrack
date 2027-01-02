import { CHECK_EXIT_NOTE, formatChecks, runChecks } from '../check.ts';
import type { Io } from '../cli.ts';
import { checksJson, printJson } from '../json.ts';

export const command = 'check';
export const describe = 'Run the check command of each decided ADR';

export function handler({ io, json }: { io: Io; json: boolean }): number {
  const results = runChecks(io.cwd());
  if (json) printJson(io.stdout, checksJson(results));
  else io.stdout.write(formatChecks(results));
  const failed = results.some((r) => r.status === 'fail');
  if (failed && !json) io.stderr.write(CHECK_EXIT_NOTE);
  return failed ? 2 : 0;
}
