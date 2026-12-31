import assert from 'node:assert/strict'
import { test } from 'node:test'
import { OPENING, RENDER, flapAt, mouthOf, pointOf } from '../film/lid.ts'

const near = (a: number, b: number, by = 0.01) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`)

test('the opening is where the render has its flap, whichever way the can is held', () => {
  for (const turn of [0, -125, 104, -104]) {
    const pose = { x: 40, y: 70, turn, h: 900 }
    const m = mouthOf(pose)
    const middle = pointOf(pose, (OPENING.left + OPENING.right) / 2, (OPENING.back + OPENING.front) / 2)
    near(m.x, middle.x)
    near(m.y, middle.y)
    // its two ends are the ends of the opening, and the one it calls low is the low one
    near(Math.hypot(m.low.x, m.low.y), (((OPENING.right - OPENING.left) / 2) * 900) / RENDER.h)
    assert.ok(m.low.y >= -0.001)
    // the way out is the way the lid faces: up when the can stands
    const lid = pointOf(pose, 100, 0)
    const base = pointOf(pose, 100, RENDER.h)
    near(m.out.x, (lid.x - base.x) / 900)
    near(m.out.y, (lid.y - base.y) / 900)
  }
})

test('a can tipped to pour has its lid facing down, and one held beside the list a little below level', () => {
  assert.ok(mouthOf({ x: 0, y: 0, turn: -125, h: 1 }).out.y > 0.5)
  const beside = mouthOf({ x: 0, y: 0, turn: 104, h: 1 }).out
  assert.ok(beside.x > 0.9 && beside.y > 0)
})

test('the flap covers the opening when it is shut, and is clear of it when it is open', () => {
  const heights = (open: number) => (flapAt(open).match(/[LMQ][^LMQZ]+/g) ?? []).flatMap((part) => part.slice(1).trim().split(/\s+/).map(Number).filter((_, i) => i % 2 === 1))
  assert.ok(Math.max(...heights(0)) >= OPENING.front)
  assert.ok(Math.max(...heights(1)) <= OPENING.back)
})
