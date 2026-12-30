#!/usr/bin/env bash
#
# Build the docs of version 2 from the v2.0.0 tag into docs/out/v2.
# Run after "pnpm run build:docs", which empties docs/out.
# See docs-dev/VERSION_2_DOCS.md

set -euo pipefail

TAG=v2.0.0
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
TEMP=$(mktemp -d)
SOURCE="$TEMP/source"

cleanup() {
  git -C "$ROOT" worktree remove --force "$SOURCE" 2>/dev/null || true
  rm -rf "$TEMP"
}
trap cleanup EXIT

if [ ! -f "$ROOT/docs/out/index.html" ]; then
  echo 'docs/out is missing. Run "pnpm run build:docs" first.' >&2
  exit 1
fi

# GitHub Actions only downloads the latest commit, without tags
if ! git -C "$ROOT" rev-parse --quiet --verify "refs/tags/$TAG" >/dev/null; then
  git -C "$ROOT" fetch --depth 1 origin "refs/tags/$TAG:refs/tags/$TAG"
fi
git -C "$ROOT" worktree add --detach "$SOURCE" "$TAG"
cd "$SOURCE"

# Leave out the version 1 pages
rm -r docs/app/legacy docs/legacy docs/Component
git apply "$ROOT/docs-dev/version-2-docs.patch"

pnpm install --frozen-lockfile
pnpm run build
# The docs use a copy of the library that was made before the build
rm -rf docs/node_modules/react-calendar-datetime-picker/dist
cp -R dist docs/node_modules/react-calendar-datetime-picker/
# The version menu shows the current version, without "-beta.1"
NEXT_PUBLIC_CURRENT_VERSION=$(node -p 'require(process.argv[1]).version.split("-")[0]' "$ROOT/package.json")
export NEXT_PUBLIC_CURRENT_VERSION
pnpm run build:docs

# The pages use the fonts in _next, so this second copy is not needed
rm -rf docs/out/fonts

rm -rf "$ROOT/docs/out/v2"
cp -R docs/out "$ROOT/docs/out/v2"
echo "Wrote the version 2 docs to docs/out/v2"
