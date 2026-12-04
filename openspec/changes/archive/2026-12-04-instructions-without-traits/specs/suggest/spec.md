## MODIFIED Requirements

### Requirement: Recording the candidates
Step 7 SHALL tell the agent, for each candidate the user agrees to, to write the new ADR in `docs/adr/local/`, in the format the repository's rules prescribe, with `status: accepted`, `supersedes: []`, its traits under `traits:` and its check under `check:` when it has one, its context drawn from the evidence; then to run `npx ontrack apply` to update AGENTS.md, which an ADR with neither traits nor `instructions:` does not reach.

#### Scenario: Traits so the decision reaches AGENTS.md
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt asks for traits under a top-level key that no ADR in force uses, and says that an ADR with neither traits nor `instructions:` does not reach AGENTS.md

#### Scenario: Apply after writing
- **WHEN** `ontrack suggest` prints its prompt
- **THEN** the prompt ends the writing step with `npx ontrack apply`
