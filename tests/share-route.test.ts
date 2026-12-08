import { describe, expect, it, vi } from 'vitest'
import { onRequestGet } from '../functions/s/[id]'

vi.mock('../data/index.json', () => ({
  default: [
    {
      id: 'iclr-2027',
      name: 'ICLR',
      fullName: 'International Conference on Learning Representations',
      year: 2027,
      field: 'AI/ML',
      deadline: '2026-09-25T23:59:59',
      location: 'TBA',
    },
  ],
}))

const SHELL =
  '<!doctype html><html><head><title>what-next.app — conference heat map</title></head><body></body></html>'

async function get(id: string): Promise<string> {
  const response = await onRequestGet({
    request: new Request(`https://what-next.app/s/${id}`),
    params: { id },
    env: { ASSETS: { fetch: async () => new Response(SHELL) } },
  })
  return response.text()
}

describe('/s/{id}', () => {
  it('replaces the page title instead of adding a second one', async () => {
    const html = await get('iclr-2027')
    expect(html.match(/<title>/g)).toHaveLength(1)
    expect(html).toContain('<title>ICLR 2027 — deadline 2026-09-25</title>')
    expect(html).toContain('<meta property="og:title" content="ICLR 2027 — deadline 2026-09-25">')
  })

  it('serves the plain shell for an unknown id', async () => {
    expect(await get('nope-2027')).toBe(SHELL)
  })
})
