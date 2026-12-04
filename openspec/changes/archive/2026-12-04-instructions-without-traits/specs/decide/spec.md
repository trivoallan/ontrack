## MODIFIED Requirements

### Requirement: Decision traits
Step 5 SHALL tell the agent to propose the traits that state the decision, under a top-level key that no ADR in force uses, or to say that it has none, since an ADR with neither traits nor `instructions:` does not reach AGENTS.md; and to propose a check command when one can verify it.

#### Scenario: Traits so the decision reaches AGENTS.md
- **WHEN** `ontrack decide` prints its prompt
- **THEN** it asks for traits under a top-level key that no ADR in force uses, and says that an ADR with neither traits nor `instructions:` does not reach AGENTS.md
