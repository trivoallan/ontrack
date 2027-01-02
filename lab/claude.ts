// Runs one turn of a Claude Code session, on the subscription of the person who
// starts the lab, and reads the events it prints.
import { spawnSync } from 'node:child_process';
import { z } from 'zod';

const MINUTES = 15;

/** Claude Code did not answer, or answered out of form. It proves nothing about ontrack. */
export class Stopped extends Error {}

const part = z.looseObject({
  type: z.string(),
  text: z.string().optional(),
  id: z.string().optional(),
  name: z.string().optional(),
  input: z.record(z.string(), z.unknown()).optional(),
  tool_use_id: z.string().optional(),
  content: z.unknown().optional(),
});
const event = z.looseObject({
  type: z.string(),
  subtype: z.string().optional(),
  message: z.looseObject({ content: z.union([z.string(), z.array(part)]) }).optional().catch(undefined),
  is_error: z.boolean().optional(),
  result: z.string().optional().catch(undefined),
  structured_output: z.unknown().optional(),
  mcp_servers: z.array(z.looseObject({ name: z.string() })).optional(),
});
type Event = z.infer<typeof event>;

function parsed(line: string): Event {
  try {
    return event.parse(JSON.parse(line));
  } catch {
    throw new Stopped(`claude printed an event the lab cannot read: ${line.slice(0, 200)}`);
  }
}

// The lab runs on the subscription of the person who starts it, never on a
// billed key or another provider.
const BILLED = /^(ANTHROPIC_|CLAUDE_CODE_USE_)/;
function environment(): NodeJS.ProcessEnv {
  const kept = Object.entries(process.env).filter(([name]) => !BILLED.test(name));
  // The person's own git configuration may sign commits or run hooks, and npx
  // must never fetch a published ontrack.
  return { ...Object.fromEntries(kept), CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', GIT_CONFIG_GLOBAL: '/dev/null', npm_config_offline: 'true' };
}

// The first version that can keep the file tools in the repository.
const OLDEST = '2.1.314';
/** Stops when Claude Code is missing, or too old to confine the agent. */
export function needsClaude(): void {
  const run = spawnSync('claude', ['--version'], { env: environment(), encoding: 'utf8' });
  if (run.error) throw new Stopped(`claude did not run: ${run.error.message}`);
  const version = /^\d+\.\d+\.\d+/.exec(run.stdout)?.[0];
  if (!version || version.localeCompare(OLDEST, 'en', { numeric: true }) < 0) throw new Stopped(`Claude Code ${version ?? 'of an unknown version'} cannot confine the agent: the lab needs ${OLDEST} or later`);
}

/** One turn of one session: the events Claude Code printed, and the last one. */
export function claude(message: string, cwd: string, options: string[]): { events: Event[]; result: Event } {
  const args = ['--print', '--output-format', 'stream-json', '--verbose', '--strict-mcp-config', ...options];
  const run = spawnSync('claude', args, { input: message, cwd, env: environment(), encoding: 'utf8', timeout: MINUTES * 60_000, maxBuffer: 2 ** 28 });
  if (run.error) throw new Stopped(`claude did not run to its end: ${run.error.message}`);
  const events = run.stdout.split('\n').filter((line) => line.startsWith('{')).map(parsed);
  const result = events.find((e) => e.type === 'result');
  if (run.status !== 0 || !result || result.is_error) throw new Stopped(result?.result || run.stderr.trim().slice(-500) || 'claude stopped without an answer');
  const servers = events.find((e) => e.subtype === 'init')?.mcp_servers ?? [];
  if (servers.length > 0) throw new Stopped(`unexpected MCP servers: ${servers.map((s) => s.name).join(', ')}`);
  return { events, result };
}

export function structured<T>(model: z.ZodType<T>, { structured_output }: Event, who: string): T {
  const parsed = model.safeParse(structured_output);
  if (!parsed.success) throw new Stopped(`${who} did not answer in the expected form`);
  return parsed.data;
}
// Claude Code knows no draft by its address: it refuses a schema that names one.
export const schema = (model: z.ZodType) => JSON.stringify({ ...z.toJSONSchema(model), $schema: undefined });

export const partsOf = (events: Event[], type: string) =>
  events.flatMap((e) => (e.type === type && Array.isArray(e.message?.content) ? e.message.content : []));
export const textOf = (content: unknown): string =>
  typeof content === 'string' ? content : Array.isArray(content) ? content.map((c: { text?: string }) => c.text ?? '').join('') : '';
