## 1. Prompt

- [x] 1.1 In `src/review.ts`, add the departure-reason sentence to step 6 of `STEPS` and `RULE_AGAIN`, as one shared constant
- [x] 1.2 Update the four copies of step 6 in `docs/commands.md`

## 2. Tests

- [x] 2.1 In `test/review.test.ts`, assert the sentence in step 6 of the review prompt (both forms) and of the prompt to rule again
- [x] 2.2 Run the test suite and the typecheck

## 3. Trial

- [x] 3.1 With a headless agent on an empty repository, review ADR-0024 and depart from `fail_on: high` without a reason: the agent asks for one instead of writing its own
