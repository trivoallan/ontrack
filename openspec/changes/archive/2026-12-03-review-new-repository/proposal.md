## Why

On a new repository, `review` asks the agent to rule each `proposed` ADR from what the repository does today, and its step 2 says "an absence is evidence too". A repository that has only just been created has no practice yet, so every value comes back `absent`. The agent then proposes rulings that do nothing, such as `accepted` with `scopes: []` and `tool: none` for the commits convention (trivoallan/ontrack#254). In a mature repository, an absence means someone chose not to do the thing. In a new one, it means nobody has decided yet, and the prompt does not tell the two apart.

A new repository is also where newcomers try ontrack first, and where a track's recommendations are worth the most. This change is the first step from #254: it makes the per-ADR ruling honest on a repository with no practice. The bulk "adopt the recommendations, discuss the rest" survey is left for a later change, once someone has been watched trying ontrack on an empty repository.

## What Changes

- The review steps (shared by the single-ADR and sequence prompts) tell the agent how to recognize a repository with no practice of its own to read: its files and history hold nothing beyond what setting up the project, ontrack and its tracks wrote.
- On such a repository, step 2 says that an absence is not evidence, because nobody has decided yet. The recommendation the ADR makes is the value to propose.
- Step 3: on such a repository, a conditional recommendation ("if this repository…") is a question about what the user intends. The agent asks the user instead of checking the condition.
- Step 4 adds a third mark, `adopted`: a value taken from the recommendation because the repository has no practice to read. It stands where `absent` would otherwise be used. Only a value the ADR recommends can be `adopted`. Where the ADR recommends no value, the agent asks the user for it.
- Step 5: on such a repository, the agent proposes `rejected` only when the user says the convention will not apply.
- Step 7: when the ruling holds values marked `adopted`, the agent writes in the ADR that they were adopted from the track's recommendation, with no practice to observe. This way, a later revision or audit can tell them apart from observed values.
- On a repository with practice, nothing changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the seven review steps handle a repository with no practice to read, add the `adopted` mark, and record adopted values in the ADR.

## Impact

- Code: the `STEPS` text in `src/review.ts`, and its tests in `review.test.ts`.
- Docs: the review prompt quoted in `docs/commands.md`, and the tutorial (`docs/tutorial.mdx`), which today advises against trying ontrack on an empty repository.
- No change to the CLI, exit codes, JSON output, ADR file format or tracks. The prompt to rule a revised ADR again (`RULE_AGAIN`) and the supersession prompt are unchanged.
- Non-goals:
  - detecting a new repository in the CLI (ADR-0029: the agent reads the repository);
  - a bulk-adoption survey or an `--adopt` flag;
  - a machine-readable provenance field in the ADR frontmatter;
  - a track-side marker for recommendations that are safe to adopt blindly.
