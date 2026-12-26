// Tests that the project colours can be read, in both themes: the contrast of every pair of colours that text or a bar
// is drawn with, computed as WCAG defines it from the values in projects.css and tokens.css.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Reads one of the layer's stylesheets. */
const read = (name: string) => readFileSync(join(import.meta.dirname, '../app/assets/css', name), 'utf8')
const css = read('projects.css')

/** The colours of one project in one theme, by the name of their variable. */
type Stock = Record<'ground' | 'ink' | 'soft' | 'mark' | 'tint', string>

/** Reads the variables a selector sets, or none. */
function coloursOf(selector: string): Partial<Stock> {
  const at = css.indexOf(`\n${selector} {`)
  if (at === -1) return {}
  const block = css.slice(at, css.indexOf('}', at))
  return Object.fromEntries([...block.matchAll(/--p-(\w+): (#[0-9a-f]{6})/g)].map(match => [match[1], match[2]]))
}

/** The colours a project ends up with: its own over those of the neutral stock. */
function stockOf(project: string, theme: 'light' | 'dark'): Stock {
  const prefix = theme === 'dark' ? 'html.dark ' : ''
  return { ...coloursOf(`${prefix}[data-project]`), ...coloursOf(`${prefix}[data-project="${project}"]`) } as Stock
}

/** How light a colour is to the eye, as WCAG computes it. */
function luminance(colour: string): number {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(colour.slice(at, at + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** The contrast of two colours, from 1 to 21. */
function contrast(one: string, other: string): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/** The value of a design token in one theme. */
function token(name: string, theme: 'light' | 'dark'): string {
  const tokens = read('tokens.css')
  const start = `--lb-${name}: `
  const at = tokens.indexOf(start, theme === 'dark' ? tokens.indexOf('html.dark {') : 0) + start.length
  return tokens.slice(at, at + 7)
}

const projects = [...new Set([...css.matchAll(/^\[data-project="(lb-\d\d)"\]/gm)].map(match => match[1]!))]
const cases = projects.flatMap(project => (['light', 'dark'] as const).map(theme => [project, theme] as const))

describe('the project colours', () => {
  it('are ten, each its own', () => {
    expect(projects).toHaveLength(10)
    expect(new Set(projects.map(project => stockOf(project, 'light').ground)).size).toBe(10)
  })

  it.each(cases)('of %s in the %s theme can be read: its ink and its second-rank text on its sheet', (project, theme) => {
    const { ground, ink, soft } = stockOf(project, theme)

    expect(contrast(ink, ground)).toBeGreaterThanOrEqual(6.8)
    expect(contrast(soft, ground)).toBeGreaterThanOrEqual(4.8)
  })

  it.each(cases)('of %s in the %s theme leave the page\'s own text readable on their pale wash', (project, theme) => {
    const { tint } = stockOf(project, theme)

    expect(contrast(token('ink', theme), tint)).toBeGreaterThanOrEqual(12)
    expect(contrast(token('graphite', theme), tint)).toBeGreaterThanOrEqual(4.5)
  })
})
