import { loadChapter } from './save.js'
import { trackChapter } from '../record.ts'
import { setAlly } from '../../shared/allies.js'

export function openChapter(region, query) {
  const page = loadChapter(region, query)
  if (!page) return
  trackChapter(page.slot, page.book)
  setAlly(null)
  return page
}
