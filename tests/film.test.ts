import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AT, LEAD, LEN, TAIL, clock, heapShare, restAt, screens, seg, smooth, standOff } from '../film/timeline.ts'

test('the film is as long as its lead, its worlds and its tail', () => {
  assert.equal(screens(3), LEAD + 3 * LEN + TAIL)
  assert.equal(clock(LEAD, 0), 0)
  assert.equal(clock(LEAD + LEN, 1), 0)
})

test('one pour is over before the next begins, and each world has time to rest', () => {
  assert.ok(AT.clear[1] < LEN, 'the poured mass has cleared before the next can arrives')
  assert.ok(AT.can[1] < LEN - 0.4, 'the can has landed and the world holds for a while')
  assert.ok(AT.words <= AT.can[1], 'the words are there by the time the can lands')
  assert.ok(restAt(0) - LEAD > AT.can[1] && restAt(0) - LEAD < LEN, 'the place a tab jumps to is inside the rest')
})

test('the stages of a pour come in order', () => {
  assert.ok(AT.arrive[0] <= AT.fall[0] && AT.fall[0] < AT.heap[0], 'tip, then stream, then heap')
  assert.ok(AT.fall[1] > AT.heap[0], 'the heap starts as the stream lands, not after a gap')
  assert.ok(AT.heap[1] <= AT.settle[0] && AT.settle[1] <= AT.clear[0] && AT.clear[1] <= AT.can[0] + 0.06, 'cover, settle, clear, then the can')
})

test('the heap only ever grows, from nothing to the whole screen', () => {
  assert.equal(heapShare(0), 0)
  assert.ok(Math.abs(heapShare(1) - 1) < 1e-9)
  let last = 0
  for (let i = 1; i <= 100; i += 1) {
    const now = heapShare(i / 100)
    assert.ok(now > last, `heap falls back at ${i / 100}`)
    last = now
  }
  assert.ok(heapShare(0.5) < 0.3, 'half way through, the heap is still a heap and not the screen')
})

test('the mass closes in on the paint and never backs off', () => {
  for (const power of [1.7, 3]) {
    assert.equal(standOff(0, power), 1)
    assert.equal(standOff(1, power), 0)
    let last = 1
    for (let i = 1; i <= 100; i += 1) {
      const now = standOff(i / 100, power)
      assert.ok(now <= last)
      last = now
    }
  }
  assert.ok(standOff(0.6, 3) < standOff(0.6, 1.7), 'a higher power is nearer the paint at the same moment')
})

test('seg and smooth stay inside 0 and 1', () => {
  assert.equal(seg(-5, [0, 1]), 0)
  assert.equal(seg(5, [0, 1]), 1)
  assert.equal(seg(0.5, [0, 2]), 0.25)
  assert.equal(smooth(0), 0)
  assert.equal(smooth(1), 1)
  assert.equal(smooth(0.5), 0.5)
})
