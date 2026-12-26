// End-to-end tests for the home page: the ten projects in order, the field that finds one, and the live scenes a
// visitor can touch before opening anything.
import { expect, test } from './fixtures'

const NAMES = [
  'Support Desk Agent', 'Data Analyst', 'Incident Commander', 'Eval Lab',
  'Route Planner', 'Demand Forecaster', 'Privacy Filter',
  'Text Trainer', 'Feedback Trainer', 'Sketch Trainer',
]

test.describe('home page', () => {
  test('shows the ten projects, first to last, on the shelf and as bands', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Full-stack and AI engineer · Tchiwa Kibolou Bodjona')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('I’m Tchiwa Kibolou Bodjona, a full-stack and AI engineer. I built these ten projects, and you can use all of them here.')

    const shelf = page.getByRole('navigation', { name: 'The ten projects' })
    await expect(shelf.getByRole('link')).toHaveCount(10)
    await expect(shelf.locator('.name')).toHaveText(NAMES)
    await expect(page.getByRole('main').getByRole('heading', { level: 3 }).filter({ hasNot: page.locator('dl') })).toContainText(NAMES)
    // The six that left are nowhere on the page.
    await expect(page.getByRole('main')).not.toContainText(/Booking Concierge|Invoice Reader|Contract Radar|QA Engineer|Automation Studio|Meeting Recorder/)
  })

  test('opens a project from the shelf, and its demo from its band', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'The ten projects' }).getByRole('link', { name: /Data Analyst/ }).click()
    await expect(page).toHaveURL(/\/systems\/lb-05$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data Analyst')

    await page.goto('/')
    await page.getByRole('link', { name: 'Open the demo of Route Planner' }).click()
    await expect(page).toHaveURL(/\/systems\/lb-11\/board$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Route Planner')
  })

  test('trains its small model in the browser, then finds the project a visitor describes', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.trained')).toContainText(/trained in your browser just now: \d+ sentences, [\d.]+ s, 63 of 80 unseen ones right/)

    const field = page.getByRole('textbox', { name: 'What do you need done?' })
    await field.fill('our van drives too far')
    await expect(page.locator('#finder-status')).toContainText(/^Best match: Route Planner, \d+ %\.$/)
    await expect(page.locator('.spine.open')).toHaveAttribute('data-project', 'lb-11')
    await field.press('Enter')
    await expect(page).toHaveURL(/\/systems\/lb-11$/)
  })

  test('says so when a sentence fits nothing, and takes a hint from the examples', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.trained')).toContainText('trained in your browser')
    await page.getByRole('textbox', { name: 'What do you need done?' }).fill('qqq zzz')
    await expect(page.locator('#finder-status')).toContainText('Nothing stands out for that.')
    await expect(page.getByRole('button', { name: /^Open / })).toHaveCount(0)

    const example = page.getByRole('button', { name: 'a customer wants a refund' })
    await example.click()
    await expect(example).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Open Support Desk Agent' })).toBeVisible()
  })

  test('has scenes that work where they stand: the plan runs again, the personal data shows and hides', async ({ page }) => {
    await page.goto('/')
    const route = page.locator('.band[data-project="lb-11"]')
    await route.scrollIntoViewIfNeeded()
    await expect(route).toContainText('298 km shorter, for the same 18 deliveries', { timeout: 15_000 })
    await route.getByRole('button', { name: 'Plan it again' }).click()
    await expect(route).toContainText('298 km shorter, for the same 18 deliveries', { timeout: 15_000 })

    const privacy = page.locator('.band[data-project="lb-13"]')
    const show = privacy.getByRole('button', { name: 'Show the original' })
    await show.click()
    await privacy.getByRole('button', { name: 'Hide it again' }).click()
    await expect(show).toBeVisible()
  })

  test('is complete before its scripts run: every project and its link is in the page the server sent', async ({ request }) => {
    const html = await (await request.get('/')).text()
    for (const name of NAMES) expect(html).toContain(name)
    for (const slug of ['lb-01', 'lb-05', 'lb-06', 'lb-10', 'lb-11', 'lb-12', 'lb-13', 'lb-14', 'lb-15', 'lb-16']) {
      expect(html).toContain(`href="/systems/${slug}"`)
    }
  })

  test('answers one press once, on a scene that was on the screen from the start', async ({ page }) => {
    await page.goto('/systems/lb-13')
    const scene = page.locator('.privacy')
    await expect(async () => {
      await scene.getByRole('button', { name: 'Show the original' }).click({ timeout: 1_000 })
      await expect(scene.getByRole('button', { name: 'Hide it again' })).toBeVisible({ timeout: 1_000 })
    }).toPass()
    await scene.getByRole('button', { name: 'Hide it again' }).click()
    await expect(scene.getByRole('button', { name: 'Show the original' })).toBeVisible()
  })

  test('grows the next page from the sheet that was pressed, and only from that one', async ({ page }) => {
    await page.goto('/systems/lb-11')
    const link = page.getByRole('navigation', { name: 'Next project' }).getByRole('link', { name: 'Demand Forecaster' })
    await link.scrollIntoViewIfNeeded()
    // Stops at the link, after the site has named the sheets and before the page changes.
    const names = link.evaluate(element => new Promise<string[]>((resolve) => {
      element.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopImmediatePropagation()
        resolve([...document.querySelectorAll('[data-sheet]')].map(sheet => getComputedStyle(sheet).viewTransitionName))
      }, { capture: true, once: true })
    }))
    await link.click()

    expect(await names).toEqual(['none', 'sheet'])
  })
})
