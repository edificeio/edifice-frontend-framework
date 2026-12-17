#!/bin/sh
# Runs in the node container. Publishes the archives of .archives, in the
# order of .archives/order.txt (dependencies first), to the registry set in
# .npmrc, with the dist-tag given as first argument and --dry-run as optional
# second argument.
# npm, not pnpm: pnpm 9 may ignore the archive given and pack the directory
# again. A version already on the registry is skipped, so that a failed
# publication can be run again; any error other than "not found" stops it.
set -e

tag=$1
dry_run=$2
errors=$(mktemp)

while read -r name; do
  archive=.archives/$name
  spec=$(tar -xOzf "$archive" package/package.json | node -p 'const p = JSON.parse(require("fs").readFileSync(0)); p.name + "@" + p.version')
  # Exit code 0 and an empty output: the package exists without this version.
  # E404: the package does not exist yet. Anything else is a real error.
  if version=$(npm view "$spec" version 2> "$errors"); then
    if [ -n "$version" ]; then
      echo "[publish] $spec already published, skipped"
      continue
    fi
  elif ! grep -q E404 "$errors"; then
    echo "[publish] Cannot check whether $spec is published:"
    cat "$errors"
    exit 1
  fi
  npm publish "$archive" --tag "$tag" --access public --ignore-scripts $dry_run
done < .archives/order.txt
