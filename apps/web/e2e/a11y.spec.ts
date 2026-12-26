// End-to-end accessibility checks: axe finds no WCAG 2.2 AA violation on the home page,
// a project page of each kind or the 404 page, in both languages and both themes.
import { expect, test } from './fixtures'
import { expectNoViolations } from './support/accessibility'

const pages = ['/', '/projects', '/systems/lb-01', '/systems/lb-99', '/cs', '/cs/projects', '/cs/systems/lb-05', '/cs/systems/lb-99', '/systems/lb-06', '/systems/lb-10', '/systems/lb-11', '/systems/lb-12', '/systems/lb-13', '/systems/lb-14', '/systems/lb-15', '/systems/lb-16']

// The class the theme script puts on <html>, matched as a whole word.
const themeClass = { light: /\blight\b/, dark: /\bdark\b/ } as const

for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of pages) {
    test(`${path} meets WCAG 2.2 AA in the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(path)
      await expect(page.locator('html')).toHaveClass(themeClass[colorScheme])
      await expectNoViolations(page)
    })
  }
}
