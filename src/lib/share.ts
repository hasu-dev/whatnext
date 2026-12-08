import type { Conference } from '../types'
import { deadlineDate } from './status'
import { reportEvent } from './events'

/**
 * Share a conference. On touch devices with the Web Share API this opens
 * the native iOS/Android share sheet; elsewhere it copies the share URL,
 * or shows it in a prompt when the clipboard can't be written.
 * Must be called directly from a user gesture (navigator.share requires
 * it), so keep it first in the click handler — no awaits before it.
 */
export async function shareConference(conf: Conference): Promise<'shared' | 'copied' | 'shown' | 'cancelled'> {
  const url = `${location.origin}/s/${conf.id}`
  const nativeCapable = typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches

  if (nativeCapable) {
    try {
      await navigator.share({
        title: `${conf.name} ${conf.year}`,
        text: `${conf.fullName} — deadline ${deadlineDate(conf.deadline)}`,
        url,
      })
      reportEvent('share', conf.id)
      return 'shared'
    } catch {
      // user dismissed the sheet (AbortError) — not a share
      return 'cancelled'
    }
  }

  try {
    await navigator.clipboard.writeText(url)
  } catch {
    // no clipboard here (insecure context, permission denied, or the page
    // lost focus): show the link so it can still be copied by hand
    window.prompt('Copy this link to share it', url)
    return 'shown'
  }
  reportEvent('share', conf.id)
  return 'copied'
}
