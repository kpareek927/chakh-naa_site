import test from 'node:test'
import assert from 'node:assert/strict'
import { SCENES, STRIP_UNITS, clamp, sceneAt, sceneStart, travelLength } from '../painting/travel.ts'

test('the five scenes have the widths in the design system', () => {
  assert.deepEqual(SCENES.map((s) => [s.id, s.width]), [
    ['pour', 1600], ['bikaner', 2200], ['road', 2600], ['rain', 1700], ['table', 1800],
  ])
  assert.equal(STRIP_UNITS, 9900)
})

test('a scene starts where the ones before it end', () => {
  assert.equal(sceneStart('pour'), 0)
  assert.equal(sceneStart('bikaner'), 1600)
  assert.equal(sceneStart('road'), 3800)
  assert.equal(sceneStart('rain'), 6400)
  assert.equal(sceneStart('table'), 8100)
})

test('the travel is the strip less one window, and never negative', () => {
  // a 1440 by 900 laptop: stage 808 px, so one unit is 0.808 px
  assert.equal(Math.round(travelLength(0.808, 1440)), Math.round(9900 * 0.808 - 1440))
  assert.equal(travelLength(0.1, 5000), 0)
})

test('the scene you are at is the one under the middle of the window', () => {
  const u = 0.808, vw = 1440
  assert.equal(sceneAt(0, u, vw), 'pour')
  // the middle of the window crosses into Bikaner when x + 720 passes 1600 units
  assert.equal(sceneAt(1600 * u - 721, u, vw), 'pour')
  assert.equal(sceneAt(1600 * u - 719, u, vw), 'bikaner')
  assert.equal(sceneAt(travelLength(u, vw), u, vw), 'table')
  assert.equal(sceneAt(1e9, u, vw), 'table')
  assert.equal(sceneAt(-50, u, vw), 'pour')
})

test('clamp keeps a number between two others', () => {
  assert.equal(clamp(5, 0, 3), 3)
  assert.equal(clamp(-2, 0, 3), 0)
  assert.equal(clamp(2, 0, 3), 2)
})
