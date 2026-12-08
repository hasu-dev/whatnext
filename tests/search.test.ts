import { describe, expect, it } from 'vitest'
import { parseQuery } from '../src/lib/search'

const text = (value: string) => ({ kind: 'text', value })

describe('parseQuery', () => {
  it.each([
    ['a b', [[text('a')], [text('b')]], []],
    ['a OR b', [[text('a'), text('b')]], []],
    ['a OR b c', [[text('a'), text('b')], [text('c')]], []],
    // a leading OR has nothing to join, so it must not leak onto "b"
    ['OR a b', [[text('a')], [text('b')]], []],
    ['a -b', [[text('a')]], [text('b')]],
    ['a NOT b', [[text('a')]], [text('b')]],
    ['a OR -b c', [[text('a')], [text('c')]], [text('b')]],
    ['#LLM field:Vision', [[{ kind: 'tag', value: 'llm' }], [{ kind: 'field', value: 'vision' }]], []],
  ])('%j', (query, groups, excludes) => {
    expect(parseQuery(query)).toEqual({ groups, excludes })
  })
})
