'use client'

import { useEffect } from 'react'

/**
 * When a picture marked `data-arrive` comes onto the screen, its puppets do their trick three times and then
 * rest. This only sets the mark; the trick itself is in pictures.css. With script off, or with motion turned
 * down, nothing moves and nothing is missing.
 */
export function Arrivals() {
  useEffect(() => {
    const timers = new Map<Element, number>()
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const picture = entry.target as HTMLElement
          if (!entry.isIntersecting) continue
          window.clearTimeout(timers.get(picture))
          picture.dataset.play = ''
          timers.set(
            picture,
            window.setTimeout(() => delete picture.dataset.play, 1700),
          )
        }
      },
      { threshold: 0.3 },
    )
    for (const picture of document.querySelectorAll('[data-arrive]')) watcher.observe(picture)
    return () => {
      watcher.disconnect()
      for (const timer of timers.values()) window.clearTimeout(timer)
    }
  }, [])
  return null
}
