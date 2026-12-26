// Component tests of the three training demos, used the way a visitor uses them: the Text Trainer (LB-14), the Feedback
// Trainer (LB-15) and the Sketch Trainer (LB-16). The models are really trained, in the test as in the browser.
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import Lb14Board from '~/boards/lb-14/Lb14Board.vue'
import Lb15Board from '~/boards/lb-15/Lb15Board.vue'
import Lb16Board from '~/boards/lb-16/Lb16Board.vue'
import { squaresPath } from '~/boards/lb-16/squares'

import { mountWithSite } from '../support/mount'

/** Finds a button by what it says. */
function button(wrapper: VueWrapper, words: string) {
  const found = wrapper.findAll('button').find(item => item.text() === words)
  if (!found) throw new Error(`There is no button "${words}".`)
  return found
}

/** Waits until something is true, or gives up. */
async function until(check: () => boolean, what: string) {
  for (let turn = 0; turn < 400; turn += 1) {
    if (check()) return
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  throw new Error(`Waited too long for ${what}.`)
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  // A frame comes at once: the training waits for one after every pass.
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => setTimeout(() => run(performance.now()), 0))
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('the Text Trainer', () => {
  /** Opens the demo and waits for the training it opens on. */
  async function open(locale: 'en' | 'cs' = 'en') {
    const wrapper = mountWithSite(Lb14Board, { locale })
    await until(() => /Trained in|Natrénováno/.test(wrapper.text()), 'the first training')
    return wrapper
  }

  it('trains on arrival, sits the test and lists every mistake', async () => {
    const wrapper = await open()

    expect(wrapper.get('[data-testid="test-score"]').text()).toBe('63 of 80 right')
    expect(wrapper.findAll('.hits .hit')).toHaveLength(63)
    expect(wrapper.findAll('.mistakes li')).toHaveLength(17)
  })

  it('answers a sentence, marks the words that tipped it, and admits when nothing stands out', async () => {
    const wrapper = await open()
    expect(wrapper.get('.said').text()).toBe('This sounds like the Route Planner.')
    expect(wrapper.findAll('.pushed').map(word => word.text())).toContain('van')

    await wrapper.get('#lb14-sentence').setValue('zzz')
    expect(wrapper.get('.said').text()).toContain('No project stands out.')
    await wrapper.get('#lb14-sentence').setValue('  ')
    expect(wrapper.get('.said').text()).toBe('Type a few words.')
    expect(button(wrapper, 'Add as a lesson').attributes('disabled')).toBeDefined()
  })

  it('learns a lesson: a sentence it had wrong, and one like it', async () => {
    const wrapper = await open()
    await wrapper.get('#lb14-sentence').setValue('the sourdough starter died on Sunday')
    expect(wrapper.get('.said').text()).not.toContain('Demand Forecaster.')
    await wrapper.get('#lb14-belongs').setValue('5')
    await button(wrapper, 'Add as a lesson').trigger('click')
    expect(wrapper.get('.lessons').text()).toContain('Demand Forecaster')

    await button(wrapper, 'Train again with your lessons').trigger('click')
    await until(() => wrapper.text().includes('Trained in'), 'the second training')
    await wrapper.get('#lb14-sentence').setValue('my sourdough starter is dead')

    expect(wrapper.get('.said').text()).toBe('This sounds like the Demand Forecaster.')
    await wrapper.get('.lessons button').trigger('click')
    expect(wrapper.text()).toContain('No lessons yet.')
  })
})

describe('the Feedback Trainer', () => {
  it('learns from fourteen choices, guesses from the fourth on, and keeps the score of its guesses', async () => {
    const wrapper = mountWithSite(Lb15Board)
    expect(wrapper.text()).toContain('Nothing yet: every answer is worth the same.')
    expect(wrapper.text()).not.toContain('It would say this')

    for (let choice = 0; choice < 14; choice += 1) {
      expect(wrapper.text()).toContain(`Choice ${choice + 1} of 14`)
      await wrapper.get('.answer').trigger('click')
    }

    expect(wrapper.text()).toContain('That was the last pair. Your model is trained.')
    expect(wrapper.text()).toMatch(/Guessed right: \d+ of 11/)
    expect(wrapper.text()).toContain('It would say this')
    expect(wrapper.findAll('.answer')).toHaveLength(0)
  })

  it('takes a choice back, and starts again', async () => {
    const wrapper = mountWithSite(Lb15Board)
    await wrapper.get('.answer').trigger('click')
    await wrapper.get('.answer').trigger('click')
    await button(wrapper, 'Take back the last choice').trigger('click')
    expect(wrapper.text()).toContain('Choice 2 of 14')
    await button(wrapper, 'Start again').trigger('click')
    expect(wrapper.text()).toContain('Choice 1 of 14')
    expect(button(wrapper, 'Start again').attributes('disabled')).toBeDefined()
  })

  it('shows how the training goes wrong when somebody in a hurry does the choosing', async () => {
    const wrapper = mountWithSite(Lb15Board)
    const first = () => wrapper.findAll('[data-testid="feedback-order"] li')[0]!.text()
    await button(wrapper, 'Somebody careful').trigger('click')
    expect(first()).toContain('Page 12 of most manuals')
    expect(wrapper.find('.bench-note').exists()).toBe(false)

    await button(wrapper, 'Somebody in a hurry').trigger('click')
    expect(first()).toContain('The motor has burnt out.')
    expect(wrapper.get('.bench-note').text()).toContain('would make things up')
    expect(button(wrapper, 'Somebody in a hurry').attributes('aria-pressed')).toBe('true')
  })

  it('speaks Czech, the pairs included', () => {
    const wrapper = mountWithSite(Lb15Board, { locale: 'cs' })

    expect(wrapper.text()).toContain('Která odpověď je lepší?')
    expect(wrapper.text()).toContain('Přestal mi fungovat mlýnek na kávu. Co teď?')
  })
})

describe('the Sketch Trainer', () => {
  /** Opens the demo and waits until the network is trained and the hand has drawn its triangle. */
  async function open() {
    const wrapper = mountWithSite(Lb16Board)
    await until(() => wrapper.get('[data-testid="sketch-said"]').text().startsWith('It says'), 'the first training')
    return wrapper
  }

  /** Draws one line across the pad, from corner to corner. */
  async function draw(wrapper: VueWrapper) {
    const pad = wrapper.get('svg.pad')
    pad.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
    ;(pad.element as unknown as { setPointerCapture: () => void }).setPointerCapture = () => undefined
    await pad.trigger('pointerdown', { button: 0, pointerId: 1, clientX: 10, clientY: 10 })
    for (let step = 2; step < 10; step += 1) await pad.trigger('pointermove', { pointerId: 1, clientX: step * 10, clientY: step * 10 })
    await pad.trigger('pointerup', { pointerId: 1 })
  }

  it('trains on arrival, draws a triangle for itself and knows it', async () => {
    const wrapper = await open()

    expect(wrapper.get('[data-testid="sketch-said"]').text()).toBe('It says triangle.')
    expect(wrapper.text()).toContain('Trained on 120 drawings')
    expect(wrapper.findAll('.units svg')).toHaveLength(24)
  })

  it('starts a clean sheet when the visitor draws over the example, and joins their own lines', async () => {
    const wrapper = await open()
    await draw(wrapper)
    expect(wrapper.findAll('svg.pad .stroke')).toHaveLength(1)
    await draw(wrapper)
    expect(wrapper.findAll('svg.pad .stroke')).toHaveLength(2)
    await button(wrapper, 'Clear').trigger('click')
    expect(wrapper.findAll('svg.pad .stroke')).toHaveLength(0)
  })

  it('learns a symbol the visitor invents, from the drawings they name', async () => {
    const wrapper = await open()
    await wrapper.get('#lb16-name').setValue('Circle')
    expect(wrapper.text()).toContain('It already knows one with that name.')
    await wrapper.get('#lb16-name').setValue('slash')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('It has not been trained on “slash” yet.')

    for (let time = 0; time < 3; time += 1) {
      await draw(wrapper)
      await button(wrapper, 'slash').trigger('click')
    }
    expect(wrapper.findAll('.lessons li')).toHaveLength(3)
    await button(wrapper, 'Train again with your lessons').trigger('click')
    await until(() => /Trained on 144 drawings/.test(wrapper.text()), 'the second training')
    await draw(wrapper)
    await flushPromises()

    expect(wrapper.get('[data-testid="sketch-said"]').text()).toBe('It says slash.')
  })
})

describe('squaresPath', () => {
  it('draws a square whose area is the number\'s share, and nothing for what is too small to see or below zero', () => {
    expect(squaresPath([1, 0.25, 0, -1], 2, 1)).toBe('M0.00 0.00h1.00v1.00h-1.00zM1.25 0.25h0.50v0.50h-0.50z')
  })
})
