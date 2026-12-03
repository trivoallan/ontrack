## 1. Spec

- [x] 1.1 Split the `Output format`, `Classification`, `Namespace rename`, `Full listing`, `Unresolved supersedes entries` and `Own ADRs migration` requirements of the `plan` spec into requirements that each state one thing, moving each scenario under the requirement it tests
- [x] 1.2 Add a scenario to every requirement that has none, checked against the text of `src/plan.ts`, `src/instructions.ts` and `src/commands/plan.ts`
- [x] 1.3 Run `openspec validate split-plan-requirements --strict`
