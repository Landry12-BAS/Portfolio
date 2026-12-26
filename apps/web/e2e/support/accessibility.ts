// The accessibility scan every journey shares: axe against WCAG 2.2 AA, on the page as it stands.
import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

/**
 * Checks the page with axe against WCAG 2.2 AA and names each violation by rule and element. It scans from the top of
 * the page: anywhere else the sticky toolbar lies across whatever stopped under it, and axe reports the part of a
 * button that still shows as a button too small to press.
 */
export async function expectNoViolations(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([])
}
