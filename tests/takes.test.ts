import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coverReach, fitTo } from '../film/cover.ts'
import { FOCUS, focusAt, focusRest, focusScreens, standAside } from '../film/focus.ts'
import { dishAt, tossAt } from '../film/sprinkle-time.ts'
import { AT, LEAD, LEN, TAIL, lerp, screens } from '../film/timeline.ts'

test('a film with something after its last pour is that much longer', () => {
  assert.equal(screens(1), LEAD + LEN + TAIL)
  assert.equal(screens(1, 2.5), LEAD + LEN + TAIL + 2.5)
})

test('the poured mass must stand off as far as the farthest corner is from the shape', () => {
  // a 20 px square in the middle of a 100 px stage: the corners are the farthest points from it
  const square = [Float32Array.from([0, 0, 1, 0, 1, 1, 0, 1])]
  const stage = { x: 0, y: 0, w: 100, h: 100 }
  const reach = coverReach(stage, [{ outlines: square, box: { x: 40, y: 40, w: 20, h: 20 }, clip: stage }])
  assert.ok(Math.abs(reach - Math.hypot(40, 40)) < 0.01, `got ${reach}`)
})

test('each panel of a picture in several panels is covered by its own shape, not by its neighbour’s', () => {
  const dot = [Float32Array.from([0.5, 0.5])]
  const stage = { x: 0, y: 0, w: 200, h: 100 }
  const left = { outlines: dot, box: { x: 0, y: 0, w: 20, h: 20 }, clip: { x: 0, y: 0, w: 100, h: 100 } }
  const right = { outlines: dot, box: { x: 180, y: 80, w: 20, h: 20 }, clip: { x: 100, y: 0, w: 100, h: 100 } }
  // the left panel's far corner is (100, 100) from a dot at (10, 10); the right panel's is (100, 0) from (190, 90)
  const reach = coverReach(stage, [left, right])
  assert.ok(Math.abs(reach - Math.hypot(90, 90)) < 0.01, `got ${reach}`)
})

test('bringing a can forward puts it exactly where it is wanted', () => {
  const can = { x: 300, y: 200, w: 50, h: 150 }
  const to = fitTo(can, { middle: 700, foot: 800, h: 600 })
  assert.equal(to.scale, 4)
  // the can's middle and foot, after the row is scaled about its top left corner and moved
  assert.equal(to.x + to.scale * (can.x + can.w / 2), 700)
  assert.equal(to.y + to.scale * (can.y + can.h), 800)
})

test('the flavours come forward one after another, each resting before the next moves', () => {
  assert.deepEqual(focusAt(FOCUS.start - 0.01, 3), { from: -1, to: -1, mix: 1 })
  const moving = focusAt(FOCUS.start + FOCUS.move / 2, 3)
  assert.equal(moving.from, -1)
  assert.equal(moving.to, 0)
  assert.ok(moving.mix > 0 && moving.mix < 1)
  for (let i = 0; i < 3; i += 1) assert.deepEqual(focusAt(focusRest(i), 3), { from: i, to: i, mix: 1 })
  assert.deepEqual(focusAt(FOCUS.start + focusScreens(3) + 5, 3), { from: 2, to: 2, mix: 1 })
  assert.ok(FOCUS.start > AT.can[1], 'the line-up rests before the first can moves')
})

test('the can goes down the list one dish at a time: each is topped before it moves on', () => {
  assert.deepEqual(dishAt(0, 8), { dish: 0, travel: 0, share: 0 })
  let before = -1
  for (let i = 0; i <= 400; i += 1) {
    const at = dishAt(i / 400, 8)
    const done = at.dish + at.share
    assert.ok(done >= before - 1e-9, `the topping went backwards at ${i / 400}`)
    assert.ok(at.share === 0 || at.travel === 1, 'it does not pour while it is still on its way')
    before = done
  }
  assert.deepEqual(dishAt(1, 8), { dish: 7, travel: 1, share: 1 })
})

test('what is shaken out of a can held nearly level leaves along the can and comes down on the dish', () => {
  const lip = { x: 100, y: 50 }
  const dish = { x: 190, y: 110 }
  const slope = 0.25 // the can points a quarter as far down as across
  assert.deepEqual(tossAt(lip, dish, slope, 0), lip)
  assert.deepEqual(tossAt(lip, dish, slope, 1), dish)
  // just out of the can it is still going the way the can points
  const first = tossAt(lip, dish, slope, 0.01)
  assert.ok(Math.abs((first.y - lip.y) / (first.x - lip.x) - slope) < 0.02, 'it leaves along the can')
  let before = lip
  for (let i = 1; i <= 50; i += 1) {
    const at = tossAt(lip, dish, slope, i / 50)
    assert.ok(at.x > before.x && at.y > before.y, 'it only goes on and down')
    before = at
  }
  // and it works the same from the other side
  const left = tossAt({ x: 300, y: 50 }, { x: 210, y: 110 }, slope, 0.5)
  const right = tossAt(lip, dish, slope, 0.5)
  assert.ok(Math.abs(300 - left.x - (right.x - 100)) < 1e-9 && Math.abs(left.y - right.y) < 1e-9)
})

test('a can held so steeply that the dish is not far enough below it still lands on the dish', () => {
  const at = tossAt({ x: 0, y: 0 }, { x: 100, y: 20 }, 0.6, 1)
  assert.deepEqual(at, { x: 100, y: 20 })
  for (let i = 1; i <= 20; i += 1) assert.ok(tossAt({ x: 0, y: 0 }, { x: 100, y: 20 }, 0.6, i / 20).y >= 0, 'it never rises out of the can')
})

test('as one flavour gives way to the next, a can is always in view and none lies under the new words', () => {
  // three pairs in a row, 100 wide and 20 apart, each brought forward to stand about `middle`
  const pairs = [0, 120, 240].map((x) => ({ x, w: 100 }))
  for (const [W, middle, scale] of [[375, 0.5, 2.6], [1024, 0.7, 3.8], [1920, 0.7, 5]] as const) {
    // where every pair stands while flavour k is forward
    const stand = (k: number) => {
      const x = W * middle - scale * (k * 120 + 50)
      const aside = standAside(pairs, k, { scale, x }, W)
      return pairs.map((pair, i) => {
        const l = x + scale * (pair.x + (i === k ? 0 : i < k ? aside.before : aside.after))
        return { l, r: l + scale * pair.w }
      })
    }
    for (const k of [0, 1, 2]) {
      stand(k).forEach(({ l, r }, i) => assert.ok(i === k || r <= 0 || l >= W, 'the others wait off the stage'))
    }
    for (const k of [0, 1]) {
      const to = stand(k + 1)
      for (let n = 0; n <= 100; n += 1) {
        const mix = n / 100
        const now = stand(k).map((box, i) => {
          const end = to[i] ?? box
          return { l: lerp(box.l, end.l, mix), r: lerp(box.r, end.r, mix) }
        })
        assert.ok(now.some(({ l, r }) => r > 0 && l < W), `an empty stage ${W} wide, ${n}% from ${k}`)
        if (mix > FOCUS.words) assert.ok((now[k]?.r ?? 0) <= 0, `the last can is still there at ${n}% on ${W}`)
      }
    }
  }
})
