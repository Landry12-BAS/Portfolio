// End-to-end tests of the six demos that run in the browser (LB-11 to LB-16), against the production build, where the
// content security policy is the real one. The component tests cover what each demo does; these prove that it does it in
// a real browser, that nothing a visitor enters leaves the page, and that axe finds nothing in the states they reach.
import type { Page } from '@playwright/test'

import { expect, test } from './fixtures'
import { expectNoViolations } from './support/accessibility'

/** The six demos, their names, and what brings each to its most crowded state. */
const DEMOS: Record<string, { en: string, cs: string, use: (page: Page) => Promise<void> }> = {
  'lb-11': {
    en: 'Route Planner',
    cs: 'Plánovač tras',
    async use(page) {
      const km = page.getByTestId('route-km').locator('strong')
      await expect(km).toHaveText('496 km')
      await page.locator('.bench button.lb-button').first().click()
      await expect(km).toHaveText('198 km', { timeout: 15_000 })
    },
  },
  'lb-12': {
    en: 'Demand Forecaster',
    cs: 'Předpověď poptávky',
    async use(page) {
      await expect(page.getByTestId('forecast-verdict')).toBeVisible()
      await page.locator('.scrub').press('ArrowRight')
      await expect(page.locator('.reading')).toContainText(/\d/)
    },
  },
  'lb-13': {
    en: 'Privacy Filter',
    cs: 'Filtr soukromí',
    async use(page) {
      await expect(page.getByTestId('privacy-score')).toContainText('19')
      await page.locator('#lb13-text').fill('Call Mr Reed on +44 7700 900123 or write to reed@example.com')
      await expect(page.getByTestId('safe-text')).not.toContainText(/Reed|7700|example\.com/)
    },
  },
  'lb-14': {
    en: 'Text Trainer',
    cs: 'Trenér textu',
    async use(page) {
      await expect(page.getByTestId('test-score')).toContainText(/63\s\S+\s80/, { timeout: 15_000 })
      await page.locator('#lb14-sentence').fill('our van drives too far')
      await page.locator('.bench form button[type="submit"], .bench button.lb-button--plain').first().click()
    },
  },
  'lb-15': {
    en: 'Feedback Trainer',
    cs: 'Trenér zpětné vazby',
    async use(page) {
      for (let choice = 0; choice < 4; choice += 1) await page.locator('.answer').first().click()
      await expect(page.getByTestId('feedback-news')).not.toBeEmpty()
    },
  },
  'lb-16': {
    en: 'Sketch Trainer',
    cs: 'Trenér kresby',
    async use(page) {
      const said = page.getByTestId('sketch-said')
      await expect(said).toContainText(/triangle|trojúhelník/, { timeout: 15_000 })
      const pad = (await page.locator('svg.pad').boundingBox())!
      /** Drags the pointer from one point of the pad to another; both are parts of its width. */
      const line = async (from: [number, number], to: [number, number]) => {
        await page.mouse.move(pad.x + from[0] * pad.width, pad.y + from[1] * pad.height)
        await page.mouse.down()
        await page.mouse.move(pad.x + to[0] * pad.width, pad.y + to[1] * pad.height, { steps: 12 })
        await page.mouse.up()
      }
      await line([0.2, 0.2], [0.8, 0.8])
      await line([0.8, 0.2], [0.2, 0.8])
      await expect(said).toContainText(/cross|křížek/)
    },
  },
}

/** Opens a page and waits until its scripts have taken it over: a press before that has nothing to answer it. */
async function open(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await page.waitForFunction(() => {
    const root = document.querySelector<HTMLElement & { __vue_app__?: { $nuxt?: { isHydrating?: boolean } } }>('#__nuxt')
    return root?.__vue_app__?.$nuxt?.isHydrating === false
  })
}

for (const [slug, demo] of Object.entries(DEMOS)) {
  test(`${demo.en} works in the browser and sends nothing`, async ({ page }) => {
    await open(page, `/systems/${slug}/board`)
    await expect(page).toHaveTitle(`${demo.en}, demo · Tchiwa Kibolou Bodjona`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(demo.en)
    await page.waitForLoadState('networkidle')

    const sent: string[] = []
    page.on('request', (request) => {
      // Reading the site's own files is not sending: Nuxt looks now and then whether a newer build is out.
      const own = request.method() === 'GET' && new URL(request.url()).pathname.startsWith('/_nuxt/')
      if (!own) sent.push(`${request.method()} ${request.url()}`)
    })
    await demo.use(page)

    expect(sent).toEqual([])
    // The bench lies on the coloured head of the page, and nothing of it is hidden behind the head.
    const bench = page.locator('.bench')
    expect(await bench.evaluate((element) => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      const { left, top, width } = element.getBoundingClientRect()
      return element.contains(document.elementFromPoint(left + width / 2, top + 6))
    })).toBe(true)
    await expect(page.getByText('Everything on this page runs in your browser. Nothing you enter leaves it.')).toBeVisible()
  })

  for (const [prefix, colorScheme] of [['', 'light'], ['/cs', 'dark']] as const) {
    test(`${prefix}/systems/${slug}/board meets WCAG 2.2 AA in the ${colorScheme} theme, before and after it is used`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await open(page, `${prefix}/systems/${slug}/board`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(prefix ? demo.cs : demo.en)
      await expect(page.locator('html')).toContainClass(colorScheme)
      await demo.use(page)
      await expectNoViolations(page)
    })
  }

  test(`${demo.en} fits a phone, with nothing off to the side`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await open(page, `/cs/systems/${slug}/board`)
    await demo.use(page)

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  })
}

test('the Privacy Filter copies the safe text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, '/systems/lb-13/board')
  await page.getByRole('button', { name: 'Copy the safe text' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()

  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('[NAME_1]')
  expect(copied).not.toContain('Emma')
})
