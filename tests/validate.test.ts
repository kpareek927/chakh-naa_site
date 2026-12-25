import test from 'node:test'
import assert from 'node:assert/strict'
import { checkMobile, checkName, checkPin, checkSignup, normaliseMobile } from '../forms/validate.ts'

test('a mobile number is ten digits starting with 6, 7, 8 or 9', () => {
  assert.equal(normaliseMobile('9876543210'), '9876543210')
  assert.equal(normaliseMobile('5876543210'), null)
  assert.equal(normaliseMobile('987654321'), null)
  assert.equal(normaliseMobile('98765432101'), null)
})

test('spaces, dashes, +91 and a leading zero are how people write numbers, not mistakes', () => {
  assert.equal(normaliseMobile('98765 43210'), '9876543210')
  assert.equal(normaliseMobile('+91 98765-43210'), '9876543210')
  assert.equal(normaliseMobile('919876543210'), '9876543210')
  assert.equal(normaliseMobile('09876543210'), '9876543210')
  assert.equal(normaliseMobile(' (+91) 98765 43210 '), '9876543210')
})

test('a mobile number that is all letters, empty or too long is refused', () => {
  assert.equal(checkMobile(''), 'mobile-missing')
  assert.equal(checkMobile('abcdefghij'), 'mobile-wrong')
  assert.equal(checkMobile('98765'), 'mobile-wrong')
  assert.equal(checkMobile('98765 43210'), null)
})

test('a PIN code is six digits and does not start with zero', () => {
  assert.equal(checkPin('110001'), null)
  assert.equal(checkPin('1100'), 'pin-wrong')
  assert.equal(checkPin('010001'), 'pin-wrong')
  assert.equal(checkPin('11 00 01'), null)
  assert.equal(checkPin(''), 'pin-missing')
})

test('a name is anything but nothing', () => {
  assert.equal(checkName('Meera'), null)
  assert.equal(checkName('   '), 'name-missing')
  assert.equal(checkName('म'), null)
})

test('checking a whole slip returns clean values or the errors by field', () => {
  assert.deepEqual(checkSignup({ name: ' Meera ', mobile: '+91 98765 43210', pin: '110 001' }), {
    ok: true, values: { name: 'Meera', mobile: '9876543210', pin: '110001' },
  })
  assert.deepEqual(checkSignup({ name: '', mobile: '12', pin: '110001' }), {
    ok: false, errors: { name: 'name-missing', mobile: 'mobile-wrong' },
  })
})
