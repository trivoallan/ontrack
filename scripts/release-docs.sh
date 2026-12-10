#!/bin/sh
# The check of local/ADR-0036: the version package.json carries has its
# highlights, and its devex review when src/ or bin/ changed since the tag
# before it. The range ends at the version's own tag once it exists, so the
# default branch does not fail after the release on later changes.
set -eu
v=$(node -p 'require("./package.json").version')
d="docs/releases/v$v"
test -f "$d/highlights.md" || { echo "missing $d/highlights.md"; exit 1; }
end=HEAD
git rev-parse -q --verify "refs/tags/v$v" >/dev/null && end="v$v"
prev=$(git describe --tags --abbrev=0 --exclude "v$v" "$end" 2>/dev/null) || exit 0
if ! git diff --quiet "$prev" "$end" -- src bin; then
  test -f "$d/devex.md" || { echo "src/ or bin/ changed since $prev: missing $d/devex.md"; exit 1; }
fi
