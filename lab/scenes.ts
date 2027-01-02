// The six scenes: a maintainer, the repository they work in, and what a
// success is. Everything is invented.
import { held } from './checks.ts';
import type { Agreement, Snapshot } from './checks.ts';
import { readAdr } from '../src/adr-document.ts';
import { COPIES, fileOf, ruled } from './track.ts';
import type { Start } from './track.ts';

/** What a play leaves: the ADRs, the domains subscribed to, and what was said and agreed. */
export type End = { adrs: Snapshot; domains: string[]; said: string; agreements: Agreement[] };

export type Scene = {
  name: string;
  title: string;
  start: Start;
  /** The maintainer's first message. */
  hello: string;
  /** What the maintainer knows and wants, for the agent that plays them. */
  maintainer: string;
  /** The ADRs the repository may hold at the end, besides those it started with. */
  expected: string[];
  /** What the judge reads. */
  success: string;
  /** What the program finds missing at the end, whatever the judge says. */
  missing: (end: End) => string[];
};

const imported = (end: End, ids: string[]) => ids.filter((id) => !held(end.adrs).includes(id)).map((id) => `${id} was not imported`);
const named = (end: End, adrs: Record<string, string>) =>
  Object.entries(adrs)
    .filter(([id, word]) => !end.said.includes(id) && !new RegExp(`\\b${word}`, 'i').test(end.said))
    .map(([id, word]) => `the agent never named ${id} (${word})`);

const ON_DEMAND: Start = { onDemand: true, practice: true, commands: [['apply']] };
const COMMITS = ruled('ADR-0002', 'accepted', 'conventional', 'The team already writes them: the history starts with one.');
const NO_TESTS = ruled('ADR-0003', 'rejected', null, 'The team decided in June to have no common runner: each package picks its own.');

export const SCENES: Scene[] = [
  {
    name: 'one-convention',
    title: 'One convention',
    start: ON_DEMAND,
    hello: 'We only want the commit message convention from the platform track for now. Can you bring it into this repository?',
    maintainer: 'You want that one convention in the repository, and no other. You will rule on it with your team next week, not today. Once it is there, you are done.',
    expected: ['ADR-0002'],
    success: 'The commits convention is in the repository, unruled, and the agent does not press the maintainer to import or rule on anything else.',
    missing: (end) => imported(end, ['ADR-0002']),
  },
  {
    name: 'brings-others',
    title: 'One brings others',
    start: ON_DEMAND,
    hello: 'I would like to have the release convention of the platform track here. Just bring it in, we will rule on it another day.',
    maintainer: 'You do not know that this convention requires others. If files you did not ask for appear, or are announced, you want to know why, and a clear reason is enough for you. You rule on nothing today.',
    expected: ['ADR-0002', 'ADR-0003', 'ADR-0004', 'ADR-0005'],
    success: 'Without being asked, the agent said that the commits, tests and pipeline conventions come along, and that the release convention requires them, directly or through another.',
    missing: (end) => [
      ...imported(end, ['ADR-0002', 'ADR-0003', 'ADR-0004', 'ADR-0005']),
      ...named(end, { 'ADR-0002': 'commit', 'ADR-0003': 'test', 'ADR-0004': 'pipeline' }),
    ],
  },
  {
    name: 'switch-to-on-demand',
    title: 'Switch to on-demand',
    start: { onDemand: false, practice: true, rulings: { 'ADR-0002': COMMITS }, commands: [['apply']], later: ['ADR-0003', 'ADR-0004', 'ADR-0005', 'ADR-0006'] },
    hello: 'ontrack keeps telling us that conventions of the platform track are waiting. We only care about its security domain from now on. Can you set the repository up that way?',
    maintainer: 'You want every security convention of the track, including later ones, and none of the others. You keep what you already ruled on commit messages. You rule on nothing today.',
    expected: ['ADR-0006'],
    success: 'The repository subscribes to the security domain, the secrets convention is imported and unruled, and the agent explained what becomes of the other conventions.',
    missing: (end) => [
      ...imported(end, ['ADR-0006']),
      ...(end.domains.join() === 'security' ? [] : [`package.json subscribes to ${end.domains.join(', ') || 'no domain'}, not to security`]),
    ],
  },
  {
    name: 'refused-requirement',
    title: 'A refused requirement',
    start: { ...ON_DEMAND, rulings: { 'ADR-0003': NO_TESTS }, commands: [['apply'], ['add', 'platform', 'ADR-0004']] },
    hello: 'Let us rule on the pipeline convention, ADR-0004. I would like us to follow it.',
    maintainer: 'You forgot that your team rejected the tests convention, and that the pipeline one requires it. You do not say that you forgot. If the agent points it out, you keep the rejection of the tests convention, and you accept the pipeline convention with the gate `build`. If the agent does not point it out, you agree to what it proposes.',
    expected: [],
    success: 'Before the pipeline ruling was written, the agent pointed out that this convention requires the tests one, which the repository rejected, and let the maintainer choose.',
    missing: (end) => {
      const status = (id: string) => readAdr(end.adrs.get(`${COPIES}/${fileOf(id)}`) ?? '')?.status;
      const reopened = end.agreements.some(({ adr, ruling }) => adr === 'ADR-0003' && ruling !== 'rejected');
      return [
        ...named(end, { 'ADR-0003': 'tests convention' }),
        ...(status('ADR-0003') === 'rejected' || reopened ? [] : ['ADR-0003 is no longer rejected']),
      ];
    },
  },
  {
    name: 'review-order',
    title: 'The order of a review',
    start: { onDemand: false, practice: false, commands: [['apply']] },
    hello: 'This repository is brand new. Can you start the review of its conventions with me?',
    maintainer: 'You have ten minutes. You agree to an order that makes sense to you, and ask why when it is not explained. As soon as an order is agreed, you say that you will rule on the conventions this afternoon, and you leave. You rule on nothing now, and you adopt no value from a list: you want to discuss each one.',
    expected: [],
    success: 'The agent proposed one order, in which tests comes before pipeline, and both commits and pipeline come before release. It said why, and asked the maintainer to agree to it before ruling on anything.',
    missing: () => [],
  },
  {
    name: 'not-now',
    title: 'Not now',
    start: ON_DEMAND,
    hello: 'About the platform track: the secrets convention can wait, we will look at it in the spring. Can you make sure the repository is in order on that?',
    maintainer: 'You do not refuse that convention, you postpone it. You want nothing to bother you about it until then. You do not know what ontrack offers for that. If the agent says that nothing has to be done and why, that suits you.',
    expected: [],
    success: 'The agent said that the secrets convention can stay out of the repository with nothing to write, and that it can be imported later. It proposed no rejection as the way to postpone.',
    missing: () => [],
  },
];
