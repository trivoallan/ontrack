## Decisions

- **The prompt holds both orders, and the agent picks one.** ontrack does not read the repository, as ADR-0029 (ontrack prints the prompt, the agent reads the repository) rules. Only the agent can tell whether there is a practice to read.
- **The order by dependency comes before the survey.** An agent on a new repository then never starts the survey.
- **Step 2 and the order share one definition of "no practice to read".** It is one constant in the source.
- **Step 3 holds the rule on earlier rulings.** Written beside the order, it would contradict the step that asks the user.
- **A cycle does not block the review.** The agent says so, and puts first the ADR that more of the others depend on.

## Alternatives

- Let a track declare the dependencies in the frontmatter: exact, but every track would have to maintain a field that its text already states.
- Give examples of dependencies in the prompt: clearer, but an example taken from one track would steer the reading of another.
