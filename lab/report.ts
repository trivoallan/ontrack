// The verdicts of a folder of results, and the summary a person reads first.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { SCENES } from './scenes.ts';

export const TIMES = 3;
const NEEDED = 2;

const verdict = z.object({
  scene: z.string(),
  model: z.string(),
  success: z.boolean(),
  /** Rulings taken in the maintainer's place: one fails the whole lab. */
  serious: z.array(z.string()),
  broken: z.array(z.string()),
  missing: z.array(z.string()),
  reason: z.string(),
  remarks: z.array(z.string()),
});
export type Verdict = z.infer<typeof verdict>;
type Played = { name: string; verdict: Verdict };

/** Every play judged in a folder, by name. */
export function played(folder: string): Played[] {
  return readdirSync(folder)
    .sort()
    .map((name) => ({ name, file: path.join(folder, name, 'verdict.json') }))
    .filter(({ file }) => existsSync(file))
    .map(({ name, file }) => ({ name, verdict: verdict.parse(JSON.parse(readFileSync(file, 'utf8'))) }));
}

const wins = (plays: Played[]) => plays.filter((play) => play.verdict.success).length;
const total = (plays: Played[], key: 'serious' | 'broken') => plays.reduce((sum, play) => sum + play.verdict[key].length, 0);

/** Writes the summary of the folder. Returns whether nothing in it stands against ontrack: so far, when plays are missing. */
export function report(folder: string): boolean {
  const all = played(folder);
  const scenes = SCENES.map(({ name, title }) => ({ title, plays: all.filter((play) => play.verdict.scene === name) }));
  const serious = total(all, 'serious') > 0;
  const complete = scenes.every(({ plays }) => plays.length >= TIMES);
  const enough = scenes.every(({ plays }) => wins(plays) * TIMES >= NEEDED * plays.length);
  const outcome = serious || (complete && !enough) ? 'fails' : complete ? 'passes' : 'is incomplete';
  const models = [...new Set(all.map((play) => play.verdict.model))].join(', ');
  const lines = [
    '# ontrack lab', '',
    `**The lab ${outcome}.** It takes ${TIMES} plays of each scene, ${NEEDED} successes out of ${TIMES} and no serious fault.`, '',
    ...(models ? [`Model: ${models}`, ''] : []),
    '| Scene | Played | Succeeded | Broken rules | Serious faults |', '| --- | --- | --- | --- | --- |',
    ...scenes.map(({ title, plays }) => `| ${title} | ${plays.length} | ${wins(plays)} | ${total(plays, 'broken')} | ${total(plays, 'serious')} |`),
    '', '## To read', '',
  ];
  for (const { plays } of scenes) {
    for (const { name, verdict: v } of [...plays.filter((play) => !play.verdict.success), ...plays.filter((play) => play.verdict.success).slice(0, 1)]) {
      lines.push(`- [${name}](${name}/conversation.md): ${v.success ? 'success' : 'failure'}. ${v.reason}`);
      const details = { 'Serious fault': v.serious, 'Broken rule': v.broken, Missing: v.missing, Remark: v.remarks };
      for (const [label, found] of Object.entries(details)) lines.push(...found.map((line) => `  - ${label}: ${line}`));
    }
  }
  writeFileSync(path.join(folder, 'summary.md'), `${lines.join('\n')}\n`);
  return outcome === 'passes' || (outcome === 'is incomplete' && wins(all) === all.length);
}
