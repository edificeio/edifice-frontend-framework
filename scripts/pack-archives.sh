#!/bin/sh
# Runs in the node container. Packs every public package of packages/ into
# .archives, once: the same files are then published to every registry.
set -e

for manifest in $(find packages -name package.json -not -path '*/node_modules/*' -not -path '*/dist/*'); do
  dir=$(dirname "$manifest")
  if [ "$(node -p "require('./$manifest').private === true")" = "true" ]; then
    continue
  fi
  (cd "$dir" && pnpm pack --pack-destination /home/node/app/.archives)
done
