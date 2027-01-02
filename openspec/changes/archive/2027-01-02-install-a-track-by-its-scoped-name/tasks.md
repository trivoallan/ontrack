## 1. Code

- [x] 1.1 Give a scoped dependency the namespace of its name without the scope, and refuse `local`
- [x] 1.2 Stop on two tracks with the same namespace (`E116`), and retire `E107`
- [x] 1.3 Print the scoped name in the commands of `plan` and `init`
- [x] 1.4 Read the track's package from its own directory on the site

## 2. Documentation

- [x] 2.1 Install tracks by their scoped name, and keep the alias for a clash
- [x] 2.2 Update the error messages page, the glossary and the architecture pages

## 3. This repository

- [x] 3.1 Install the track by its scoped name in `package.json`, the lockfile, `.github/dependabot.yml` and `track-updates.yml`
- [x] 3.2 Propose the ADRs that supersede ADR-0032 (default namespace) and ADR-0033 (the track skips the cooldown), and run `ontrack apply`

## 4. Checks

- [x] 4.1 Run `mise run check` and `openspec validate install-a-track-by-its-scoped-name --strict`
