#!/bin/sh
# The check of local/ADR-0043: OpenSpec uses the decided schema, its files are
# valid, and no change whose tasks are all done waits to be archived.
set -eu
schema=$(node -e '
const { changes } = JSON.parse(process.env.ONTRACK_TRAITS ?? "{}");
if (!changes?.schema) { console.error("changes.schema is not decided; run this check through `npx ontrack check`"); process.exit(1); }
console.log(changes.schema);
')
grep -qx "schema: $schema" openspec/config.yaml || {
  echo "openspec/config.yaml does not use the decided schema, $schema" >&2
  exit 1
}
npx --no-install openspec schema validate "$schema"
npx --no-install openspec validate --all --no-interactive
npx --no-install openspec list --json | node -e '
const { changes } = JSON.parse(require("fs").readFileSync(0, "utf8"));
const complete = changes.filter((c) => c.totalTasks > 0 && c.completedTasks === c.totalTasks);
for (const { name } of complete) console.error(`${name} has every task checked: archive it in this pull request (openspec archive ${name})`);
process.exit(complete.length ? 1 : 0);
'
