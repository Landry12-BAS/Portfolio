// Tests of the Privacy Filter (shared/labs/privacy.ts): the check digits it relies on, its score on the texts it was
// built on and on the ones held back, which must be the numbers the project's page states, and the way there and back
// again: nothing hidden is left in the text, and the answer comes back whole.
import { describe, expect, it } from 'vitest'

import { findSystemIn } from '#shared/data/datasheets'
import { findPersonalData, isBirthNumber, isCardNumber, isCompanyId, isIban, mask, plainTag, readMarked, restore, scoreOn } from '#shared/labs/privacy'
import { PRIVACY_CASES, PRIVACY_HELD_BACK } from '#shared/labs/privacy-cases'
import { PRIVACY_SAMPLE_KEYS, PRIVACY_SAMPLES } from '#shared/labs/privacy-samples'

describe('the check digits', () => {
  it.each([
    ['a card', isCardNumber, '4539 1488 0343 6467', '4539 1488 0343 6468'],
    ['a bank account', isIban, 'DE89 3704 0044 0532 0130 00', 'DE88 3704 0044 0532 0130 00'],
    ['a birth number', isBirthNumber, '855214/1004', '855214/1005'],
    ['a company number', isCompanyId, '27082440', '27082441'],
  ] as const)('accept %s that adds up and refuse one that does not', (_, check, right, wrong) => {
    expect(check(right)).toBe(true)
    expect(check(wrong)).toBe(false)
  })
})

describe('the score', () => {
  it('on the texts it was built on: one name missed in 41, nothing hidden by mistake', () => {
    expect(scoreOn(PRIVACY_CASES)).toMatchObject({ marked: 41, found: 40, mistaken: 0 })
  })

  it('on the texts held back is the one the project\'s page states', () => {
    const { marked, found, mistaken, missed } = scoreOn(PRIVACY_HELD_BACK)

    expect({ texts: PRIVACY_HELD_BACK.length, marked, found, mistaken }).toEqual({ texts: 26, marked: 22, found: 19, mistaken: 0 })
    expect(missed.every(find => find.kind === 'name')).toBe(true)
    for (const locale of ['en', 'cs'] as const) {
      expect(findSystemIn('lb-13', locale)!.highlights.some(line => ['26', '22', '19'].every(number => line.includes(number)))).toBe(true)
    }
  })
})

describe('hiding and restoring', () => {
  it('leaves nothing it found in the text, and puts all of it back', () => {
    for (const marked of [...PRIVACY_CASES, ...PRIVACY_HELD_BACK]) {
      const { text } = readMarked(marked)
      const finds = findPersonalData(text)
      const safe = mask(text, finds)

      for (const find of finds) expect(safe.text, text).not.toContain(find.value)
      expect(restore(safe.text, safe.key)).toBe(text)
    }
  })

  it('gives the same person the same label everywhere, and two people two', () => {
    const text = 'My name is Emma Clarke. Write to Mr Reed. Dear Mrs Clarke, my name is Emma Clarke.'
    const { text: safe } = mask(text, findPersonalData(text))

    expect(safe.match(/\[NAME_1\]/g)).toHaveLength(2)
    expect(safe).toContain('[NAME_2]')
  })

  it('leaves labels it did not give alone, and does not trip over ten of them', () => {
    const key = new Map([['[NAME_1]', 'Ann'], ['[NAME_10]', 'Ben']])

    expect(restore('[NAME_10] wrote to [NAME_1] and [NAME_7]', key)).toBe('Ben wrote to Ann and [NAME_7]')
  })

  it('reads a label out loud as words', () => {
    expect(plainTag('[IP_ADDRESS_2]')).toBe('ip address 2')
  })

  it('answers quickly on the longest text it takes, even one written to be slow', () => {
    for (const nasty of ['a'.repeat(20_000), 'A'.repeat(20_000), 'A.'.repeat(10_000), '1'.repeat(20_000), 'a1.'.repeat(6_600), 'A a '.repeat(5_000), '1 '.repeat(10_000), 'x@'.repeat(10_000), 'Dr. '.repeat(5_000)]) {
      const began = performance.now()
      findPersonalData(nasty)
      expect(performance.now() - began, nasty.slice(0, 6)).toBeLessThan(200)
    }
  })
})

describe('the samples', () => {
  it('each show something to hide, except the one that is there to show nothing', () => {
    for (const locale of ['en', 'cs'] as const) {
      for (const key of PRIVACY_SAMPLE_KEYS) {
        const finds = findPersonalData(PRIVACY_SAMPLES[locale][key])
        expect(finds.length > 0, `${locale} ${key}`).toBe(key !== 'clean')
      }
    }
  })
})
