import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reportEvent } from '../src/lib/events'
import { shareConference } from '../src/lib/share'
import type { Conference } from '../src/types'

vi.mock('../src/lib/events', () => ({ reportEvent: vi.fn() }))

const ICLR: Conference = {
  id: 'iclr-2027',
  name: 'ICLR',
  fullName: 'International Conference on Learning Representations',
  year: 2027,
  field: 'AI/ML',
  deadline: '2026-09-25T23:59:59',
  location: 'TBA',
  weight: 18,
  featured: true,
  updatedAt: '2026-07-30',
}

const LINK = 'https://what-next.app/s/iclr-2027'

// desktop browsers: no Web Share API, so the link goes to the clipboard
describe('shareConference without a share sheet', () => {
  beforeEach(() => {
    vi.stubGlobal('location', { origin: 'https://what-next.app' })
    vi.stubGlobal('window', { prompt: vi.fn() })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('copies the link and counts a share', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    expect(await shareConference(ICLR)).toBe('copied')
    expect(writeText).toHaveBeenCalledWith(LINK)
    expect(reportEvent).toHaveBeenCalledWith('share', 'iclr-2027')
    expect(window.prompt).not.toHaveBeenCalled()
  })

  // these used to report 'copied' and count a share with nothing copied
  it.each([
    ['refuses', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } }],
    ['is missing', {}],
  ])('shows the link when the clipboard %s', async (_, nav) => {
    vi.stubGlobal('navigator', nav)
    expect(await shareConference(ICLR)).toBe('shown')
    expect(window.prompt).toHaveBeenCalledWith('Copy this link to share it', LINK)
    expect(reportEvent).not.toHaveBeenCalled()
  })
})
