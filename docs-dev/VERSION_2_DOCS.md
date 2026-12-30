# Version 2 Docs

The docs of version 2.0.0 are at `/react-calendar-datetime-picker/v2/`. They are built from the `v2.0.0` tag with every deploy, so there are no version 2 files in `main`. **Do not delete or move this tag.**

| Address    | Version | Source                                        |
| ---------- | ------- | --------------------------------------------- |
| `/`        | Current | `docs`                                        |
| `/v2/`     | 2.0.0   | The `v2.0.0` tag, with `version-2-docs.patch` |
| `/legacy/` | 1.7.5   | `docs/legacy`                                 |

## Build

```bash
pnpm run build:docs
pnpm run build:docs:v2
```

The second command runs `docs/scripts/build-v2-docs.sh`. It builds the tag in a temporary folder and writes the result to `docs/out/v2`. The deploy workflow and the Docs check of pull requests run it too.

`/v2/` is not in the docs dev server.

## Change the Version 2 Docs

The changes to the tag are in [version-2-docs.patch](./version-2-docs.patch). To add one, run this from the root of the repository:

```bash
ROOT=$(pwd)
V2=$(mktemp -d)/source
git worktree add --detach "$V2" v2.0.0
cd "$V2"
git apply "$ROOT/docs-dev/version-2-docs.patch"

# Edit the files in docs, then:

git add -A docs
git diff --cached v2.0.0 --output="$ROOT/docs-dev/version-2-docs.patch" -- docs
cd "$ROOT"
git worktree remove --force "$V2"
```

## What Is Different From the Tag

- The base path is `/react-calendar-datetime-picker/v2`.
- Every page has a message with a link to the current docs, and `noindex` for search engines.
- The version 1 pages are left out. The version menu links to the current docs and to `/legacy/`. The build script gives it the current version from `package.json`.
- The style import is `react-calendar-datetime-picker/style.css`, without `/dist`.
- The install commands use `react-calendar-datetime-picker@2`, so they do not install a newer version.
- Calendars are only rendered in the browser (`ClientOnly`). In the HTML, they would show the day of the build as today.
- Links to sections that did not exist are corrected, mostly in the search.
- Examples that did not run are corrected, such as missing imports.
- The addresses of the social image and the web manifest are corrected.

The version menu of the current docs shows 2.0.0 when the version in `package.json` is not 2.x.
