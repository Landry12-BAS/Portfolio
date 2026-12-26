// Tests of the shelf (shared/data/shelf.ts): the ten projects on the site, the six taken off it, and that what the
// pages say about each of them exists: a datasheet, a colour, a demo, and the folder its code link points to.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { findSystemIn, systemsIn } from '#shared/data/datasheets'
import { CHAPTERS, codeFolderOf, FEATURED, IN_BROWSER, isOnSite, LAB, OFF_SITE, ON_SITE } from '#shared/data/shelf'
import { systems } from '#shared/data/systems'

const REPOSITORY = join(import.meta.dirname, '../../../..')

describe('the shelf', () => {
  it('holds ten projects, each in exactly one chapter and in the same order', () => {
    expect(ON_SITE).toHaveLength(10)
    expect(CHAPTERS.flatMap(chapter => [...chapter.projects])).toEqual([...ON_SITE])
  })

  it('accounts for every system in the repository: on the site or off it, never both', () => {
    expect([...ON_SITE, ...OFF_SITE].sort()).toEqual(systems.map(system => system.slug).sort())
  })

  it('gives the pages the same ten in both languages, in the shelf\'s order', () => {
    expect(systemsIn('en').map(system => system.slug)).toEqual([...ON_SITE])
    expect(systemsIn('cs').map(system => system.slug)).toEqual([...ON_SITE])
  })

  it('knows which projects run in the browser: those whose datasheet says so', () => {
    expect(systems.filter(system => system.backend === 'browser').map(system => system.slug)).toEqual([...IN_BROWSER])
  })

  it('shows four projects on the home page, each on the site and none twice', () => {
    const shown = [FEATURED, ...LAB]
    expect(shown.every(slug => isOnSite(slug))).toBe(true)
    expect(new Set(shown).size).toBe(4)
  })

  it('has every page of the site in the sitemap, in both languages, and no address that leads away', () => {
    const sitemap = readFileSync(join(import.meta.dirname, '../../public/sitemap.xml'), 'utf8')
    const listed = [...sitemap.matchAll(/<loc>https:\/\/landrybodjona\.com([^<]*)<\/loc>/g)].map(match => match[1])
    const pages = ['', '/projects', ...ON_SITE.map(slug => `/systems/${slug}`)]
    expect(listed).toEqual(pages.flatMap(page => [page || '/', `/cs${page}`]))
  })

  it('says of a slug whether it is on the site', () => {
    expect(isOnSite('lb-05')).toBe(true)
    expect(isOnSite('lb-02')).toBe(false)
    expect(isOnSite('toString')).toBe(false)
  })

  it.each(ON_SITE)('has the folder, the colours and the demo of %s', (slug) => {
    const project = findSystemIn(slug, 'en')!
    const colours = readFileSync(join(REPOSITORY, 'packages/ui/app/assets/css/projects.css'), 'utf8')
    const number = slug.replace('lb-', '')

    expect(existsSync(join(REPOSITORY, codeFolderOf(project)))).toBe(true)
    expect(colours).toContain(`\n[data-project="${slug}"]`)
    expect(colours).toContain(`\nhtml.dark [data-project="${slug}"]`)
    expect(existsSync(join(import.meta.dirname, `../../app/boards/${slug}/Lb${number}Board.vue`))).toBe(true)
  })
})
