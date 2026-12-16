#!/bin/bash

if [ ! -e node_modules ]
then
  mkdir node_modules
fi

if [ -z ${USER_UID:+x} ]
then
  export USER_UID=1000
  export GROUP_GID=1000
fi

# options
SPRINGBOARD="recette"
for i in "$@"
do
case $i in
    -s=*|--springboard=*)
    SPRINGBOARD="${i#*=}"
    shift
    ;;
    *)
    ;;
esac
done

clean () {
  rm -rf node_modules
  rm -f pnpm-lock.yaml
  
  rm -rf packages/**/node_modules
  rm -rf packages/**/dist
  rm -rf packages/**/.turbo
  rm -rf .archives
}

init () {
  echo "[init] Install dependencies..."

  # Installation des dépendances
  docker compose run -e NPM_TOKEN=$NPM_TOKEN --rm -u "$USER_UID:$GROUP_GID" node sh -c "pnpm install"
}

build () {
  echo "[build] Build packages..."

  # Build des packages
  docker compose run -e NPM_TOKEN=$NPM_TOKEN --rm -u "$USER_UID:$GROUP_GID" node sh -c "pnpm run build"
}

# Computes the branch, base tag and npm dist-tag shared by version and push.
set_publish_context () {
  # Récupération de la branche locale (les "/" sont invalides dans un tag npm
  LOCAL_BRANCH=`echo $GIT_BRANCH | sed -e "s|origin/||g" | sed -e "s|/|-|g"`
  # Récupération de la date et du timestamp
  TIMESTAMP=`date +%Y%m%d%H%M%S`
  # Récupération du dernier tag stable
  # --match restricts candidates to bare semver tags (2.6.0-style), so
  # unrelated release trains sharing this repo's tag namespace (e.g.
  # impact-analyzer-viewer-v*.*.*) can never be picked as the nearest tag.
  LATEST_TAG=$(git describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' 2>/dev/null || echo "1.0.0")

  # Définition du tag de la branche (surchargeable via la variable NPM_TAG)
  if [ -n "$NPM_TAG" ]; then
    TAG_BRANCH=$NPM_TAG
  elif [ "$LOCAL_BRANCH" = "main" ]; then
    TAG_BRANCH="latest"
  else
    TAG_BRANCH=$LOCAL_BRANCH
  fi
  echo "[publish] npm tag: $TAG_BRANCH"


}

# Sets the version of every package once. Kept apart from push so that
# several registries (npmjs, Nexus) receive the exact same version.
version () {
  set_publish_context

  # Création de la nouvelle version
  if [ "$LOCAL_BRANCH" = "main" ]; then
    NEW_VERSION="$LATEST_TAG"
  else
    # Mettre à jour la version dans tous les packages avec la version exacte
    NEW_VERSION="$LATEST_TAG-$LOCAL_BRANCH.$TIMESTAMP"
    echo "[publish] Update version in all packages with the exact version"
    docker compose run -e NPM_TOKEN=$NPM_TOKEN --rm -u "$USER_UID:$GROUP_GID" node sh -c "pnpm -r exec npm version $NEW_VERSION --no-git-tag-version"
  fi
}

# Packs every public package once into .archives. npmjs and Nexus then
# receive these exact files: packing again for each registry can produce a
# different archive (the order of the keys of package.json may change), so a
# lockfile written against one registry would fail on the other.
pack () {
  echo "[pack] Pack public packages into .archives"
  rm -rf .archives
  mkdir .archives
  docker compose run --rm -u "$USER_UID:$GROUP_GID" node sh scripts/pack-archives.sh
}

# Publishes the archives of .archives to the registry set in .npmrc.
push () {
  set_publish_context

  if ! ls .archives/*.tgz > /dev/null 2>&1; then
    echo "[publish] No archive in .archives: run pack first"
    return 1
  fi

  # Default to dry run if not specified
  DRY_RUN=${DRY_RUN:-true}
  if [ "$DRY_RUN" = "true" ]; then
    DRY_RUN_OPTION="--dry-run"
  else
    DRY_RUN_OPTION=""
  fi

  echo "[publish] Publish with the branch tag"
  docker compose run -e NPM_TOKEN=$NPM_TOKEN --rm -u "$USER_UID:$GROUP_GID" node sh scripts/publish-archives.sh "$TAG_BRANCH" $DRY_RUN_OPTION
}

for param in "$@"
do
  case $param in
    clean)
      clean
      ;;
    init)
      init
      ;;
    build)
      build
      ;;
    install)
      init && build
      ;;
    version)
      version
      ;;
    pack)
      pack
      ;;
    push)
      push
      ;;
    publish)
      echo "[publish] Publish packages..."
      version && pack && push
      ;;
    *)
      echo "Invalid argument : $param"
  esac
  if [ ! $? -eq 0 ]; then
    exit 1
  fi
done