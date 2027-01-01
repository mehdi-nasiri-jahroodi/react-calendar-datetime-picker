import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { utilityCategories } from '../../docs/app/api-reference/apiReference'
import * as library from '../../src'

const run = (code: string) =>
  new Function(...Object.keys(library), code)(...Object.values(library))

/** Split an example into calls and the results in the comments after them */
function readExample(example: string) {
  const results: { call: string; setup: string; expected: string }[] = []
  let setup = ''
  for (const block of example.split('\n\n')) {
    let call = ''
    let expected = ''
    const endCall = () => {
      if (expected) results.push({ call, setup, expected })
      else if (call) setup += `${call}\n`
      call = ''
      expected = ''
    }
    for (const line of block.split('\n')) {
      const [, code, comment] = /^(.*?)(?:\/\/ ?(.*))?$/.exec(line)!
      if (code.trim() && expected) endCall()
      if (code.trim()) call += `${code}\n`
      if (comment !== undefined) expected += `${comment}\n`
    }
    endCall()
  }
  return results
}

describe('examples of the utility functions in the docs', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 4, 8, 12), toFake: ['Date'] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each(
    utilityCategories.flatMap((category) =>
      category.utilities.map(({ name, example }) => [name, example])
    )
  )('%s', (name, example) => {
    const results = readExample(example)
    expect(results.length).toBeGreaterThan(0)
    expect(example).toContain(`${name}(`)
    for (const { call, setup, expected } of results) {
      expect(run(`${setup}\nreturn ${call}`), call).toEqual(
        run(`return (${expected})`)
      )
    }
  })
})
