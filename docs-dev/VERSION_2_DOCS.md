# Version 2 Docs

The docs of version 2.0.0 are at `/react-calendar-datetime-picker/v2/`. Version 2 is finished, so they were built once from the `v2.0.0` tag. Only the built files are in this repository, in `docs/public/v2`. Next.js copies them to the website with every deploy.

Do not edit the files in `docs/public/v2`. To change something, build them again.

| Address    | Version | In `main`                           |
| ---------- | ------- | ----------------------------------- |
| `/`        | Current | Source                              |
| `/v2/`     | 2.0.0   | Only the build, in `docs/public/v2` |
| `/legacy/` | 1.7.5   | Source, in `docs/legacy`            |

## Build Them Again

Run this from the root of the repository. The changes to the version 2 source are in [version-2-docs.patch](./version-2-docs.patch).

```bash
ROOT=$(pwd)
V2=$(mktemp -d)/v2-docs
git worktree add --detach "$V2" v2.0.0
cd "$V2"

# Leave out the version 1 pages
git rm -rq docs/app/legacy docs/legacy docs/Component
git apply "$ROOT/docs-dev/version-2-docs.patch"

# The docs use a copy of the library that was made before the build, so copy it again
pnpm install --frozen-lockfile
pnpm run build
rm -rf docs/node_modules/react-calendar-datetime-picker/dist
cp -R dist docs/node_modules/react-calendar-datetime-picker/
pnpm run build:docs

# The pages use the fonts in _next, so this second copy is not needed
rm -rf docs/out/fonts

rm -rf "$ROOT/docs/public/v2"
cp -R docs/out "$ROOT/docs/public/v2"
cd "$ROOT"
git worktree remove --force "$V2"
```

To change the version 2 docs, edit the files in the worktree before `build:docs`, and update the patch:

```bash
git add -A docs
git diff --cached v2.0.0 --diff-filter=AM --output="$ROOT/docs-dev/version-2-docs.patch" -- docs ':!docs/app/config/version.ts'
```

## What Is Different From the Tag

- The base path is `/react-calendar-datetime-picker/v2`.
- Every page has a message with a link to the current docs, and `noindex` for search engines.
- The version 1 pages are left out. The version menu links to `/legacy/`.
- The style import is `react-calendar-datetime-picker/style.css`, without `/dist`.
- The install commands use `react-calendar-datetime-picker@2`, so they do not install a newer version.
- Calendars are only rendered in the browser (`ClientOnly`). In the HTML, they would always show the day of the build as today.
- Links to sections that did not exist are corrected, mostly in the search.
- Examples that did not run are corrected, such as missing imports.
- The addresses of the social image and the web manifest are corrected.

There is no Microsoft Clarity in this build, because its project ID is only known in the deploy workflow.

## Good to Know

- The version menu of the current docs shows 2.0.0 when the version in `package.json` is not 2.x.
- `next dev` does not open `/v2/`, only `/v2/index.html`. The built website opens both.
- `docs/public/v2` is left out of Prettier, Tailwind CSS and `check:docs`.
