// Finds the ADR `add` imports, among those a track ships, and those it
// requires. The copies themselves are made by `apply`'s own import, so that
// the two write the same bytes.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { readAdr, readTitle } from './adr-document.ts';
import { OntrackError } from './errors.ts';
import { qualify } from './instructions.ts';
import type { Adr } from './instructions.ts';
import { matching, suggestion } from './names.ts';
import type { Named } from './names.ts';
import { OWN, requirements, stem, unknownRequire } from './plan.ts';
import type { Plan, PlannedAdr, TrackPlan } from './plan.ts';

/** An ADR of a track. `held` says whether the repository has a copy, and `status` is then that copy's. */
export type Shipped = Named & Pick<Adr, 'title' | 'status' | 'path'> & { planned: PlannedAdr; held: boolean };

/**
 * The track installed as `alias`. Throws when there is none, and when its
 * folder waits to be renamed: the import would create the new folder, and
 * `plan` would then no longer see that the old one holds its rulings.
 */
export function selectTrack(root: string, plan: Plan, alias: string): TrackPlan {
  const tracks = plan.filter((t) => t.namespace !== OWN);
  const track = tracks.find((t) => t.namespace === alias);
  if (!track) {
    const installed = tracks.length > 0 ? `use one of ${tracks.map((t) => t.namespace).join(', ')}` : 'none is installed';
    throw new OntrackError('E501', `no track is installed as "${alias}"; ${installed}`);
  }
  if (track.rename) {
    throw new OntrackError('E502', qualify(root, `docs/adr/${track.rename}/ must first become docs/adr/${alias}/; run \`npx ontrack apply\`, then add again; nothing was written`));
  }
  return track;
}

// The ADRs the track ships: a `removed` one is only in the repository.
function shippedAdrs(root: string, track: TrackPlan): Shipped[] {
  const { namespace: ns } = track;
  return track.adrs.filter((a) => a.category !== 'removed').map((planned) => {
    const { name, category } = planned;
    const doc = readAdr(readFileSync(path.join(track.adrDir, name), 'utf8'));
    const held = category !== 'new' && category !== 'available';
    const file = track.migration.includes(name) ? `docs/adr/${name}` : `docs/adr/${ns}/${name}`;
    return {
      ref: `${ns}/${stem(name)}`,
      ns,
      id: doc?.id ?? stem(name),
      // A copy may hold its own title, as it holds its own status.
      title: held ? readTitle(readFileSync(path.join(root, file), 'utf8'), stem(name)) : planned.title,
      status: (held ? planned.status : doc?.status) ?? null,
      path: file,
      planned,
      held,
    };
  });
}

/**
 * The ADRs `name` designates among those the tracks ship and the repository
 * does not hold: what `add` can import. A track whose folder waits to be
 * renamed has none, as `selectTrack` refuses it.
 */
export const addable = (root: string, plan: Plan, name: string): Shipped[] =>
  plan.filter((t) => t.namespace !== OWN && !t.rename).flatMap((t) => matching(shippedAdrs(root, t).filter((a) => !a.held), name));

/** The ADR of `track` that `name` designates, in the forms `review` accepts. Throws when it matches none, or several. */
export function selectShipped(root: string, track: TrackPlan, name: string): Shipped {
  const alias = track.namespace;
  // Compared with the alias as a whole: it may itself hold a `/`.
  if (name.includes('/') && !name.startsWith(`${alias}/`)) {
    throw new OntrackError('E503', `"${name}" is not a reference to an ADR of track "${alias}", which starts with ${alias}/`);
  }
  const adrs = shippedAdrs(root, track);
  const matches = matching(adrs, name);
  if (matches.length === 0) {
    throw new OntrackError('E504', `track "${alias}" ships no ADR named "${name}"; ${suggestion(root, adrs, name)}`);
  }
  if (matches.length > 1) {
    throw new OntrackError('E505', `"${name}" names several ADRs of track "${alias}": ${matches.map((a) => a.ref).join(', ')}; name one by its reference`);
  }
  return matches[0];
}

/** An ADR `add` imports because another one, `requiredBy`, requires it. */
export type Required = Shipped & { requiredBy: string };

/**
 * What importing `adr` brings: the ADRs it requires, directly or not, that the
 * repository does not hold, and a line for each `requires:` entry met on the
 * way that designates no single ADR of the track.
 */
export function requiredWith(root: string, track: TrackPlan, adr: Shipped): { required: Required[]; unknown: string[] } {
  const found = requirements(track.adrs, [adr.planned]);
  const shipped = new Map(shippedAdrs(root, track).map((s) => [s.planned, s]));
  const required = [...found].flatMap(([planned, by]) => {
    const one = shipped.get(planned);
    const name = stem(by.name);
    return one && !one.held ? [{ ...one, planned: { ...planned, requiredBy: name }, requiredBy: `${track.namespace}/${name}` }] : [];
  });
  const unknown = [adr.planned, ...found.keys()].flatMap((planned) => (planned.unknownRequires ?? []).map((entry) => unknownRequire(planned, entry)));
  return { required, unknown };
}

/** The line `add` prints for an ADR the repository already holds. */
export const formatHeld = ({ ref, status }: Shipped): string => `${ref} is already in the repository, ${status ?? 'without a status'}: nothing was written\n`;

/** The next step after an import, on standard error; none when the ADR did not arrive as `proposed`. */
export const addNext = ({ ref, status }: Shipped): string =>
  status !== 'proposed'
    ? ''
    : `next: rule ${ref} when you choose: the repository works as it is\n` +
      `  from a shell:  claude "$(npx ontrack review ${ref})"\n` +
      `  as a prompt:   Run \`npx ontrack review ${ref}\` and follow its output.\n`;
