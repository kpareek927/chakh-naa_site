/**
 * The opening in the lid. The can renders have a flap in the lid, drawn shut: a hinge along the back and a tab for
 * the thumb in front. When a can tips, that flap opens, and what is poured comes out through the opening behind it
 * and nowhere else. This file knows where the opening is on the render and where that puts it on the stage.
 *
 * Lengths are in the pixels of the 200 g renders, 733 by 2183, whose lids are all the same.
 */
import type { Mouth } from './pour'

export const RENDER = { w: 733, h: 2183 } as const
/** The opening: its two ends along the lid, its back edge (the hinge) and its front edge. */
export const OPENING = { left: 254, right: 479, back: 57, front: 92 } as const
/** The hinge the flap turns on, and how far the flap reaches from it: along the lid, and standing straight up. */
const HINGE = { left: 267, right: 466, y: 56 } as const
const FLAP = { flat: 36, tall: 180, wider: 14, tab: 11 } as const
/** How far the flap turns: past upright, so that it leans back clear of what comes out. */
const TURN = (155 * Math.PI) / 180

/** A can on the stage: where the top left corner of its render is, how far it has turned, how tall it is. */
export type Pose = { x: number; y: number; turn: number; h: number }

/** Where a point of the render is on the stage. */
export const pointOf = (pose: Pose, x: number, y: number) => {
  const a = (pose.turn * Math.PI) / 180
  const k = pose.h / RENDER.h
  return { x: pose.x + (x * Math.cos(a) - y * Math.sin(a)) * k, y: pose.y + (x * Math.sin(a) + y * Math.cos(a)) * k }
}

/** The opening of a can on the stage. */
export function mouthOf(pose: Pose): Mouth {
  const line = (OPENING.back + OPENING.front) / 2
  const ends = [pointOf(pose, OPENING.left, line), pointOf(pose, OPENING.right, line)] as const
  const low = ends[0].y > ends[1].y ? ends[0] : ends[1]
  const x = (ends[0].x + ends[1].x) / 2
  const y = (ends[0].y + ends[1].y) / 2
  const a = (pose.turn * Math.PI) / 180
  return {
    x,
    y,
    low: { x: low.x - x, y: low.y - y },
    out: { x: Math.sin(a), y: -Math.cos(a) },
    deep: (((OPENING.front - OPENING.back) / 2) * pose.h) / RENDER.h,
  }
}

/** The outline of the flap, from shut (0) to open (1). */
export function flapAt(open: number): string {
  const a = open * TURN
  const y = HINGE.y + FLAP.flat * Math.cos(a) - FLAP.tall * Math.sin(a)
  const wider = FLAP.wider * Math.cos(a)
  const left = HINGE.left - wider
  const right = HINGE.right + wider
  const mid = (left + right) / 2
  const tab = y + FLAP.tab * (y >= HINGE.y ? 1 : -1)
  const n = (v: number) => v.toFixed(1)
  return `M${HINGE.left} ${HINGE.y}L${HINGE.right} ${HINGE.y}L${n(right)} ${n(y)}L${n(mid + 32)} ${n(y)}Q${n(mid + 26)} ${n(tab)} ${n(mid)} ${n(tab)}Q${n(mid - 26)} ${n(tab)} ${n(mid - 32)} ${n(y)}L${n(left)} ${n(y)}Z`
}

/** Opens the lid of the can that pours. Shut, the render's own flap is what is seen. */
export function openLid(pourer: HTMLElement, open: number) {
  const now = open.toFixed(2)
  if (pourer.dataset.lid === now) return
  pourer.dataset.lid = now
  pourer.querySelector('[data-flap]')?.setAttribute('d', flapAt(open))
}
