'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { clamp } from './travel'

/** How fast the painting travels to a flag: steady, and never longer than this. */
const TRAVEL_MS = 1200
const TRAVEL_PX_PER_MS = 2.6

/**
 * The painting engine. The scenes arrive as ordinary HTML, stacked: that is the downward layout, and it needs
 * nothing from this file. When `html.wide` is set, the stage is pinned and this engine turns the page's own
 * downward scroll into sideways travel by writing one number, --tx, once a frame. CSS does the rest.
 *
 * It also tells the border where you are (--t and data-scene on <html>), carries you to a scene when a flag
 * is tapped, and follows the keyboard.
 */
export function Painting({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const found = trackRef.current
    if (!found) return
    const track: HTMLDivElement = found
    const root = document.documentElement
    const stage = track.querySelector<HTMLElement>('.stage')!
    const strip = track.querySelector<HTMLElement>('.strip')!
    const scenes = Array.from(strip.querySelectorAll<HTMLElement>('[data-scene]'))
    let wide = false
    let travel = 0
    let frame = 0
    let journey = 0
    let playTimer = 0

    /** Where each scene begins, as a scroll position. */
    const stops = () =>
      scenes.map((scene) => ({
        id: scene.id,
        scene,
        at: track.offsetTop + (wide ? Math.min(scene.offsetLeft, travel) : scene.offsetTop),
      }))

    function measure() {
      wide = root.classList.contains('wide')
      if (wide) {
        travel = Math.max(0, strip.scrollWidth - stage.clientWidth)
        // exact, where the stylesheet could only estimate: the window less its scroll bar
        track.style.height = `${travel + stage.offsetHeight}px`
      } else {
        track.style.height = ''
        track.style.removeProperty('--tx')
        travel = Math.max(1, track.offsetHeight - window.innerHeight)
      }
      // where the flags stand along the border's line
      for (const stop of stops()) {
        root.style.setProperty(`--t-${stop.id}`, clamp((stop.at - track.offsetTop) / Math.max(1, travel), 0, 1).toFixed(4))
      }
      update()
    }

    function update() {
      frame = 0
      const y = window.scrollY - track.offsetTop
      const tx = clamp(y, 0, travel)
      if (wide) track.style.setProperty('--tx', `${tx}px`)
      root.style.setProperty('--t', (tx / Math.max(1, travel)).toFixed(4))

      // the scene you are at is the one under the middle of the window
      let current = scenes[0]!
      if (wide) {
        const middle = tx + stage.clientWidth / 2
        for (const scene of scenes) if (scene.offsetLeft <= middle) current = scene
      } else {
        const middle = y + window.innerHeight / 2
        for (const scene of scenes) if (scene.offsetTop <= middle) current = scene
      }
      const past = y > travel + (wide ? stage.offsetHeight / 2 : window.innerHeight / 2)
      const name = past ? 'after' : current.id
      if (root.dataset.scene !== name) {
        root.dataset.scene = name
        if (!past) play(current)
      }
    }

    /** A scene's puppets do their trick three times when it arrives, then rest. */
    function play(scene: HTMLElement) {
      window.clearTimeout(playTimer)
      for (const other of scenes) delete other.dataset.play
      if (root.dataset.travelling) return
      scene.dataset.play = ''
      playTimer = window.setTimeout(() => delete scene.dataset.play, 1700)
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    /**
     * Where the painting has to stand to show a place. A scene is shown from its start. Anything inside a
     * scene, such as the ticket, is shown whole: the painting travels on until its far edge is on the stage.
     */
    function placeOf(id: string): { at: number; scene: HTMLElement } | null {
      const target = document.getElementById(id)
      const scene = target?.closest<HTMLElement>('[data-scene]')
      if (!target || !scene || !strip.contains(scene)) return null
      let x = scene.offsetLeft
      if (target !== scene) {
        const farEdge = target.getBoundingClientRect().right - strip.getBoundingClientRect().left
        x = Math.max(x, farEdge + 40 - stage.clientWidth)
      }
      return { at: track.offsetTop + clamp(x, 0, travel), scene }
    }

    /**
     * Carry the visitor to a place on the painting, at a steady speed. Only on a wide screen: in the downward
     * layout a link to a place is an ordinary link, and the browser does the scrolling.
     */
    function travelTo(id: string, atOnce = false): boolean {
      if (!wide) return false
      const stop = placeOf(id)
      if (!stop) return false
      cancelAnimationFrame(journey)
      if (atOnce) {
        window.scrollTo(0, stop.at)
        return true
      }
      const from = window.scrollY
      const distance = stop.at - from
      const duration = Math.min(TRAVEL_MS, Math.abs(distance) / TRAVEL_PX_PER_MS)
      const began = performance.now()
      root.dataset.travelling = ''
      const step = (now: number) => {
        const k = duration ? Math.min(1, (now - began) / duration) : 1
        window.scrollTo(0, from + distance * k)
        if (k < 1) journey = requestAnimationFrame(step)
        else {
          delete root.dataset.travelling
          play(stop.scene)
        }
      }
      journey = requestAnimationFrame(step)
      return true
    }

    /** Flags, buttons and the pointer are ordinary links to a scene. On a wide screen the engine does the travelling. */
    function onClick(event: MouseEvent) {
      if (!wide || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const id = link?.getAttribute('href')?.slice(1)
      if (id && travelTo(id)) {
        event.preventDefault()
        history.pushState(null, '', `#${id}`)
      }
    }

    /** When the keyboard reaches something that is off screen, the painting travels there first. */
    function onFocus(event: FocusEvent) {
      if (!wide) return
      const target = event.target as HTMLElement
      if (!strip.contains(target)) return
      // Measured along the strip, not on the screen: the strip only moves at the next frame, so a place on
      // the screen read now would be out of date for anyone tabbing quickly.
      const origin = strip.getBoundingClientRect().left
      const box = target.getBoundingClientRect()
      const left = box.left - origin
      const right = box.right - origin
      const standing = clamp(window.scrollY - track.offsetTop, 0, travel)
      const margin = 24
      const width = stage.clientWidth
      if (left >= standing + margin && right <= standing + width - margin) return
      // show its scene from the start if the thing can be seen from there; otherwise just bring it on
      const start = target.closest<HTMLElement>('[data-scene]')?.offsetLeft ?? left
      const x = left >= start + margin && right <= start + width - margin ? start : left < standing + margin ? left - margin : right + margin - width
      window.scrollTo(0, track.offsetTop + clamp(x, 0, travel))
    }

    function onHash() {
      travelTo(window.location.hash.slice(1), true)
    }

    // the border's main button drops away while the ticket is on screen
    const ticket = track.querySelector('[data-ticket]')
    const watcher = new IntersectionObserver(
      ([entry]) => {
        root.dataset.ticket = entry?.isIntersecting ? 'on' : 'off'
      },
      { threshold: 0.4 },
    )
    if (ticket) watcher.observe(ticket)

    const layout = new MutationObserver(measure)
    layout.observe(root, { attributes: true, attributeFilter: ['class'] })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('hashchange', onHash)
    document.addEventListener('click', onClick)
    document.addEventListener('focusin', onFocus)

    measure()
    if (window.location.hash) onHash()
    // pictures and fonts can change the height of the downward layout as they arrive
    window.addEventListener('load', measure)

    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(journey)
      window.clearTimeout(playTimer)
      watcher.disconnect()
      layout.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('load', measure)
      document.removeEventListener('click', onClick)
      document.removeEventListener('focusin', onFocus)
    }
  }, [])

  return (
    <div className="track" ref={trackRef}>
      <div className="stage">
        <div className="strip">{children}</div>
      </div>
    </div>
  )
}
