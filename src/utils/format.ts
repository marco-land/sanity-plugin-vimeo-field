import type {VimeoVideo, VimeoVideoSize} from './types'

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Picks the thumbnail closest to 295px wide (Vimeo's standard card size). */
export function pickThumbnail(sizes?: VimeoVideoSize[]): VimeoVideoSize | null {
  if (!sizes?.length) {
    return null
  }
  const target = 295
  let best = sizes[0]
  let bestDiff = Math.abs(best.width - target)
  for (const size of sizes) {
    const diff = Math.abs(size.width - target)
    if (diff < bestDiff) {
      best = size
      bestDiff = diff
    }
  }
  return best
}

export function pickLowResVideo(doc: VimeoVideo): string | null {
  const files = doc.files
  if (!files?.length) {
    return null
  }
  const sorted = [...files].sort((a, b) => a.width - b.width)
  return sorted[0].link
}

export function privacyTone(privacy?: string) {
  switch (privacy) {
    case 'anybody':
      return 'positive'
    case 'nobody':
      return 'critical'
    case 'unlisted':
      return 'caution'
    default:
      return 'default'
  }
}

export function privacyLabel(privacy?: string): string {
  switch (privacy) {
    case 'anybody':
      return 'Public'
    case 'nobody':
      return 'Private'
    case 'unlisted':
      return 'Unlisted'
    default:
      return privacy ?? ''
  }
}
