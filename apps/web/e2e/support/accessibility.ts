// The accessibility scan every journey shares: axe against WCAG 2.2 AA, on the page as it stands.
import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

// How many frames the page must stay at the top before it counts as being there.
const STILL_FRAMES = 6

/**
 * Sends the page to the top and waits until it stays there. A demo glides down to its result when a run starts, and
 * the last frame of that glide can land after the page was sent up, which leaves it a little way down.
 */
async function settleAtTop(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(async (frames) => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    for (let frame = 0; frame < frames; frame += 1) await new Promise(requestAnimationFrame)
    return window.scrollY
  }, STILL_FRAMES), { message: 'the page stays at the top' }).toBe(0)
}

/**
 * Checks the page with axe against WCAG 2.2 AA and names each violation by rule and element. It scans from the top of
 * the page: anywhere else the sticky toolbar lies across whatever stopped under it, and axe reports the part of a
 * button that still shows as a button too small to press.
 */
export async function expectNoViolations(page: Page): Promise<void> {
  await settleAtTop(page)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([])
}
