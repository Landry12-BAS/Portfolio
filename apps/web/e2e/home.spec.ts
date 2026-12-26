// End-to-end tests for the home page: the opening, the featured project with its recorded run, the Engineering Lab with
// its three ways into a demo and the field that finds a project, and the bar's links to each part.
import { expect, test } from './fixtures'

test.describe('home page', () => {
  test('says what its owner does, and leads to the lab', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Full-stack & AI engineer · Tchiwa Kibolou Bodjona')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build the whole product.')
    await expect(page.getByRole('main')).toContainText('From the interface and API to the AI features and deployment.')

    await page.getByRole('link', { name: 'Explore the lab' }).click()
    await expect(page).toHaveURL(/\/#lab$/)
    await expect(page.getByRole('heading', { name: 'Engineering Lab' })).toBeInViewport()
  })

  test('opens with Incident Commander: into its demo, or to how it works', async ({ page }) => {
    await page.goto('/')
    const featured = page.getByRole('article', { name: 'Incident Commander' })
    await expect(featured).toContainText('AI agents diagnose a simulated outage and propose a fix for human approval.')
    await featured.getByRole('link', { name: 'How it works' }).click()
    await expect(page).toHaveURL(/\/systems\/lb-06$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Incident Commander')

    await page.goto('/')
    await featured.getByRole('link', { name: 'Run the demo' }).click()
    await expect(page).toHaveURL(/\/systems\/lb-06\/board$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Incident Commander')
  })

  test('tells the recorded run as an ordered list a screen reader can follow', async ({ page }) => {
    await page.goto('/')
    const run = page.getByRole('region', { name: 'Simulation' })
    await expect(run).toContainText('Recorded October 7, 2026')
    await expect(run.getByRole('listitem')).toHaveText([
      /min 30\s*The payment provider slows down/,
      /min 32\s*An alert fires\s*6\.6 % of requests fail/,
      /min 34\s*The agents name the likely cause\s*85 % sure/,
      /min 60\s*A person approves the fix/,
      /min 66\s*Back to normal\s*0\.\d % of requests fail/,
    ])
  })

  test('leads from the lab straight into three demos, and to all ten projects', async ({ page }) => {
    await page.goto('/')
    const lab = page.getByRole('region', { name: 'Engineering Lab' })
    for (const [name, slug] of [['Support Desk Agent', 'lb-01'], ['Data Analyst', 'lb-05'], ['Eval Lab', 'lb-10']] as const) {
      await expect(lab.getByRole('link', { name, exact: true })).toHaveAttribute('href', `/systems/${slug}/board`)
    }
    await lab.getByRole('link', { name: 'Data Analyst' }).click()
    await expect(page).toHaveURL(/\/systems\/lb-05\/board$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data Analyst')

    await page.goto('/')
    await lab.getByRole('link', { name: 'See all ten projects' }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All ten projects')
  })

  test('finds a project from the lab once the visitor turns to the field', async ({ page }) => {
    await page.goto('/')
    const field = page.getByRole('textbox', { name: 'What do you need done?' })
    await field.fill('our van drives too far')
    await expect(page.locator('#finder-status')).toContainText(/^Best match: Route Planner, \d+ %\.$/)
    await field.press('Enter')
    await expect(page).toHaveURL(/\/systems\/lb-11$/)
  })

  test('keeps its pictures out of the way: decoration for a screen reader, and room kept for each', async ({ page }) => {
    await page.goto('/')
    const pictures = page.getByRole('main').locator('img')
    await expect(pictures).toHaveCount(4)
    for (const picture of await pictures.all()) {
      await expect(picture).toHaveAttribute('alt', '')
      await expect(picture).toHaveAttribute('width', /^\d+$/)
      await expect(picture).toHaveAttribute('height', /^\d+$/)
      await picture.scrollIntoViewIfNeeded()
      await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
    }
  })

  test('puts the name and the way into the demo above the run on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const top = (name: 'name' | 'demo' | 'run') => ({
      name: page.getByRole('heading', { name: 'Incident Commander' }),
      demo: page.getByRole('link', { name: 'Run the demo' }),
      run: page.getByRole('region', { name: 'Simulation' }),
    })[name].evaluate(element => element.getBoundingClientRect().top)
    const [name, demo, run] = [await top('name'), await top('demo'), await top('run')]
    expect(name).toBeLessThan(demo)
    expect(demo).toBeLessThan(run)
  })

  test('works from the keyboard: the bar, the featured project and the lab in reading order, each with a visible focus', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible()
    const reached: string[] = []
    for (let press = 0; press < 40 && !reached.includes('See all ten projects'); press += 1) {
      await page.keyboard.press('Tab')
      const focused = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement
        const drawn = [getComputedStyle(element), getComputedStyle(element, '::after'), getComputedStyle(element.closest('.field') ?? element)]
        return { name: (element.getAttribute('aria-label') ?? element.textContent ?? '').trim(), seen: drawn.some(style => style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 2) }
      })
      expect(focused.seen, `the focus on "${focused.name}"`).toBe(true)
      reached.push(focused.name)
    }
    const order = ['Skip to content', 'Landry Bodjona', 'Work', 'Lab', 'About', 'Contact', 'Explore the lab', 'Run the demo', 'How it works', 'Support Desk Agent', 'Data Analyst', 'Eval Lab', 'See all ten projects']
    expect(reached.filter(name => order.includes(name))).toEqual(order)
  })

  test('is complete before its scripts run: every project has its link in the page the server sent', async ({ request }) => {
    const html = await (await request.get('/')).text()
    for (const slug of ['lb-01', 'lb-05', 'lb-06', 'lb-10', 'lb-11', 'lb-12', 'lb-13', 'lb-14', 'lb-15', 'lb-16']) {
      expect(html).toContain(`href="/systems/${slug}"`)
    }
    expect(html).not.toMatch(/Booking Concierge|Invoice Reader|Contract Radar|QA Engineer|Automation Studio|Meeting Recorder/)
  })
})
