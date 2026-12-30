# Deployment Guide

This repository contains both the library and documentation website in a monorepo structure.

## Repository Structure

```
react-calendar-datetime-picker/
├── src/              # Library source code
├── dist/             # Built library (published to npm)
├── docs/             # Documentation website (deployed to GitHub Pages)
├── docs-dev/         # Developer documentation
├── examples/         # Example/playground app
├── README.md         # Main user-facing README
├── CHANGELOG.md      # Version history
└── .github/
    └── workflows/    # CI/CD workflows
```

## Library Deployment (NPM)

### Automatic Deployment

The library is automatically published to npm when:

- **A new GitHub Release is created** (recommended)
  - Go to: https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/releases/new
  - Create a new release with a tag (e.g., `v3.0.0`)
  - The workflow runs automatically
- **Manual trigger via GitHub Actions UI** (`workflow_dispatch`)
  - Go to: Actions tab → "Publish to NPM" → "Run workflow"
  - Useful for testing or manual publishes

### Workflow Steps

1. Runs tests
2. Builds the library
3. Publishes to npm

### Markdown Docs for AI Tools

- `pnpm run build:docs` writes `llms.txt` and a Markdown version of every page to `docs/out`. They are made from the built pages, so there is nothing to update by hand.
- Publishing also puts them into the package, in `dist/docs` (see `pack:docs`). This builds the docs, so stop a running docs dev server first.
- Page titles and descriptions are in `docs/app/config/pages.ts`. Add new pages there too: the sitemap and `llms.txt` use this list.

### Manual Deployment

1. **Update version** in `package.json`
2. **Build the library**:
   ```bash
   pnpm run build
   ```
3. **Publish to npm**:
   ```bash
   pnpm publish --access public
   ```

### Prerequisites

- The [trusted publisher](#trusted-publisher) must be set up on npmjs.com
- To publish by hand, you must be logged in to npm CLI
- **Version in package.json must match the GitHub Release tag** (e.g., if release tag is `v3.0.0`, package.json should have `"version": "3.0.0"`)

### Trusted Publisher

"Publish to NPM" has no npm token. npm trusts the workflow file instead, see the [npm docs](https://docs.npmjs.com/trusted-publishers). In the settings of the package on npmjs.com, under "Trusted Publisher", choose GitHub Actions and enter:

| Field                | Value                            |
| -------------------- | -------------------------------- |
| Organization or user | `mehdi-nasiri-jahroodi`          |
| Repository           | `react-calendar-datetime-picker` |
| Workflow filename    | `npm-publish.yml`                |
| Environment name     | Leave empty                      |
| Allowed actions      | Allow `npm publish`              |

- A new trusted publisher expires when nothing is published with it within 2 days.
- npm does not check these values when you save them. Set it up again if you rename the workflow file or the repository.

### Version Management

See [VERSIONING.md](./VERSIONING.md) for the steps of a release and for beta versions.

## Documentation Website Deployment (GitHub Pages)

### Automatic Deployment

The website is deployed when:

- **A GitHub release is created**, also for a beta. The library is built from the source.
- **"Publish to NPM" is completed**, also when it failed. The library is installed from npm, with the version in `package.json`.
- **Someone starts it by hand** (`workflow_dispatch`)
  - Go to: Actions tab → "Deploy Documentation" → "Run workflow"

A push to `main` does not deploy the website.

### Workflow Steps

1. Builds the library, or installs it from npm
2. Builds the documentation website
3. Builds the version 2 docs, see [VERSION_2_DOCS.md](./VERSION_2_DOCS.md)
4. Deploys to GitHub Pages

### GitHub Pages Configuration

1. Go to repository **Settings** → **Pages**
2. **Source**: Select "GitHub Actions"

### Website URL

The website will be available at:

- **Production**: https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/

## Workflows

### `.github/workflows/npm-publish.yml`

**Trigger Conditions:**

- `release` event with type `created` (when GitHub Release is created)
- `workflow_dispatch` (manual trigger from Actions UI)

**What it does:**

1. Checks out code
2. Sets up pnpm and Node.js
3. Installs dependencies
4. Runs tests
5. Builds library
6. Publishes to npm

### `.github/workflows/deploy-docs.yml`

**Trigger Conditions:**

- `release` event with type `created`
- `workflow_run`: "Publish to NPM" is completed
- `workflow_dispatch` (manual trigger from Actions UI)

**What it does:**

1. Checks out code
2. Sets up pnpm and Node.js
3. Installs dependencies
4. Builds library (for docs to use)
5. Builds documentation website
6. Deploys to GitHub Pages

## Workflow Trigger Summary

| Workflow        | Trigger                                       | Frequency                      |
| --------------- | --------------------------------------------- | ------------------------------ |
| **NPM Publish** | GitHub Release created                        | When you publish a new version |
| **Deploy Docs** | GitHub Release created, NPM Publish completed | With every new version         |

Both workflows can also be manually triggered from the Actions tab if needed.

## Local Development

### Library

```bash
pnpm run dev:examples  # Run examples app
pnpm run build:watch   # Watch mode build
```

### Documentation

```bash
pnpm run dev:docs      # Start docs dev server
pnpm run build:docs    # Build docs for production
```

## Troubleshooting

### NPM Publish Fails

- With an authentication error, check the values of the [trusted publisher](#trusted-publisher)
- Verify package.json version is updated
- Ensure you have publish permissions on npm

### GitHub Pages Not Updating

- Check GitHub Actions workflow runs successfully
- Verify Pages source is set to "GitHub Actions"
- Check workflow has correct permissions
