## 1. Prompt

- [x] 1.1 In `src/review.ts`, rewrite `STEPS` steps 2–5 and 7 for a repository with no practice to read: what it is, an absence is not evidence, propose the recommendation, ask about conditions, reject only on the user's word, and record `adopted` values in the ADR
- [x] 1.2 Add the `adopted` mark to step 4 and to the step 6 presentation ("marked observed, absent or adopted")
- [x] 1.3 Check that `RULE_AGAIN` and `supersedeSteps` are untouched

## 2. Tests

- [x] 2.1 In `review.test.ts`, update the "Practice before recommendation" and "Observed or absent" assertions
- [x] 2.2 Add tests for the scenarios "Repository with no practice to read", "Conditions and rejection on a repository with no practice" and "Adopted values recorded", in both prompt forms
- [x] 2.3 Run the test suite and keep coverage at or above 95 %

## 3. Docs

- [x] 3.1 Update the review prompt quoted in `docs/commands.md` (both copies of the steps)
- [x] 3.2 In `docs/tutorial.mdx`, replace the advice to use an existing repository with what happens on an empty one

## 4. Trial

- [x] 4.1 In an empty directory (`npm init -y`, `git init`, ontrack built from this branch, ontrack-engineering), run `apply`, then `review ADR-0006` with a coding agent: the proposed ruling carries the recommended scopes and tool, marked `adopted`, and not `scopes: []` / `tool: none`
- [x] 4.2 Run `review` on a `proposed` ADR of this repository (ADR-0006 is already ruled here, so `engineering/ADR-0027-infrastructure`): the agent reads the existing practice, and no value is marked `adopted`
