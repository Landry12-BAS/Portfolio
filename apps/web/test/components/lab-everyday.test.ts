// Component tests of the three everyday demos that run in the browser, used the way a visitor uses them: the Route
// Planner (LB-11), the Demand Forecaster (LB-12) and the Privacy Filter (LB-13). Everything is real: the engines, the
// messages and the shared parts. There is no server to stand in for.
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import Lb11Board from '~/boards/lb-11/Lb11Board.vue'
import Lb12Board from '~/boards/lb-12/Lb12Board.vue'
import Lb13Board from '~/boards/lb-13/Lb13Board.vue'

import { mountWithSite } from '../support/mount'

/** Finds a button by what it says. */
function button(wrapper: VueWrapper, words: string) {
  const found = wrapper.findAll('button').find(item => item.text() === words)
  if (!found) throw new Error(`There is no button "${words}".`)
  return found
}

beforeEach(() => {
  // Somebody who asked for less motion gets every result at once, which is also what a test wants.
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('the Route Planner', () => {
  const km = (wrapper: VueWrapper) => wrapper.get('[data-testid="route-km"] strong').text()
  /** Waits for the search, which works in slices between frames, to hand over its plan. */
  const planned = (wrapper: VueWrapper) => vi.waitFor(() => button(wrapper, 'Plan again'), { timeout: 15_000, interval: 20 })

  it('opens on the list as written down, and plans it to well under half when asked', async () => {
    const wrapper = mountWithSite(Lb11Board)
    expect(km(wrapper)).toBe('496 km')
    expect(wrapper.text()).toContain('not planned yet')

    await button(wrapper, 'Plan the rounds').trigger('click')
    // Less motion: nothing half done is shown while it works.
    expect(km(wrapper)).toBe('496 km')
    await planned(wrapper)

    expect(km(wrapper)).toBe('198 km')
    expect(wrapper.text()).toMatch(/The plan is \d+\.\d km shorter than a driver who always goes to the nearest place\./)
    await button(wrapper, 'Back to the list').trigger('click')
    expect(km(wrapper)).toBe('496 km')
  })

  it('takes a delivery away and adds one, from the list and from the map, and plans again by itself', { timeout: 30_000 }, async () => {
    const wrapper = mountWithSite(Lb11Board)
    const rows = () => wrapper.findAll('tbody tr')
    expect(rows()).toHaveLength(18)
    const first = rows()[0]!.get('th').text()

    await button(wrapper, 'Plan the rounds').trigger('click')
    await wrapper.get(`button[aria-label="Remove ${first}"]`).trigger('click')
    await planned(wrapper)
    expect(rows()).toHaveLength(17)
    expect(km(wrapper)).not.toBe('496 km')
    // Every stop left is on somebody's round.
    expect(rows().every(row => /^[1-3]$/.test(row.findAll('td')[1]!.text()))).toBe(true)

    await button(wrapper, 'Add a delivery').trigger('click')
    await wrapper.get('svg.map').trigger('click', { clientX: 10, clientY: 10 })
    expect(rows()).toHaveLength(19)
    expect(new Set(rows().map(row => row.get('th').text())).size).toBe(19)
  })

  it('says when the vans cannot carry the day, and which van would be over', async () => {
    const wrapper = mountWithSite(Lb11Board)
    await wrapper.get('#lb11-vans').setValue('1')
    await wrapper.get('#lb11-capacity').setValue('10')

    expect(wrapper.get('.bench-note').text()).toMatch(/The day has \d+ crates and the vans carry 10\./)
    expect(wrapper.text()).toContain('Overloaded')
  })

  it('stops at thirty deliveries and survives a day with none', async () => {
    const wrapper = mountWithSite(Lb11Board)
    for (let more = 0; more < 14; more += 1) await button(wrapper, 'Add a delivery').trigger('click')
    expect(wrapper.findAll('tbody tr')).toHaveLength(30)
    expect(button(wrapper, 'Add a delivery').attributes('disabled')).toBeDefined()

    for (let left = 30; left > 0; left -= 1) await wrapper.get('.take').trigger('click')
    expect(wrapper.text()).toContain('No deliveries. Press the map to add one.')
    expect(km(wrapper)).toBe('0 km')
  })
})

describe('the Demand Forecaster', () => {
  const verdict = (wrapper: VueWrapper) => wrapper.get('[data-testid="forecast-verdict"]').text()

  it('trusts itself on the steady product and warns about the one that moved', async () => {
    const wrapper = mountWithSite(Lb12Board)
    expect(verdict(wrapper)).toBe('The forecast wins, so use it.')
    expect(wrapper.text()).toContain('off by 2.8 a day')

    await button(wrapper, 'Moved to a better shelf').trigger('click')
    expect(verdict(wrapper)).toContain('The simple rule wins.')
  })

  it('moves the order with the stock and the delivery time', async () => {
    const wrapper = mountWithSite(Lb12Board)
    const before = wrapper.get('.when').text()
    await wrapper.get('#lb12-stock').setValue('0')
    expect(wrapper.get('.when').text()).toBe('Order today')
    await wrapper.get('#lb12-stock').setValue(wrapper.get('#lb12-stock').attributes('max'))
    expect(wrapper.get('.when').text()).not.toBe(before)
  })

  it('reads a day out from the slider under the chart, before today and after', async () => {
    const wrapper = mountWithSite(Lb12Board)
    const slider = wrapper.get('.scrub')
    await slider.setValue('0')
    expect(slider.attributes('aria-valuetext')).toMatch(/^Day -84: \d+ sold$/)
    await slider.setValue('84')
    expect(wrapper.get('.reading').text()).toMatch(/^Day \+1: about \d+, likely \d+ to \d+$/)
  })

  it('forecasts the visitor\'s own numbers once there are enough of them', async () => {
    const wrapper = mountWithSite(Lb12Board)
    await button(wrapper, 'Your own numbers').trigger('click')
    expect(wrapper.text()).toContain('Days read: 0. A forecast needs at least 56.')
    expect(wrapper.find('svg.chart').exists()).toBe(false)

    await wrapper.get('#lb12-own').setValue(Array.from({ length: 70 }, (_, day) => `${day + 1}. 1. 2026;${10 + (day % 7)},5`).join('\n'))
    expect(wrapper.text()).toContain('Days read: 70.')
    expect(wrapper.find('svg.chart').exists()).toBe(true)
    await button(wrapper, 'Fill in an example').trigger('click')
    expect(wrapper.text()).toContain('Days read: 120.')
  })
})

describe('the Privacy Filter', () => {
  const safe = (wrapper: VueWrapper) => wrapper.get('[data-testid="safe-text"]').text()

  it('hides what it finds in the sample, and lets a value be seen and hidden again', async () => {
    const wrapper = mountWithSite(Lb13Board)
    expect(safe(wrapper)).toContain('name 1')
    expect(safe(wrapper)).not.toContain('Emma')

    await wrapper.get('[aria-label="name 1: hidden. Let the AI see it."]').trigger('click')
    expect(safe(wrapper)).toContain('Emma Clarke')
    await wrapper.get('[aria-label="Emma Clarke: visible to the AI. Hide it."]').trigger('click')
    expect(safe(wrapper)).not.toContain('Emma')
  })

  it('copies the safe text and never the real one, and says when the browser refuses', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('refused'))
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const wrapper = mountWithSite(Lb13Board)
    await button(wrapper, 'Copy the safe text').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalledOnce()
    expect(writeText.mock.calls[0]![0]).toContain('[NAME_1]')
    expect(writeText.mock.calls[0]![0]).not.toMatch(/Emma|DE89|@/)
    await button(wrapper, 'Copied').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('The browser refused to copy.')
  })

  it('puts the real values back into the AI\'s answer', async () => {
    const wrapper = mountWithSite(Lb13Board)
    await button(wrapper, 'Try an example answer').trigger('click')

    expect((wrapper.get('#lb13-answer').element as HTMLTextAreaElement).value).toContain('[NAME_1]')
    expect(wrapper.get('[data-testid="restored"]').text()).toContain('Emma Clarke')
  })

  it('shows what is typed as text, never as markup', async () => {
    const wrapper = mountWithSite(Lb13Board)
    await wrapper.get('#lb13-text').setValue('<img src=x onerror=alert(1)> from Mr Reed')

    expect(wrapper.find('[data-testid="safe-text"] img').exists()).toBe(false)
    expect(safe(wrapper)).toContain('<img src=x onerror=alert(1)>')
  })

  it('works out its own score in the browser, and speaks Czech', async () => {
    const wrapper = mountWithSite(Lb13Board, { locale: 'cs' })
    await flushPromises()

    expect(wrapper.get('[data-testid="privacy-score"]').text()).toContain('19 z')
    expect(wrapper.text()).toContain('Co smí vidět AI')
    expect(safe(wrapper)).not.toContain('Dvořák')
  })
})
