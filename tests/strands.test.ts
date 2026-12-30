import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GAP, TONES, curl, seeded } from '../film/strands.ts'

test('the bhujia is the same bhujia on every visit', () => {
  const one = seeded(1877)
  const other = seeded(1877)
  for (let i = 0; i < 500; i += 1) {
    const value = one()
    assert.equal(value, other())
    assert.ok(value >= 0 && value < 1, `out of range: ${value}`)
  }
  assert.notEqual(seeded(1)(), seeded(2)(), 'a different seed gives different bhujia')
})

test('a strand is thin and short: a few times to under twenty times as long as it is thick', () => {
  const rand = seeded(7)
  for (const thick of [2.2, 4, 5]) {
    for (let i = 0; i < 2000; i += 1) {
      const k = curl(rand, thick)
      assert.ok(k.len >= thick * 6.5 && k.len <= thick * 17.5, `length ${k.len} at thickness ${thick}`)
      assert.ok(Math.abs(k.bow) <= 0.31, 'a strand bows a little, it does not loop')
      assert.ok(Math.abs(k.snake) <= 0.25, 'a strand snakes a little at most')
      assert.ok(k.turn >= 0 && k.turn < Math.PI, 'strands lie every way')
    }
  }
})

test('strands get lighter towards the top of the heap, and the gap between them is darker than any', () => {
  const light = (hex: string) => {
    const n = parseInt(hex.slice(1), 16)
    return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)
  }
  for (let i = 1; i < TONES.length; i += 1) {
    assert.ok(light(TONES[i] ?? '') > light(TONES[i - 1] ?? ''), `tone ${i} is not lighter than the one below it`)
  }
  assert.ok(light(GAP) < light(TONES[0]), 'the gap is darker than the deepest strand')
})
