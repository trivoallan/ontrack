// How a name given on the command line designates an ADR: `review` looks it up
// among the ADRs the repository holds, `add` among those a track ships. The
// callers report a failure, since what to do next differs.
import { qualify } from './instructions.ts';
import type { Adr } from './instructions.ts';

/** What a name is matched against. */
export type Named = Pick<Adr, 'ref' | 'ns' | 'id'>;

/** The file name of an ADR, without .md: its reference without the namespace, which may hold a `/`. */
export const stem = (adr: Named) => adr.ref.slice(adr.ns.length + 1);

/** The ADRs `name` designates: by reference when it holds a `/`, else by identifier or file name without .md. */
export const matching = <T extends Named>(adrs: T[], name: string): T[] =>
  name.includes('/') ? adrs.filter((a) => a.ref === name) : adrs.filter((a) => a.id === name || stem(a) === name);

// The number an ADR name carries (ADR-0006 → 6), or null.
const numberOf = (name: string) => {
  const digits = /\d+/.exec(name)?.[0];
  return digits === undefined ? null : Number(digits);
};

// Up to three ADRs a name that matches none was likely meant for: same
// number first (`ADR-6` for ADR-0006), else the slug as a substring
// (`commits` for engineering/ADR-0006-commits).
function closest<T extends Named>(adrs: T[], name: string): T[] {
  const wanted = name.slice(name.lastIndexOf('/') + 1).replace(/\.md$/, '').toLowerCase();
  const n = numberOf(wanted);
  const slug = wanted.replace(/^adr-?\d*-?/, '');
  const byNumber = n === null ? [] : adrs.filter((a) => numberOf(a.id) === n);
  const bySlug = slug === '' ? [] : adrs.filter((a) => stem(a).toLowerCase().includes(slug));
  return (byNumber.length > 0 ? byNumber : bySlug).slice(0, 3);
}

/** What to do about a name that matches none of `adrs`: the closest ones, or else the command that lists them. */
export function suggestion(root: string, adrs: Named[], name: string): string {
  const near = closest(adrs, name);
  return near.length > 0 ? `did you mean ${near.map((a) => a.ref).join(', ')}?` : qualify(root, 'run `npx ontrack plan --all` to list them');
}
