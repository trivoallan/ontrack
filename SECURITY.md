# Security policy

## Report a vulnerability

Do not open a public issue, pull request or discussion for a vulnerability.
Report it privately through GitHub:
[Report a vulnerability](https://github.com/trivoallan/ontrack/security/advisories/new).

Say what an attacker controls, what they reach, and how to reproduce it. You
get an answer in the advisory. The fix is prepared in the advisory's private
fork, and the advisory is published with the release that ships it.

## Supported versions

Only the latest release on npm receives security fixes.

## Why private

A public issue or pull request tells attackers what to exploit in the
versions already installed. The finding stays in the advisory until its fix
is released
([ADR-0019](docs/adr/ontrack-engineering/ADR-0019-vulnerabilities.md), rule 8).
