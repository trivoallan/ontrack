// The models of what ontrack writes under `--json` (see docs/commands.md,
// "JSON output"). `src/json.ts` builds the documents to these types, the
// tests parse every document with these models, and the JSON Schemas
// published under schema/ are derived from them: the three cannot disagree.
import { z } from 'zod';

export const SCHEMA_BASE = 'https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/';
/** The address of the schema of a document, which the document carries as `$schema`. */
export const schemaOf = (name: string) => `${SCHEMA_BASE}${name}.schema.json`;

// A document: its keys, after the address of its own schema.
const document = <Name extends string, Shape extends z.ZodRawShape>(name: Name, shape: Shape) =>
  z.strictObject({ $schema: z.literal(schemaOf(name)).describe('The address of this schema.'), ...shape });

const text = z.string().nullable();
const revision = z.strictObject({ from: z.number().nullable(), to: z.number().nullable() });

/** An ADR of a track, as `plan` and `apply` describe it. */
const plannedAdr = z.strictObject({
  name: z.string().describe('The file name without `.md`.'),
  title: text,
  domain: text.describe("The domain the track's copy declares; null when it declares none, or for a `removed` ADR."),
  requires: z.array(z.string()).describe("The ADRs of the track that the `requires:` key of the track's copy names, each by its file name without `.md`."),
  unknownRequires: z.array(z.string()).describe('The entries of that key that designate no ADR of the track, or several, as written: the track is at fault, and `pending` does not change.'),
  requiredBy: text.describe('For a `new` ADR that nothing else selects, the ADR that requires it, by its file name without `.md`; null otherwise.'),
  category: z
    .enum(['revised', 'carried', 'new', 'removed', 'undetermined', 'unreadable', 'check', 'instructions', 'available', 'unchanged'])
    .describe('`available` is an ADR of a track imported on demand that the repository has not selected: it is not pending, and `apply` does not import it.'),
  status: text.describe("The status of the repository's copy; null when it has none or states none."),
  revision: revision.nullable().describe('Set for a `revised`, `carried` or `undetermined` ADR.'),
  check: z
    .strictObject({ from: text, to: text })
    .nullable()
    .describe("Set for a `check` ADR, and a `carried` one whose check line differs: the check line of the repository's copy, and the track's."),
  instructions: z
    .strictObject({ from: z.array(z.string()), to: z.array(z.string()) })
    .nullable()
    .describe("Set for a `check`, `instructions`, `revised` or `carried` ADR whose instructions differ: those of the repository's copy, and the track's."),
  invalidYaml: z
    .array(z.strictObject({ path: z.string().describe('The copy, from the repository root.'), error: z.string().describe("The YAML parser's message, with the line and column in the file.") }))
    .describe('For an accepted `revised` ADR whose trait keys decide the category, the copies whose frontmatter is not valid YAML, so that their trait keys could not be compared and the ruling was not carried over; empty otherwise.'),
  ruleAgain: z
    .array(z.number())
    .describe("For an accepted `revised` ADR, the revisions after that of the repository's copy that the track lists under `rule_again:`, as asking for a new ruling whatever the trait keys; empty otherwise."),
  invalidRuleAgain: z
    .array(z.string())
    .describe('The entries of `rule_again:` that are none of the revisions of the ADR after the first: the track is at fault, and no ruling is carried over while there is one. Alone, they do not change `pending`.'),
  changes: z
    .array(z.strictObject({ revision: z.number(), note: text.describe("The `Revision <N>:` item of the track's copy; null when it has none.") }))
    .describe("For a `carried` ADR, what the track says changed at each revision after that of the repository's copy, up to the track's; empty otherwise."),
});

/** An ADR under docs/adr/, as `add`, `check`, `instructions` and `review` describe it. */
const adr = z.strictObject({
  ref: z.string().describe('`<namespace>/<file name without .md>`.'),
  title: text,
  status: text,
  path: z.string(),
});

const visibility = z.enum(['public', 'private']).nullable();
const tracks = z.array(
  z.strictObject({
    namespace: z.string(),
    adrs: z.array(plannedAdr).describe('Every ADR of the track, the unchanged ones too.'),
    rename: z.strictObject({ from: z.string(), to: z.string() }).nullable(),
    migration: z.array(z.string()).describe('The files to move into the folder of the namespace.'),
    visibility: visibility.describe('Who can read the track, as its `ontrack` key declares it; null when undeclared.'),
    domains: z.array(z.string()).describe("The domains the track's ADRs declare, sorted."),
    unknownDomains: z.array(z.string()).describe('The domains the repository subscribes to that no ADR of the track declares; `pending` is then true.'),
  }),
);
const agents = z.array(z.string()).describe('The lines about AGENTS.md, as the text form prints them.');
const pending = z.boolean().describe('True when the exit code is 2.');
const link = z.strictObject({ file: z.string(), line: z.number(), old: z.string(), new: z.string() });

const unresolved = z
  .array(z.strictObject({ ref: z.string().describe('The ADR that holds the entry.'), name: z.string().describe('The entry, as written.') }))
  .describe('The `supersedes:` entries of accepted ADRs that designate no ADR.');

const unknownStatus = z
  .array(z.strictObject({ ref: z.string().describe('The ADR.'), status: z.string().nullable().describe('Its status as written; null when it has none.') }))
  .describe('The ADRs that every command ignores, because their status is not proposed, accepted or rejected.');

const shared = z
  .array(z.strictObject({ key: z.string().describe('The dotted trait key.'), refs: z.array(z.string()).describe('The ADRs that declare it, sorted.') }))
  .describe('The trait keys that ADRs of more than one track declare, before the repository has accepted them all; a warning that does not change the exit code.');

const reread = z
  .array(z.strictObject({ ref: z.string().describe('The decision in force.'), supersedes: z.string().describe('The `revised` ADR it supersedes.') }))
  .describe('The decisions in force that supersede a `revised` ADR, to re-read against the revision; that ADR is not ruled again.');

const rejectedRequired = z
  .array(z.strictObject({ ref: z.string().describe('The `rejected` ADR.'), requiredBy: z.string().describe('The decision in force that requires it.') }))
  .describe('The ADRs the repository rejected while a decision in force requires them, those a decision supersedes left out; a warning that does not change the exit code.');

const own = z.array(adr).describe("The repository's own ADRs, those of docs/adr/local/, which no track ships.");

export const planDocument = document('plan', {
  tracks,
  own,
  unresolved,
  unknownStatus,
  shared,
  reread,
  rejectedRequired,
  agents,
  visibility: visibility.describe("Who can read the repository, as the `ontrack` key of its package.json declares it; null when undeclared."),
  pending,
});

export const applyDocument = document('apply', {
  dryRun: z.boolean(),
  actions: z.array(
    z.strictObject({
      kind: z.enum(['renamed', 'imported', 'moved', 'confirmed', 'carried', 'synced', 'pruned']),
      track: z.string(),
      adr: plannedAdr.nullable().describe('Null for `renamed` and `moved`.'),
      from: text.describe('A path; null for `confirmed`, `carried`, `synced` and `pruned`.'),
      to: z.string(),
    }),
  ),
  links: z.array(link),
  supersedes: z.array(link),
  agents,
  remaining: tracks.describe('The tracks of `ontrack --json plan`, once the actions are done.'),
  next: z
    .strictObject({ proposed: z.number(), revised: z.number(), reread: z.number() })
    .describe('The ADRs left to rule, those to rule again, and the revised ones whose superseding decision is to re-read.'),
  pending,
});

export const addDocument = document('add', {
  adr: adr.describe('The ADR, as the repository holds it once the command is done.'),
  result: z.enum(['imported', 'held']).describe('`held` when the repository already had a copy, which is left as it is: no file is written.'),
  required: z
    .array(adr.extend({ requiredBy: z.string().describe('The reference of the ADR that requires it.') }))
    .describe('The ADRs imported with it, since it requires them, directly or not; empty for `held`.'),
  agents: agents.describe('The lines about AGENTS.md, as `plan` prints them; for `held`, only when the block is missing or out of date.'),
  pending,
});

export const checkDocument = document('check', {
  results: z.array(
    adr.extend({
      check: text.describe('The command; null when the ADR declares none.'),
      result: z.enum(['pass', 'fail', 'unchecked']),
      output: z.array(z.string()).describe('The lines a failed command printed.'),
    }),
  ),
  counts: z.strictObject({ fail: z.number(), pass: z.number(), unchecked: z.number() }),
});

export const instructionsDocument = document('instructions', {
  hint: z.string(),
  decided: z.array(
    adr.extend({
      traits: z.string().describe('The decided traits, as YAML; empty when it has none.'),
      instructions: z.array(z.string()).describe('The instructions for coding agents, in order; empty when it has none.'),
    }),
  ),
  pending: z.array(adr),
  block: z.string().describe('The instructions block, as the text form prints it.'),
});

export const reviewDocument = document('review', {
  kind: z.enum(['import', 'sequence', 'review', 'revision', 'revisions', 'reread', 'supersession', 'none']),
  adrs: z.array(
    z.union([
      z.strictObject({ path: z.string(), title: text }).describe('A new ADR, for `import`.'),
      adr,
      adr.extend({ revision: z.strictObject({ from: z.number(), to: z.number() }) }).describe('For `revision` and `revisions`.'),
      adr
        .extend({ revision: z.strictObject({ from: z.number(), to: z.number() }), supersededBy: z.array(adr).describe('The decisions in force to re-read.') })
        .describe('A superseded ADR, for `reread`.'),
    ]),
  ),
  prompt: text.describe('The prompt, as the text form prints it; null for `none`.'),
});

export const suggestDocument = document('suggest', {
  adrs: z.array(adr).describe('The ADRs the repository holds, in reference order.'),
  new: z.array(z.strictObject({ path: z.string(), title: text })).describe('The ADRs its tracks would import.'),
  prompt: z.string().describe('The prompt, as the text form prints it.'),
});

export const decideDocument = document('decide', {
  adrs: z.array(adr).describe('The ADRs the repository holds, in reference order.'),
  new: z.array(z.strictObject({ path: z.string(), title: text })).describe('The ADRs its tracks would import.'),
  prompt: z.string().describe('The prompt, as the text form prints it.'),
});

export const initDocument = document('init', {
  dryRun: z.boolean(),
  name: z.string().describe("The track's package name."),
  namespace: z.string().describe('The namespace its `ontrack` key proposes: the package name without the scope, unless the key already declared one.'),
  files: z
    .array(z.strictObject({ path: z.string(), action: z.enum(['created', 'updated', 'unchanged']) }))
    .describe('`package.json`, `adr/` and `README.md`, in that order; under `dryRun`, what the run would do.'),
  next: z.string().describe('The next step, as the text form prints it on standard error.'),
});

export const errorDocument = document('error', {
  error: z.strictObject({
    code: text.describe('The code of the error; null for a failure ontrack did not foresee.'),
    message: z.string(),
    docs: text.describe("The address of the code's row on the Error messages page."),
  }),
});

export type PlanDocument = z.infer<typeof planDocument>;
export type ApplyDocument = z.infer<typeof applyDocument>;
export type AddDocument = z.infer<typeof addDocument>;
export type CheckDocument = z.infer<typeof checkDocument>;
export type InstructionsDocument = z.infer<typeof instructionsDocument>;
export type ReviewDocument = z.infer<typeof reviewDocument>;
export type SuggestDocument = z.infer<typeof suggestDocument>;
export type DecideDocument = z.infer<typeof decideDocument>;
export type InitDocument = z.infer<typeof initDocument>;
export type ErrorDocument = z.infer<typeof errorDocument>;

/** The documents, by the name of their schema file: `schema/<name>.schema.json`. */
export const documents = {
  plan: { model: planDocument, title: 'What `ontrack --json plan` prints' },
  apply: { model: applyDocument, title: 'What `ontrack --json apply` prints' },
  add: { model: addDocument, title: 'What `ontrack --json add` prints' },
  check: { model: checkDocument, title: 'What `ontrack --json check` prints' },
  instructions: { model: instructionsDocument, title: 'What `ontrack --json instructions` prints' },
  review: { model: reviewDocument, title: 'What `ontrack --json review` prints' },
  suggest: { model: suggestDocument, title: 'What `ontrack --json suggest` prints' },
  decide: { model: decideDocument, title: 'What `ontrack --json decide` prints' },
  init: { model: initDocument, title: 'What `ontrack --json init --track` prints' },
  error: { model: errorDocument, title: 'What any ontrack command prints on standard error when it fails under `ontrack --json`' },
};

/**
 * The JSON Schema published for a document. The model refuses a key it does
 * not name, so that the tests catch a key added without it; the schema lets
 * it through, since a later version may add one.
 */
export function documentJsonSchema(name: keyof typeof documents): Record<string, unknown> {
  const { model, title } = documents[name];
  return {
    $id: schemaOf(name),
    title,
    ...z.toJSONSchema(model, {
      override: ({ jsonSchema }) => {
        delete jsonSchema.additionalProperties;
      },
    }),
  };
}
