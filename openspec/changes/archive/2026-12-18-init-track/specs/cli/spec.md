## MODIFIED Requirements

### Requirement: A code is stable
A code SHALL name one failure. It MUST NOT be given to another failure, in the same version or a later one, and the message of a failure MAY change without its code changing. The hundreds group the codes: `E1nn` for the project's `package.json` and its tracks, `E2nn` for the ADRs under `docs/adr/`, `E3nn` for what `review` is asked, `E4nn` for what `init` is asked.

#### Scenario: One code, one failure
- **WHEN** the source gives the code `E105` to two failures
- **THEN** the test suite fails
