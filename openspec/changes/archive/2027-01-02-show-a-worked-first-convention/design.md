## Decisions

- **One convention, printed whole.** The same example carries the trait, the recommended value and the check, so an author sees them together. It stands between code fences, at column zero, so that it can be saved as is.
- **The check only asks for a value.** It passes in any repository that ruled `commits.tool`, without installing a tool, so an author can try it at once.
- **The check holds no colon followed by a space.** In an unquoted value, YAML would read a nested mapping: the guide's former `? 0 : 1` had this fault.
- **A test compares the guide with the CLI.** The two texts hold the same convention, and nothing else would keep them alike.

## Alternatives

- A frontmatter key for the recommended value: out of scope of the issue, and the Decision section already gives the value with its reason.
- Write the convention into `adr/`: `init` writes no convention, since its content is the author's.
