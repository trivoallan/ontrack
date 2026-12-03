## Context

The seven review steps (`STEPS` in `src/review.ts`) are shared by the prompt for one named `proposed` ADR and by the sequence prompt. Step 2 tells the agent to start from what the repository does today and says that "an absence is evidence too". Step 4 marks each proposed value `observed` or `absent`. Step 7 writes into the ADR only the reasons for departures from the recommendation. Nothing in the ADR records whether a value was observed or simply taken over.

ADR-0029 settles who reads the repository: ontrack prints fixed text, and the agent reads files, configuration and history. The prompt for a named ADR must be the same text for every ADR, apart from its path and title (review spec, requirement "Prompt").

## Goals / Non-Goals

**Goals:**
- On a repository with no practice to read, the agent proposes the track's recommendation instead of a ruling that does nothing.
- Each ruled value says whether it was observed or adopted, both when it is proposed and in the ADR afterwards.
- Repositories that have practice get the same behaviour as today.

**Non-Goals:**
- A bulk-adoption survey, an `--adopt` flag, or any change to how the sequence prompt groups ADRs.
- Detection in the CLI.
- A provenance field in the frontmatter, or a track-side "safe to adopt" marker.

## Decisions

**The agent recognizes a repository with no practice, from the prompt.** The prompt describes the case: the files and history hold nothing beyond what setting up the project, ontrack and its tracks wrote. The agent judges whether the repository fits. *Alternative:* the CLI counts commits, or checks whether every commit is ontrack's, and switches to a second prompt. That would break ADR-0029 (ontrack does not inspect history on the agent's behalf), and it is brittle: template repositories, forks of a boilerplate, and a first hand-made commit would all fool it. It would also make the prompt for one ADR depend on the repository.

**A third mark, `adopted`, rather than reusing `absent`.** On a new repository every value is technically `absent`. But `absent` means "the ruling would make the repository do something it does not do", which is a gap to track. `adopted` says where the value came from: the recommendation, with no evidence to weigh. *Alternative:* keep two marks and add a note. Then the distinction would be lost in the step 6 presentation, and it is exactly what the user needs to see before agreeing.

**Provenance is recorded in the ADR's prose, not in its frontmatter.** Step 7 already writes the reason for each departure into the ADR. It now also writes one sentence saying which values were adopted from the recommendation. *Alternative:* a frontmatter key such as `adopted: [commits.scopes, …]`. That would change the ADR format, the JSON schemas and `instructions`, and nothing reads it yet. When `suggest` or rule-again needs to tell adopted values apart by machine, a later change can add the key and read the existing sentences as its migration source.

**On such a repository, conditional recommendations and rejection go to the user.** With nothing to check a condition against, the condition becomes a question about intent ("will this repository publish containers?"). In the same way, the absence of evidence cannot justify `rejected`, so only the user can reject.

## Risks / Trade-offs

- [The agent mistakes a young repository with a little real practice for one with none, and overrides that practice with the recommendation.] → The case is narrow: nothing beyond setup. The agent must say in one line that it applies, and the user agrees to every ruling at step 6.
- [Adopting recommendations without discussion empties the ruling of meaning.] → Every value still goes through step 6, marked `adopted`, and the ADR records that it was adopted. The user sees exactly what was taken over without evidence.
- [A prompt contract test can only check that the text is there, not that agents follow it (ADR-0029, Negative).] → Accepted. A trial on an empty repository with a real agent is part of the tasks.

## Open Questions

- Should the sequence survey say up front that the repository has no practice to read, rather than putting all ADRs in the second group? This is left to the bulk-adoption change.
