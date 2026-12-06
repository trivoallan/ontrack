## ADDED Requirements

### Requirement: Visibility to declare
When at least one track `plan` reads declares `visibility: private`, and the repository's package.json declares no visibility under its `ontrack` key, the prompt SHALL hold one paragraph between the line that follows the lists of ADRs and step 1. It names those tracks by alias, in alias order, and says that until the repository declares its visibility, `npx ontrack plan` cannot tell whether their ADRs become public here. Otherwise the prompt SHALL hold no such paragraph.

#### Scenario: Private track, undeclared repository
- **WHEN** the track installed as `platform` declares `visibility: private` and the repository's package.json has no `ontrack` key
- **THEN** the prompt holds, before step 1, a paragraph that starts with "The track `platform` declares itself private", and the tree is unchanged

#### Scenario: Several private tracks
- **WHEN** the tracks installed as `platform` and `b` both declare `visibility: private` and the repository declares no visibility
- **THEN** the paragraph starts with "The tracks `b`, `platform` declare themselves private"

#### Scenario: Nothing to declare
- **WHEN** the repository declares `public` or `private`, or no track declares `visibility: private`
- **THEN** the prompt holds no visibility paragraph

### Requirement: The agent proposes the visibility
The visibility paragraph SHALL ask the agent to find out who can read the repository, from the forge for instance, and to propose to the user, apart from the candidates and even when none is left, to declare it under the `ontrack` key of its package.json, `"visibility": "public"` or `"visibility": "private"`, with its evidence. It SHALL tell the agent to write it only when the user agrees, then to run `npx ontrack plan`. ontrack MUST NOT infer the repository's visibility itself.

#### Scenario: Agreement before writing the key
- **WHEN** the prompt holds the visibility paragraph
- **THEN** the paragraph names both values and tells the agent to write the key only when the user agrees

## MODIFIED Requirements

### Requirement: Fixed audit text
The prompt MUST NOT name a convention, a tool or a value specific to a repository: it is fixed text plus paths, titles and statuses, and the aliases of the tracks the visibility paragraph names.

#### Scenario: Same text for every repository
- **WHEN** the prompts `ontrack suggest` prints for two repositories that need no visibility paragraph are compared, with their lists of ADRs removed
- **THEN** they are identical
