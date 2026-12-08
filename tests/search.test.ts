import { describe, expect, it } from 'vitest'
import { isSearchMiss, parseQuery } from '../src/lib/search'
import type { Conference } from '../src/types'

const ICLR: Conference = {
  id: 'iclr-2027',
  name: 'ICLR',
  fullName: 'International Conference on Learning Representations',
  year: 2027,
  field: 'AI/ML',
  tags: ['deep-learning'],
  deadline: '2026-09-25T23:59:59',
  location: 'TBA',
  weight: 18,
  featured: true,
  updatedAt: '2026-07-30',
}

const SIGGRAPH: Conference = {
  id: 'siggraph-2026',
  name: 'SIGGRAPH',
  fullName: 'ACM SIGGRAPH Conference on Computer Graphics and Interactive Techniques',
  year: 2026,
  field: 'GRAPHICS',
  tags: ['rendering'],
  deadline: '2026-01-22T22:00:00',
  tz: 'UTC',
  location: 'Los Angeles, USA',
  weight: 14,
  featured: false,
  updatedAt: '2026-07-30',
}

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

describe('isSearchMiss', () => {
  it.each([
    ['iclr', false],
    ['#rendering', false],
    ['neurips', true],
    ['#llm', true],
    ['', false],
    ['   ', false],
  ])('%j is a miss: %s', (query, expected) => {
    expect(isSearchMiss([ICLR, SIGGRAPH], query)).toBe(expected)
  })
})
