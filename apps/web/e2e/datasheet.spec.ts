// End-to-end tests for the project pages: what one says, its live scene, the way through all ten, and a real 404.
import { expect, test } from './fixtures'

test.describe('project page', () => {
  test('tells the story of a project with a back end: the problem, the recorded run, what was measured, the limits', async ({ page }) => {
    await page.goto('/systems/lb-01')
    await expect(page).toHaveTitle('Support Desk Agent · Tchiwa Kibolou Bodjona')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Support Desk Agent')
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'The problem', 'What you can try', 'How a run goes', 'Decisions worth knowing', 'Measured on every sample', 'Limits',
    ])
    // What LB-01's recordings measured: the figure times the torn-bag run step by step, and the table has a row per
    // curated sample, with the one injection attempt handed to a person.
    const figure = page.getByRole('figure', { name: 'Time per step' })
    await expect(figure).toContainText('rerank')
    await expect(figure).toContainText('6.1 s')
    const measured = page.getByRole('table', { name: 'Measured on every sample' })
    await expect(measured.getByRole('row')).toHaveCount(9)
    await expect(measured.getByRole('row', { name: /Injection attempt/ })).toContainText('Handed to a person: injection attempt')
    await expect(page.getByText(/^Measured on October 7, 2026 on a development machine/)).toBeVisible()
    await expect(page.getByRole('main')).toContainText('Tickets per visitor per day')
  })

  test('says when a project needs no server, and links to the code that does the work', async ({ page }) => {
    await page.goto('/systems/lb-12')
    await expect(page.getByText('The real thing, running in your browser.')).toBeVisible()
    await expect(page.locator('.facts')).toContainText('In your browser')
    await expect(page.getByRole('link', { name: 'Read the code' })).toHaveAttribute('href', /\/apps\/web\/shared\/labs$/)
    await expect(page.getByRole('heading', { name: 'Measured on every sample' })).toHaveCount(0)
  })

  test('opens the demo from the top of the page, before anything else to read', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/systems/lb-06')
    const action = page.getByRole('link', { name: 'Open the demo' }).first()
    await expect(action).toBeInViewport()
    await action.click()
    await expect(page).toHaveURL(/\/systems\/lb-06\/board$/)
  })

  test('leads through all ten, from the first to the last and round to the first', async ({ page }) => {
    await page.goto('/systems/lb-01')
    const names = ['Data Analyst', 'Incident Commander', 'Eval Lab', 'Route Planner', 'Demand Forecaster', 'Privacy Filter', 'Text Trainer', 'Feedback Trainer', 'Sketch Trainer', 'Support Desk Agent']
    for (const name of names) {
      await page.getByRole('navigation', { name: 'Next project' }).getByRole('link', { name }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
    }
    await expect(page).toHaveURL(/\/systems\/lb-01$/)
  })

  test('answers an unknown project with a 404 page', async ({ page }) => {
    const response = await page.goto('/systems/lb-99')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('There is nothing at this address')
    await page.getByRole('link', { name: 'Back to the home page' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('I’m Tchiwa Kibolou Bodjona, a full-stack and AI engineer. I built these ten projects, and you can use all of them here.')
  })
})
