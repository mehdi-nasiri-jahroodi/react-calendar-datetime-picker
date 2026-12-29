// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { build, type Rollup } from 'vite'
import path from 'path'

const src = path.resolve(__dirname, '../../src')

/** Bundle an app that only has this code, like a user does */
const bundle = async (code: string) => {
  const result = (await build({
    configFile: false,
    logLevel: 'silent',
    resolve: { alias: { lib: src } },
    plugins: [
      {
        name: 'app',
        resolveId: (id) => (id === 'app.ts' ? '\0app' : null),
        load: (id) => (id === '\0app' ? code : null)
      }
    ],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: 'app.ts',
        external: ['react', 'react-dom', 'react/jsx-runtime']
      }
    }
  })) as Rollup.RollupOutput
  return result.output
    .map((file) => (file.type === 'chunk' ? file.code : ''))
    .join('')
}

const WHEEL = 'time-wheel-bar'
const LANGUAGES = { de: 'Januar', es: 'Enero', fr: 'Janvier', ko: '1월' }

describe('optional parts', () => {
  it('are not in an app that does not import them', async () => {
    const code = await bundle(
      `import { DtPicker } from 'lib/index'; console.log(DtPicker)`
    )
    expect(code).toContain('calendar-picker-input')
    expect(code).not.toContain(WHEEL)
    Object.values(LANGUAGES).forEach((month) =>
      expect(code).not.toContain(`"${month}"`)
    )
  })

  it('only add the imported language', async () => {
    const code = await bundle(
      `import { fr } from 'lib/locales'; console.log(fr)`
    )
    expect(code).toContain(LANGUAGES.fr)
    expect(code).not.toContain(`"${LANGUAGES.de}"`)
    expect(code).not.toContain(LANGUAGES.es)
    expect(code).not.toContain(LANGUAGES.ko)
  })

  it('add the wheel when it is imported', async () => {
    const code = await bundle(
      `import { WheelTimePicker } from 'lib/addons'; console.log(WheelTimePicker)`
    )
    expect(code).toContain(WHEEL)
    expect(code).not.toContain('calendar-picker-input')
  })
})
