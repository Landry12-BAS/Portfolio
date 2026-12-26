// What stands on the site's shelf: the ten projects a visitor sees, in order, in three chapters. Six earlier
// systems (LB-02, LB-03, LB-04, LB-07, LB-08 and LB-09) were taken off the site by the owner in December 2026:
// their code, tests and back ends stay in the repository, their addresses lead to the home page
// (nuxt.config.ts), and one line here brings any of them back.

/** The ten projects on the site, in the order they are shown. */
export const ON_SITE = ['lb-01', 'lb-05', 'lb-06', 'lb-10', 'lb-11', 'lb-12', 'lb-13', 'lb-14', 'lb-15', 'lb-16'] as const

/** The systems that were taken off the site. */
export const OFF_SITE = ['lb-02', 'lb-03', 'lb-04', 'lb-07', 'lb-08', 'lb-09'] as const

/** One project on the site. */
export type OnSite = typeof ON_SITE[number]

/** The three chapters of the shelf, each with its projects. */
export const CHAPTERS = [
  { key: 'agents', projects: ['lb-01', 'lb-05', 'lb-06', 'lb-10'] },
  { key: 'everyday', projects: ['lb-11', 'lb-12', 'lb-13'] },
  { key: 'training', projects: ['lb-14', 'lb-15', 'lb-16'] },
] as const satisfies readonly { key: string, projects: readonly OnSite[] }[]

/** The project the home page opens with, on a panel of its colour. */
export const FEATURED = 'lb-06' satisfies OnSite

/** The three projects of the home page's Engineering Lab, each a way straight into its demo. */
export const LAB = ['lb-01', 'lb-05', 'lb-10'] as const satisfies readonly OnSite[]

/** One project of the Engineering Lab. */
export type InLab = typeof LAB[number]

/** The projects that run entirely in the visitor's browser: no server, no model provider, no quota. */
export const IN_BROWSER: readonly string[] = ['lb-11', 'lb-12', 'lb-13', 'lb-14', 'lb-15', 'lb-16']

/** Tells whether a slug names a project on the site. */
export function isOnSite(slug: string): slug is OnSite {
  return (ON_SITE as readonly string[]).includes(slug)
}

/** Where a project's own code is in the repository: its system's folder, or the engine that runs in the browser. */
export function codeFolderOf(project: { slug: string, backend: string }): string {
  const system = project.slug.replace('-', '')
  if (project.backend === 'django') return `services/django-systems/${system}`
  if (project.backend === 'flask') return `services/flask-systems/${system}`
  if (project.backend === 'node') return `services/node-systems/src/modules/${system}`
  // The Text Trainer's model is also the one behind the field on the home page, and lives with its sentences.
  return project.slug === 'lb-14' ? 'apps/web/shared/router' : 'apps/web/shared/labs'
}
