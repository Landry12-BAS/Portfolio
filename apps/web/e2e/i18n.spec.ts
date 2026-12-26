// End-to-end tests for the two languages: Czech pages at /cs, the page language and
// hreflang links, the language switch, and links that stay in the visitor's language.
import { expect, test } from './fixtures'

test.describe('languages', () => {
  test('keeps mobile navigation and settings inside the viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const trigger = page.getByRole('button', { name: 'Menu' })
    await expect(trigger).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Language' })).toBeHidden()
    await expect(page.getByRole('group', { name: 'Theme' })).toBeHidden()

    await trigger.click()
    const menu = page.locator('#mobile-navigation-panel')
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('navigation', { name: 'Language' })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible()
    await expect(menu.getByRole('link', { name: 'EN English' })).toBeVisible()
    await expect(menu.getByRole('link', { name: 'CZ Čeština' })).toBeVisible()
    const theme = menu.getByRole('group', { name: 'Theme' })
    await expect(theme.getByRole('button', { name: 'Light theme' })).toBeVisible()
    await expect(theme.getByRole('button', { name: 'Dark theme' })).toBeVisible()
    await expect(theme.getByRole('button', { name: 'Auto' })).toBeVisible()

    const rect = await menu.boundingBox()
    expect(rect).not.toBeNull()
    expect(rect!.x).toBeGreaterThanOrEqual(0)
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(391)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })

  test('closes the mobile drawer on page scroll but keeps settings interactive', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const menu = page.locator('#mobile-navigation-panel')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(menu).toBeVisible()

    const theme = menu.getByRole('group', { name: 'Theme' })
    await theme.getByRole('button', { name: 'Light theme' }).click()
    await expect(theme.getByRole('button', { name: 'Light theme' })).toHaveAttribute('aria-pressed', 'true')
    await expect(menu).toBeVisible()

    await page.evaluate(() => window.scrollBy(0, 120))
    await expect(menu).toBeHidden()
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  test('serves Czech at /cs, marked as Czech for browsers and search engines', async ({ page }) => {
    await page.goto('/cs')
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
    await expect(page).toHaveTitle('Full-stack a AI vývojář · Tchiwa Kibolou Bodjona')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jsem Tchiwa Kibolou Bodjona, full-stack a AI vývojář. Postavil jsem těchto deset projektů a všechny si tu můžete vyzkoušet.')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Tchiwa Kibolou Bodjona/)

    // Each page links to its twin in the other language, and to a default for everyone else.
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/?$/)
    await expect(page.locator('link[rel="alternate"][hreflang="cs"]')).toHaveAttribute('href', /\/cs$/)
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1)
  })

  test('keeps English as the default at /', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    const languages = page.getByRole('navigation', { name: 'Language' })
    await expect(languages.getByRole('link', { name: 'EN English' })).toHaveAttribute('aria-current', 'true')
  })

  test('switches a project page to Czech and back, staying on the same project', async ({ page }) => {
    await page.goto('/systems/lb-01')
    await page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: 'CZ Čeština' }).click()
    await expect(page).toHaveURL(/\/cs\/systems\/lb-01$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agent zákaznické podpory')
    await expect(page.getByRole('heading', { name: 'Jak probíhá jeden běh' })).toBeVisible()
    await expect(page.getByRole('main')).toContainText('Požadavků na návštěvníka za den')

    await page.getByRole('navigation', { name: 'Jazyk' }).getByRole('link', { name: 'EN English' }).click()
    await expect(page).toHaveURL(/\/systems\/lb-01$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Support Desk Agent')
  })

  test('finds a project from a Czech sentence and keeps its links in Czech', async ({ page }) => {
    await page.goto('/cs')
    await expect(page.locator('.trained')).toContainText('natrénoval ve vašem prohlížeči')
    await page.getByRole('textbox', { name: 'Co potřebujete vyřešit?' }).fill('zákazník chce vrátit peníze')
    await page.getByRole('button', { name: 'Otevřít: Agent zákaznické podpory' }).click()

    await expect(page).toHaveURL(/\/cs\/systems\/lb-01$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agent zákaznické podpory')
  })

  test('keeps single-letter Czech words off the end of a line', async ({ page }) => {
    await page.goto('/cs/systems/lb-06')
    // Playwright's text matching treats a non-breaking space as a space, so read the raw text.
    const text = await page.locator('main').evaluate(element => element.textContent ?? '')
    expect(text).toContain('návrat k\u00A0předchozí verzi')
    expect(text).not.toContain('návrat k předchozí')
  })

  test('answers an unknown project in Czech with a 404, and goes back to the Czech home page', async ({ page }) => {
    const response = await page.goto('/cs/systems/lb-99')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Na této adrese nic není')
    await page.getByRole('link', { name: 'Zpět na úvodní stránku' }).click()
    await expect(page).toHaveURL(/\/cs$/)
  })

  test('names the theme switch in Czech', async ({ page }) => {
    await page.goto('/cs')
    const theme = page.getByRole('group', { name: 'Motiv' })
    await theme.getByRole('button', { name: 'Tmavý motiv' }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  })
})
