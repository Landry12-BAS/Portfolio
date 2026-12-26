// Tests that the colour the browser draws its own bar in (app/layouts/default.vue) is the ground of the page in each
// theme (packages/ui, tokens.css): the one place outside the stylesheets that has to repeat a design token.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Reads a file of the repository, given from this folder. */
const read = (path: string) => readFileSync(join(import.meta.dirname, path), 'utf8')

describe('the browser\'s own bar', () => {
  it('has the ground of the page, in both themes', () => {
    const [light, dark] = [...read('../../../../packages/ui/app/assets/css/tokens.css').matchAll(/--lb-desk: (#[0-9a-f]{6});/g)].map(match => match[1])
    expect(read('../../app/layouts/default.vue')).toContain(`const DESK = { light: '${light}', dark: '${dark}' } as const`)
  })
})
