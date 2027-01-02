## Decisions

- **The namespace comes from the name in `package.json`, not from the package.** An alias is a choice of the repository. A scoped name is the package's own, and only loses its scope.
- **The `namespace` a track proposes stays information.** If it ruled, a release of the track could move a repository's folder.
- **A clash is an error, found before anything is written.** Two tracks in one folder would overwrite each other's rulings.
- **The clash has its own advice when both names install the same package.** This happens to a repository that adds the scoped name and forgets to remove the alias. An alias would not help, so the error says which name to uninstall.
- **`E107` is retired, not reused.** A code names one failure, whatever the version.
- **`Track` gives the directory of its package.** The site joined `node_modules` and the namespace, which no longer finds a scoped package.
- **`init` prints the scoped name for the `file:` trial too.** The repository can then install the published track under the same name, with no clash.

## Alternatives

- Keep the alias and wait for Dependabot to support it: nothing says when, and updates are missed until then.
- Flatten the scope into the namespace, as `acme-rules`: no clash, but every existing folder and reference would change.
- Take the first track of a clash and warn: the result would depend on the order of `package.json`.
