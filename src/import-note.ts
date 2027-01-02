// What `add` and the prompts say before an `apply` that would import more than
// the ADRs the repository picked (trivoallan/ontrack#477). Importing a whole
// track stays the default: the text says what would come, and how to leave it out.
import type { Plan } from './plan.ts';

/** The ADRs of each track that come only because the track is not imported on demand, when there are any. */
export function byDefault(plan: Plan): { track: string; count: number }[] {
  return plan
    .map(({ namespace, adrs }) => ({ track: namespace, count: adrs.filter((a) => a.byDefault).length }))
    .filter(({ count }) => count > 0);
}

const entry = (tracks: string[]) => `"ontrack": { "import": { ${tracks.map((t) => `"${t}": {}`).join(', ')} } }`;

/** The lines `add` prints on standard error before its next step, about the track it imported from; empty when nothing else would come. */
export function importNote(plan: Plan, alias: string): string {
  const found = byDefault(plan).find(({ track }) => track === alias);
  if (!found) return '';
  const others = found.count === 1 ? 'another ADR' : `${found.count} other ADRs`;
  return `note: \`npx ontrack apply\` would import ${others} of ${alias}, and a ruling ends with it\n` +
    `  to leave out those you do not pick, write in package.json:  ${entry([alias])}\n`;
}

/** What a prompt that leads to `apply` adds after its steps; empty when nothing would come by default. */
export function importReminder(plan: Plan): string {
  const found = byDefault(plan);
  if (found.length === 0) return '';
  const counts = found.map(({ track, count }) => `${count} of the track \`${track}\``).join(', ');
  return `
\`npx ontrack apply\` would also import ADRs this repository does not hold yet: ${counts}. Before you run it, tell the user, and ask whether to import them too, with a question tool such as \`AskUserQuestion\` when you have one. To leave out those the user does not pick, first add this to what this repository's package.json holds: \`${entry(found.map(({ track }) => track))}\`. \`npx ontrack add <track> <adr>\` then imports one.
`;
}
