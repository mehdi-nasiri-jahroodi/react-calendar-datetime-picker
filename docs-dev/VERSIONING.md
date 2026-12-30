# Version Management Guide

The library follows [semantic versioning](https://semver.org): breaking changes are a new major version, new features a minor version, and bug fixes a patch version.

## Publish a Version

1. Set the version in `package.json` and in `docs/package.json`. Run `pnpm --dir docs run sync:version` to update `docs/app/config/version.ts`.
2. Add the release notes to `CHANGELOG.md`.
3. Merge this into `main`. Merging does not publish or deploy anything.
4. Check that the trusted publisher is set up on npmjs.com, see [DEPLOYMENT.md](./DEPLOYMENT.md#trusted-publisher).
5. [Create a GitHub release](https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/releases/new) from `main`:
   - **Tag:** `v` and the exact version of `package.json`, such as `v3.0.0-beta.1`
   - **Description:** the notes from `CHANGELOG.md`
   - **Set as a pre-release:** only for a beta

   Publish it directly. Saving it as a draft first can skip the workflows, because they run when a release is created.

The release starts "Publish to NPM", which runs the tests, builds the library and publishes it. After that, "Deploy Documentation" starts, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Beta Versions

| Version        | npm tag  | Installed with                                    |
| -------------- | -------- | ------------------------------------------------- |
| `3.0.0-beta.1` | `beta`   | `npm install react-calendar-datetime-picker@beta` |
| `3.0.0`        | `latest` | `npm install react-calendar-datetime-picker`      |

- **A beta also replaces the live docs.** The install commands on the website then have `@beta` (`docs/app/config/packageName.ts`).
- **Do not use `-rc` versions.** "Publish to NPM" only knows `-beta` and `-alpha`, so it would publish them as `latest`.

## Why the Tag Has to Match package.json

After publishing, "Deploy Documentation" installs the version of `package.json` from npm. If the tag is `v3.0.0-beta.1` but `package.json` has `3.0.0`, it looks for a version that does not exist, and fails.

When you start "Publish to NPM" by hand, the version you enter only decides the npm tag. The published version is always the one in `package.json`.

## Check Versions

```bash
node -p "require('./package.json').version"
npm view react-calendar-datetime-picker dist-tags
```
