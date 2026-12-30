import { current, continuation } from './canon/save.js'
import { journal } from './quest.js'
import { onRealmExit } from '../shared/realm-life.js'

// Keep a session-only campaign visible even if storage was blocked or a write failed.
type RecordBook = ReturnType<typeof journal>
let running: { slot: string; book: RecordBook } | undefined

export function trackCampaign(slot: string, book: RecordBook) {
  running = { slot, book }
  onRealmExit(() => {
    running = undefined
  })
}

// True while an episode plays. The open ring search after it is free play.
export const inStory = () => !!running && running.book.data.step !== 'explore'

export function readCampaign(slot: string) {
  if (running?.slot === slot) return running.book
  // The journal can migrate older records on load. Don't persist a migration
  // until the traveler actually resumes play.
  return journal({ getItem: (key: string) => localStorage.getItem(key), setItem: () => {} }, slot)
}

type ChapterBook = NonNullable<ReturnType<typeof continuation>>
let sequel: { slot: string; book: ChapterBook } | undefined

export function trackChapter(slot: string, book: ChapterBook) {
  sequel = { slot, book }
  onRealmExit(() => { sequel = undefined })
}

export function readChapter(slot: string, first: RecordBook['data']) {
  return sequel?.slot === slot ? sequel.book.data : current(slot, first)
}
export const playingChapter = () => !!sequel
export const chapterSaved = () => sequel?.book.saved ?? true
