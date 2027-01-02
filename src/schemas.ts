// The models of everything ontrack reads from outside (ADR-0005). Nothing
// else lives here: a new field is validated by adding it to its model.
import { z } from 'zod';

const stringMap = z.record(z.string(), z.string());
const filled = z.string().min(1);

/** The repository's package.json: only the two maps ontrack walks. */
export const repositoryManifest = z.looseObject({
  dependencies: stringMap.optional(),
  devDependencies: stringMap.optional(),
});

/**
 * Who can read a package or a repository. Any other value counts as
 * undeclared rather than refused: a typo must not stop discovery.
 */
export const visibility = z.enum(['public', 'private']).optional().catch(undefined);
export type Visibility = 'public' | 'private';

/**
 * The tracks the repository imports on demand, by namespace, each with the domains
 * it subscribes to. An unknown key is refused: it would otherwise select
 * nothing without a word.
 */
export const importEntries = z.record(
  z.string(),
  z.strictObject({
    domains: z.array(filled).optional().describe('The domains whose ADRs are all imported, those the track ships later too: each is the `domain:` of an ADR of the track, in the same case.'),
  }),
);

/**
 * The `ontrack` key of the repository's own package.json: its `visibility`,
 * and the tracks it imports on demand. A key that is not an object declares
 * nothing. `import` stays unknown here, and is parsed with `importEntries`
 * where an invalid one is reported.
 */
const repositoryKey = z.looseObject({ visibility, import: z.unknown().optional() });
/** The keys ontrack reads there, which a mistyped one was meant for. */
export const REPOSITORY_KEYS = Object.keys(repositoryKey.shape);
/** The same key for its names only, where a value that is not an object is reported. */
export const repositoryKeyNames = z.looseObject({ ontrack: z.looseObject({}).optional() });
export const repositoryOntrack = z.looseObject({ ontrack: repositoryKey.optional().catch(undefined) });

/**
 * The `ontrack` key of a track's package.json. Unknown keys are kept, and a
 * `namespace` or `visibility` that is not valid counts as undeclared rather
 * than refused.
 */
export const ontrackKey = z.looseObject({
  adr: z.string(),
  namespace: z.string().optional().catch(undefined),
  visibility,
});

/**
 * An installed dependency's package.json. `ontrack` stays unknown here:
 * whether it is an object decides if the dependency is a track at all, and
 * only then is it parsed with `ontrackKey`.
 */
export const trackManifest = z.looseObject({
  name: z.string(),
  ontrack: z.unknown().optional(),
});

const unquote = (v: string) => v.replace(/^(["'])(.*)\1$/, '$2');
// The title and the status lose the spaces inside their quotes too.
const trimmed = z.string().trim().min(1);
// A sentence, where a `#` is text.
const sentence = z.string().transform((raw) => unquote(raw.trim())).pipe(filled);

/** A value on a line, without its trailing `# comment` nor its quotes; an empty one is refused. */
export const scalar = z.string().transform((raw) => unquote(raw.replace(/(^|\s)#.*$/, '').trim())).pipe(filled);

const revision = z.string().regex(/^\d+$/).transform(Number);

/**
 * The frontmatter values ontrack uses, as the line scanner yields them: raw
 * strings, one per item for a list. The rest of the frontmatter is
 * governance's `mdschema` to check.
 */
export const adrFrontmatter = z.object({
  adr: scalar,
  title: sentence.pipe(trimmed),
  status: scalar.pipe(trimmed),
  revision,
  domain: scalar.pipe(trimmed),
  check: scalar,
  supersedes: z.array(scalar),
  requires: z.array(scalar),
  rule_again: z.array(revision),
  instructions: z.array(sentence),
});

/**
 * The JSON Schema published for track authors (schema/ontrack.schema.json),
 * derived from `ontrackKey` so the two cannot disagree. It applies to a whole
 * package.json, the file an editor can attach a schema to, and constrains its
 * `ontrack` property only.
 */
export function ontrackJsonSchema(): Record<string, unknown> {
  const key = ontrackKey.describe(
    'Declares this package as a track. `adr` is the directory holding the ADRs, as a path relative to the package: it must stay inside the package, a rule ontrack enforces and JSON Schema cannot state. `namespace` is the one the track proposes, for information only. `visibility` says who can read the package: `private` makes `plan` report a repository that is public, or that does not declare its own visibility, in the `ontrack` key of its package.json.',
  );
  return {
    $id: 'https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/ontrack.schema.json',
    title: 'The ontrack key of a track package.json',
    ...z.toJSONSchema(z.looseObject({ ontrack: key.optional() })),
  };
}

/**
 * The JSON Schema published for repositories (schema/repository.schema.json):
 * the `ontrack` key of a package.json that installs tracks, which needs no
 * `adr`. Derived from the models ontrack reads it with.
 */
export function repositoryJsonSchema(): Record<string, unknown> {
  const key = repositoryKey
    .extend({
      import: importEntries
        .optional()
        .describe('The tracks imported on demand, by namespace: an ADR the repository holds no copy of is then `available`, and `apply` does not import it. An ADR of a domain listed in `domains`, that the track ships as `accepted`, or that another imported ADR requires, is always imported. A track without an entry imports everything. Each namespace must be that of an installed track, a rule ontrack enforces and JSON Schema cannot state.'),
    })
    .describe('What a repository declares about itself and the tracks it installs. `visibility` says who can read the repository.');
  return {
    $id: 'https://raw.githubusercontent.com/trivoallan/ontrack/main/schema/repository.schema.json',
    title: 'The ontrack key of a repository package.json',
    ...z.toJSONSchema(z.looseObject({ ontrack: key.optional() })),
  };
}
