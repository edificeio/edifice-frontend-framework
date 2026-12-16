#!/bin/sh
# Runs in the node container. Publishes the archives of .archives to the
# registry set in .npmrc, with the dist-tag given as first argument and
# --dry-run as optional second argument.
# npm, not pnpm: pnpm 9 may ignore the archive given and pack the directory
# again. A version already on the registry is skipped, so that a failed
# publication can be run again.
set -e

tag=$1
dry_run=$2

for archive in .archives/*.tgz; do
  spec=$(tar -xOzf "$archive" package/package.json | node -p 'const p = JSON.parse(require("fs").readFileSync(0)); p.name + "@" + p.version')
  if [ -n "$(npm view "$spec" version 2>/dev/null)" ]; then
    echo "[publish] $spec already published, skipped"
    continue
  fi
  npm publish "$archive" --tag "$tag" --access public --ignore-scripts $dry_run
done
