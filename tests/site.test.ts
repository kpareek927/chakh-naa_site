import assert from 'node:assert/strict'
import { test } from 'node:test'
import { menu, pages, site } from '../content/site.ts'

test('every row of the menu leads to a page of its own', () => {
  const addresses = menu.map((row) => pages[row.page])
  assert.equal(new Set(addresses).size, menu.length)
  for (const address of addresses) assert.notEqual(address, pages.home)
  assert.deepEqual(menu.map((row) => row.en), ['The cans', 'On everything', 'Bikaner', 'Founders', 'For shops'])
})

test('the real site keeps each page in a folder of its own, from the root of its address', () => {
  assert.equal(pages.home, '/')
  for (const row of menu) assert.match(pages[row.page], /^\/[a-z-]+\/$/)
})

test('the address of the site is empty, or whole and without a slash at the end', () => {
  assert.match(site.url, /^(https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+)?$/)
})
