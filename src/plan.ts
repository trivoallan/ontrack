import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { compareRevision, instructionTexts, readCheckLine, readInstructionLines, readRevision, readStatus, readTitle, sameTraitKeys, yamlError } from './revision.ts';
import type { Comparison } from './revision.ts';
import { tryFromNeighbour } from './init.ts';
import { discoverTracks, ownTrack } from './tracks.ts';
import type { Track } from './tracks.ts';
import type { Visibility } from './schemas.ts';
import { OntrackError } from './errors.ts';

/** The namespace of the ADRs a repository writes for itself. */
export const OWN = 'local';

/**
 * What `plan` and `apply` offer when no track is installed, on stderr
 * (see docs/commands.md). It names a public track, so that a repository that
 * has none can run something rather than fill in a placeholder.
 * Worded as an option: an agent read "next:" as a step it had to take
 * (trivoallan/ontrack#341).
 */
export const NO_TRACK_NEXT =
  'optional: a track can rule conventions for this repository, for instance the public engineering track\n' +
  '  npm i -D ontrack-engineering@npm:@trivoallan/ontrack-engineering\n' +
  '  other tracks: https://trivoallan.github.io/ontrack/find-a-track/\n';

/**
 * What `plan` and `apply` write instead of NO_TRACK_NEXT when they run in a
 * track's own directory, which installs no track: an agent read "no track
 * found" there as a broken track (trivoallan/ontrack#396).
 */
export function noTrackNext(root: string): string {
  const track = ownTrack(root);
  if (track === null) return NO_TRACK_NEXT;
  return (
    `this directory is the track ${track.name}: plan and apply run in a repository that installs it, for instance one next to it\n` +
    tryFromNeighbour(root, track.namespace)
  );
}

/**
 * The last line of `plan` and `apply` on standard error when they exit with
 * `2`, which an agent could not tell from a failure (trivoallan/ontrack#396).
 */
export const PLAN_EXIT_NOTE = 'exit code 2: the changes listed above are pending, this is not a failure\n';
export const APPLY_EXIT_NOTE = 'exit code 2: what is listed above still needs a person, this is not a failure\n';

/** Whether the plan holds no track, only the repository's own ADRs. */
export const noTrack = (plan: { namespace: string }[]): boolean => plan.every((t) => t.namespace === OWN);

export type Category = 'revised' | 'carried' | 'new' | 'removed' | 'undetermined' | 'unreadable' | 'check' | 'instructions' | 'unchanged';
/** The `check:` line of the local copy (`from`) and of the track (`to`); null when absent. */
export type CheckChange = { from: string | null; to: string | null };
/** The `instructions:` lines of the local copy (`from`) and of the track (`to`), as written; null when absent. */
export type InstructionsChange = { from: string[] | null; to: string[] | null };
/** A copy whose frontmatter is not valid YAML: its path from the project root, and the parser's message. */
export type InvalidYaml = { path: string; error: string };
/**
 * `from` is set when revised or carried, `to` when revised, carried or undetermined, `check`
 * when the check lines differ (for an up-to-date or a carried copy), `instructions` when the
 * instructions lines differ (for an up-to-date, a revised or a carried copy), `invalidYaml`
 * when an accepted revised copy cannot be carried over because a frontmatter is not valid YAML.
 * `status` is the status of the repository's copy: set when there is one, null when it states none.
 */
export type PlannedAdr = {
  name: string;
  category: Category;
  title: string | null;
  from?: number | null;
  to?: number | null;
  check?: CheckChange;
  instructions?: InstructionsChange;
  invalidYaml?: InvalidYaml[];
  status?: string | null;
};
/**
 * `rename` is the namespace of the folder `apply` moves to `docs/adr/<namespace>/`,
 * when the alias changed. `visibility` is the one the track declares.
 */
export type TrackPlan = { namespace: string; adrDir: string; adrs: PlannedAdr[]; migration: string[]; rename?: string; visibility?: Visibility | null };
export type Plan = TrackPlan[];

const ORDER: Category[] = ['revised', 'carried', 'new', 'removed', 'undetermined', 'unreadable', 'check', 'instructions', 'unchanged'];
const CATEGORY: Record<Comparison, Category> = {
  stale: 'revised',
  'up-to-date': 'unchanged',
  undetermined: 'undetermined',
  unreadable: 'unreadable',
};

// `*.md` files placed directly in `dir` (subdirectories ignored), sorted.
export function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
}

function trackFiles(track: Track): string[] {
  try {
    return markdownFiles(track.adrDir);
  } catch {
    throw new OntrackError('E111', `track "${track.namespace}" has no readable ADR directory ${track.adrDir}`);
  }
}

function planTrack(root: string, track: Track, shipped: string[], rename?: string): TrackPlan {
  const adrRoot = path.join(root, 'docs', 'adr');
  // A pending rename is classified as if it were done: against the old folder.
  const localDir = path.join(adrRoot, rename ?? track.namespace);
  const adrs: PlannedAdr[] = [];
  const migration: string[] = [];

  for (const file of shipped) {
    const upstream = readFileSync(path.join(track.adrDir, file), 'utf8');
    const title = readTitle(upstream, stem(file));
    let localPath = path.join(localDir, file);
    if (!existsSync(localPath)) {
      localPath = path.join(adrRoot, file);
      if (!existsSync(localPath)) {
        adrs.push({ name: file, category: 'new', title });
        continue;
      }
      migration.push(file);
    }
    const local = readFileSync(localPath, 'utf8');
    const result = compareRevision(local, upstream);
    const adr: PlannedAdr = { name: file, category: CATEGORY[result], title, status: readStatus(local) };
    if (adr.category === 'revised') adr.from = readRevision(local);
    if (adr.category === 'revised' || adr.category === 'undetermined') adr.to = readRevision(upstream);
    const instructions = { from: readInstructionLines(local), to: readInstructionLines(upstream) };
    const newInstructions = JSON.stringify(instructions.from) !== JSON.stringify(instructions.to);
    // A revised ADR shows the instructions its new revision brings, so that
    // whoever rules again reads them; `apply` writes them only once ruled.
    if (adr.category === 'revised' && newInstructions) adr.instructions = instructions;
    // An accepted ruling whose trait keys the revision leaves as they were
    // is carried over: `apply` moves its revision, check and instructions,
    // as it does for an up-to-date copy, and the ruling stays.
    if (adr.category === 'revised' && adr.status === 'accepted') {
      if (sameTraitKeys(local, upstream)) {
        adr.category = 'carried';
        const check = { from: readCheckLine(local), to: readCheckLine(upstream) };
        if (check.from !== check.to) adr.check = check;
      } else {
        // Keys that cannot be read are not compared: say why, rather than
        // ask for a ruling with no reason (trivoallan/ontrack#381).
        const invalid = [
          { file: localPath, text: local },
          { file: path.join(track.adrDir, file), text: upstream },
        ].flatMap(({ file, text }) => {
          const error = yamlError(text);
          return error === null ? [] : [{ path: path.relative(root, file).split(path.sep).join('/'), error }];
        });
        if (invalid.length > 0) adr.invalidYaml = invalid;
      }
    }
    if (adr.category === 'unchanged') {
      // The check line and the instructions follow the track; the ruling
      // stays the repository's. A check change names the category.
      const check = { from: readCheckLine(local), to: readCheckLine(upstream) };
      if (newInstructions) Object.assign(adr, { category: 'instructions', instructions });
      if (check.from !== check.to) Object.assign(adr, { category: 'check', check });
    }
    adrs.push(adr);
  }

  for (const file of existsSync(localDir) ? markdownFiles(localDir) : []) {
    if (shipped.includes(file)) continue;
    const local = readFileSync(path.join(localDir, file), 'utf8');
    adrs.push({ name: file, category: 'removed', title: readTitle(local, stem(file)), status: readStatus(local) });
  }
  adrs.sort((a, b) => a.name.localeCompare(b.name));
  return { namespace: track.namespace, adrDir: track.adrDir, adrs, migration, ...(rename ? { rename } : {}), visibility: track.visibility };
}

const rel = (dir: string) => `docs/adr/${dir}/`;

/**
 * For each track with no folder of its own, the orphan folder of docs/adr/
 * (neither local nor an installed alias) that holds at least one file it
 * ships: the folder of the alias it was installed under before. Throws when
 * a track has two candidates, or a folder two tracks.
 */
function findRenames(adrRoot: string, tracks: Track[], shipped: Map<Track, string[]>): Map<Track, string> {
  const renames = new Map<Track, string>();
  if (!existsSync(adrRoot)) return renames;
  const taken = new Set([OWN, ...tracks.map((t) => t.namespace)]);
  const orphans = readdirSync(adrRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !taken.has(entry.name))
    .map((entry) => ({ name: entry.name, files: new Set(markdownFiles(path.join(adrRoot, entry.name))) }));
  const owner = new Map<string, Track>();
  for (const track of tracks) {
    if (existsSync(path.join(adrRoot, track.namespace))) continue;
    const files = shipped.get(track) ?? [];
    const candidates = orphans.filter((o) => files.some((f) => o.files.has(f))).map((o) => o.name);
    if (candidates.length > 1) {
      throw new OntrackError('E112', `track "${track.namespace}" could be renamed from ${candidates.map(rel).join(' or ')}; remove the folder that is not its own`);
    }
    if (candidates.length === 0) continue;
    const [old] = candidates;
    const other = owner.get(old);
    if (other) {
      throw new OntrackError('E113', `${rel(old)} could be renamed to tracks "${other.namespace}" and "${track.namespace}"; create the folder of the one it is not`);
    }
    owner.set(old, track);
    renames.set(track, old);
  }
  return renames;
}

/** What importing each track would change, as data. Reads only. */
export function buildPlan(root: string): Plan {
  const tracks = discoverTracks(root);
  const adrRoot = path.join(root, 'docs', 'adr');
  const files = new Map(tracks.map((track) => [track, trackFiles(track)]));
  const renames = findRenames(adrRoot, tracks, files);
  const plan = tracks.map((track) => planTrack(root, track, files.get(track) ?? [], renames.get(track)));
  // The repository's own ADRs still placed directly in docs/adr/: the root
  // files no track ships. They move to docs/adr/local/, as a last entry
  // that has no ADR to classify.
  const shipped = new Set([...files.values()].flat());
  const own = existsSync(adrRoot) ? markdownFiles(adrRoot).filter((file) => !shipped.has(file)) : [];
  if (own.length > 0) plan.push({ namespace: OWN, adrDir: path.join(adrRoot, OWN), adrs: [], migration: own });
  return plan;
}

/**
 * Whether an ADR needs a change: any category but `unchanged`, and `carried`
 * only when its check or instructions differ, since those reach AGENTS.md
 * and `check`; a carried revision alone leaves the ruling as it is.
 */
const pendingAdr = (a: { category: Category; check?: unknown; instructions?: unknown }) =>
  a.category !== 'unchanged' && (a.category !== 'carried' || a.check !== undefined || a.instructions !== undefined);

/** True when anything in the plan needs a human. */
export function hasPendingChanges(plan: { adrs: { category: Category; check?: unknown; instructions?: unknown }[]; migration: unknown[]; rename?: string }[]): boolean {
  return plan.some((s) => s.rename !== undefined || s.migration.length > 0 || s.adrs.some(pendingAdr));
}

/**
 * What `plan` says of a track's visibility against the repository's, or null
 * when there is nothing to say: only a private track in a repository that is
 * public, or that declares nothing, is reported.
 */
export function visibilityNote(track: { visibility?: Visibility | null }, repository: Visibility | null): string | null {
  if (track.visibility !== 'private' || repository === 'private') return null;
  return repository === 'public' ? 'private track, public repository' : "private track; declare this repository's visibility in its package.json";
}

/** True when a private track is imported into a public repository: a finding that makes `plan` exit with 2. */
export const exposed = (plan: { visibility?: Visibility | null }[], repository: Visibility | null): boolean =>
  repository === 'public' && plan.some((t) => t.visibility === 'private');

export const stem = (file: string) => file.replace(/\.md$/, '');
export const row = (category: string, text: string) => `  ${category.padEnd(12)}  ${text}`;
/** An ADR's name, followed by its title when the name carries no slug of its own. */
export const label = (adr: PlannedAdr) => {
  const name = stem(adr.name);
  return name + (adr.title && !/\d-./.test(name) ? `  ${adr.title}` : '');
};

/**
 * The `- ` / `+ ` lines under a `check`, `instructions`, `revised` or
 * `carried` ADR: the check line that goes and the one that comes, then the
 * instructions that go and come. A `revised` ADR has no check change, only
 * instructions.
 */
export const changeLines = (adr: PlannedAdr): string[] => [
  ...Object.entries({ '-': adr.check?.from, '+': adr.check?.to })
    .filter(([, line]) => line != null)
    .map(([sign, line]) => `    ${sign} ${line}`),
  ...(adr.instructions
    ? [...instructionTexts(adr.instructions.from).map((i) => `    - ${i}`), ...instructionTexts(adr.instructions.to).map((i) => `    + ${i}`)]
    : []),
];

/** The `! ` lines under a `revised` ADR whose trait keys could not be compared, one per copy that is not valid YAML. */
export const invalidYamlLines = (adr: PlannedAdr): string[] =>
  (adr.invalidYaml ?? []).map(({ path: file, error }) => `    ! ${file}: not valid YAML, trait keys not compared: ${error}`);

/**
 * The `! ` line under an `undetermined` ADR: which copy has no usable
 * `revision:`, and what settles it. An agent found the cause only by reading
 * ontrack's code (trivoallan/ontrack#395).
 */
const confirmable = (adr: PlannedAdr): boolean => adr.category === 'undetermined' && typeof adr.to === 'number' && adr.to > 0;

export const undeterminedLines = (adr: PlannedAdr): string[] => {
  if (adr.category !== 'undetermined') return [];
  return [
    confirmable(adr)
      ? `    ! your copy has no revision: if your ruling still holds, apply --confirm ${stem(adr.name)} gives it revision ${adr.to}`
      : "    ! the track's copy has no usable revision: its author adds one, revision: 1 for a first version",
  ];
};

/**
 * The next step of `plan` and `apply` when ADRs are undetermined and their
 * track's copy has a revision: the command that confirms them; none otherwise.
 */
export function confirmNext(plan: Plan): string {
  const names = plan.flatMap((t) => t.adrs.filter(confirmable).map((a) => stem(a.name)));
  if (names.length === 0) return '';
  const s = names.length > 1 ? 's' : '';
  return `next: ${names.length} undetermined ADR${s}: confirm each ruling that still holds\n` + names.map((n) => `  npx ontrack apply --confirm ${n}\n`).join('');
}

/**
 * The contract output (see docs/commands.md). With `all`, the unchanged ADRs
 * get a line too and every ADR line carries the repository's status. With
 * `visibility`, the repository's, a track's lines end with its visibility line
 * when it has one; `apply` leaves it out of its standard output.
 */
export function formatPlan(plan: Plan, { all = false, visibility }: { all?: boolean; visibility?: { repository: Visibility | null } } = {}): string {
  const lines: string[] = plan.some((s) => s.namespace !== OWN) ? [] : ['no track found'];
  for (const track of plan) {
    const counts = ORDER.map((category): [Category, number] => [
      category,
      track.adrs.filter((a) => a.category === category).length,
    ]).filter(([category, n]) => n > 0 || category === 'unchanged');
    if (track.namespace !== OWN) lines.push(`${track.namespace}: ${counts.map(([c, n]) => `${n} ${c}`).join(', ')}`);

    for (const adr of track.adrs) {
      if (adr.category === 'unchanged' && !all) continue;
      const revision = adr.category === 'revised' || adr.category === 'carried' ? ` (revision ${adr.from} → ${adr.to})` : '';
      const status = all ? `${(adr.status ?? '-').padEnd(10)}  ` : '';
      lines.push(row(adr.category, status + label(adr) + revision), ...changeLines(adr), ...invalidYamlLines(adr), ...undeterminedLines(adr));
    }

    if (track.rename) lines.push(`rename: ${rel(track.rename)} → ${rel(track.namespace)}`);
    if (track.migration.length > 0) {
      const n = track.migration.length;
      lines.push(`migration: ${n} file${n === 1 ? '' : 's'} docs/adr/ → docs/adr/${track.namespace}/`);
      for (const file of track.migration) lines.push(row('move', file));
    }
    const note = visibility && visibilityNote(track, visibility.repository);
    if (note) lines.push(`  visibility: ${note}`);
  }
  return `${lines.join('\n')}\n`;
}

/** The lines of `plan --all` on the repository's own ADRs (see docs/commands.md); none when there is none. */
export function formatOwn(own: { ref: string; title: string | null; status: string | null }[]): string[] {
  if (own.length === 0) return [];
  const n = own.length;
  return [
    `${OWN}: ${n} ADR${n === 1 ? '' : 's'} of this repository`,
    ...own.map(({ ref, title, status }) => {
      const name = ref.slice(OWN.length + 1);
      return row('own', `${(status ?? '-').padEnd(10)}  ${name}${title && !/\d-./.test(name) ? `  ${title}` : ''}`);
    }),
  ];
}

/**
 * What `plan` adds to a bare "no track found", so that nothing to do reads as
 * a state rather than a blank (trivoallan/ontrack#347): the count of the
 * repository's own ADRs, and AGENTS.md when its block is up to date.
 */
export function formatSettled(own: number, agentsCurrent: boolean): string {
  const lines = own === 0 ? [] : [`${OWN}: ${own} ADR${own === 1 ? '' : 's'} of this repository, nothing to change`];
  if (agentsCurrent) lines.push('AGENTS.md: instructions block up to date');
  return lines.map((l) => `${l}\n`).join('');
}

/** The lines on the ADRs ontrack ignores for their status (see docs/commands.md); none when there is none. */
export function formatUnknownStatus(unknown: { ref: string; status: string | null }[]): string[] {
  if (unknown.length === 0) return [];
  const n = unknown.length;
  return [
    `status: ${n} ADR${n === 1 ? '' : 's'} ignored, not proposed, accepted or rejected`,
    ...unknown.map(({ ref, status }) => row('unknown', `${ref} (${status === null ? 'no status' : `status: ${status}`})`)),
  ];
}

/**
 * The lines on the trait keys that ADRs of more than one track declare (see
 * docs/commands.md); none when there is none. A warning: the exit code does
 * not change, since the repository may still reject one of the ADRs.
 */
export function formatShared(shared: { key: string; refs: string[] }[]): string[] {
  if (shared.length === 0) return [];
  const n = shared.length;
  return [
    `traits: ${n} key${n === 1 ? '' : 's'} declared by more than one track, rule on them together`,
    ...shared.map(({ key, refs }) => row('shared', `${key} in ${refs.join(', ')}`)),
  ];
}

/** The lines on the `supersedes:` entries that designate no ADR (see docs/commands.md); none when there is none. */
export function formatUnresolved(unresolved: { ref: string; name: string }[]): string[] {
  if (unresolved.length === 0) return [];
  const n = unresolved.length;
  return [
    `supersedes: ${n} reference${n === 1 ? '' : 's'} to no ADR`,
    ...unresolved.map(({ ref, name }) => row('unresolved', `${ref} supersedes ${name}`)),
  ];
}
