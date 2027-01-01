import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const UTILS = join(process.cwd(), 'src/utils')

describe('date functions in Server Components', () => {
  // The build marks hooks and components with 'use client'. A date function that
  // needs code from there crashes in a Server Component of Next.js.
  it.each(readdirSync(UTILS).filter((file) => /\.tsx?$/.test(file)))(
    '%s uses no code of hooks or components',
    (file) => {
      const imports = readFileSync(join(UTILS, file), 'utf8').match(
        /^(import|export)\s(?!type\b)[^'"]*from\s+['"][^'"]+['"]/gm
      )
      const clientImports = (imports ?? []).filter((line) =>
        /['"][^'"]*\/(hooks|components|addons)(\/|['"])/.test(line)
      )
      expect(clientImports).toEqual([])
    }
  )
})
