'use client'

import { useEffect } from 'react'

/**
 * What happens when a thing marked `data-arrive` comes onto the screen. It is marked `data-seen` and keeps
 * that mark: whatever changes for good the first time it is seen, such as the names that turn to bhujia, hangs
 * on it. And it is marked `data-play` for a moment, each time: the puppets in a picture do their trick three
 * times and then rest. This only sets the marks. The changes themselves are in the stylesheets. With script
 * off, or with motion turned down, nothing moves and nothing is missing.
 */
export function Arrivals() {
  useEffect(() => {
    const timers = new Map<Element, number>()
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const thing = entry.target as HTMLElement
          if (!entry.isIntersecting) continue
          thing.dataset.seen = ''
          window.clearTimeout(timers.get(thing))
          thing.dataset.play = ''
          timers.set(
            thing,
            window.setTimeout(() => delete thing.dataset.play, 1700),
          )
        }
      },
      { threshold: 0.3 },
    )
    for (const thing of document.querySelectorAll('[data-arrive]')) watcher.observe(thing)
    return () => {
      watcher.disconnect()
      for (const timer of timers.values()) window.clearTimeout(timer)
    }
  }, [])
  return null
}
