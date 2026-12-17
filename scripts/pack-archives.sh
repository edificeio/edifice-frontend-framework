#!/bin/sh
# Runs in the node container. Packs every public package of packages/ into
# .archives, once: the same files are then published to every registry.
# pnpm -r runs the packages in topological order (dependencies first); one at
# a time, so .archives/order.txt follows that order and the publication too.
set -e

rm -f /home/node/app/.archives/order.txt
pnpm -r --workspace-concurrency=1 --filter './packages/**' exec sh -c '
  if [ "$(node -p "require(\"./package.json\").private === true")" = "true" ]; then
    exit 0
  fi
  archive=$(pnpm pack --pack-destination /home/node/app/.archives | tail -n 1)
  basename "$archive" >> /home/node/app/.archives/order.txt
'
cat /home/node/app/.archives/order.txt
