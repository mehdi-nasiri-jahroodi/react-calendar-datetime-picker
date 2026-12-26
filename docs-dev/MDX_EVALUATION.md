# MDX and Nextra Evaluation

**Status: proposal, not implemented.** The documentation website in `docs/` does not use MDX. No MDX packages are installed and `docs/next.config.js` has no MDX configuration.

This document compares ways to simplify content-heavy documentation pages.

## Current Approach

Each page is split into a content file and a component that renders it:

```
docs/app/getting-started/
├── gettingStartedContent.ts   # Text and code samples as TypeScript objects
├── layout.tsx                 # Page metadata
└── page.tsx                   # Renders the content
```

This gives full control and type checking, but text is harder to write and review than Markdown. The Quick Start page needs about 290 lines across `page.tsx` and `gettingStartedContent.ts`.

## Options

|                     | Current            | MDX with `@next/mdx`     | Nextra 4                        |
| ------------------- | ------------------ | ------------------------ | ------------------------------- |
| Content format      | TypeScript objects | Markdown and JSX         | Markdown and JSX                |
| Migration effort    | None               | Low, one page at a time  | High, replaces layout and theme |
| Sidebar navigation  | Custom             | Custom                   | Generated from files            |
| Search              | Custom             | Custom                   | Built in (Pagefind)             |
| Existing components | Used directly      | Imported in `.mdx` files | Need adapting to the theme      |
| Interactive pages   | TSX                | Stay in TSX              | Stay in TSX                     |

## Recommendation

If the content files become a burden, start with `@next/mdx` on one simple page such as `installation`. It keeps the current layout, sidebar and search. Pages with a lot of state (`examples`, `playground`, `customization`) should stay in TSX.

Consider Nextra only if generated navigation and built-in search are worth replacing the current site layout.

## Setting Up `@next/mdx`

1. Install the packages in the docs workspace:

   ```bash
   cd docs
   pnpm add @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
   ```

   Keep the major version of `@next/mdx` in line with the installed version of `next`.

2. Wrap the existing configuration in `docs/next.config.js`:

   ```js
   const withMDX = require('@next/mdx')()

   const nextConfig = {
     pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx']
     // ...existing options
   }

   module.exports = withMDX(nextConfig)
   ```

3. Create `docs/mdx-components.tsx`. The App Router requires this file, and MDX does not work without it:

   ```tsx
   import type { MDXComponents } from 'mdx/types'

   const components: MDXComponents = {}

   export function useMDXComponents(): MDXComponents {
     return components
   }
   ```

4. Convert one page: create `page.mdx`, then delete `page.tsx` from the same folder. Two page files in one folder resolve to the same route.

5. Move the wrapper markup from `page.tsx` (`max-w-4xl mx-auto ...` and `prose prose-lg max-w-none`) into `layout.tsx`, otherwise the page loses its styling.

### Using Existing Components

`CodeBlock` takes its content from the `code` prop, not from children:

```mdx
import { CodeBlock, Note } from '../components'

# Installation

<CodeBlock language='bash' code='npm install react-calendar-datetime-picker' />

<Note>Import the stylesheet once in your app.</Note>
```

## Notes on Nextra

Nextra 4 supports only the App Router. Older guides that use a `pages/` directory, `theme.config.tsx` or the `theme` and `themeConfig` options do not apply. Theme options are passed as props to the layout components in `app/layout.tsx` instead.

## References

- [Next.js MDX guide](https://nextjs.org/docs/app/guides/mdx)
- [Nextra 4 migration guide](https://the-guild.dev/blog/nextra-4)
