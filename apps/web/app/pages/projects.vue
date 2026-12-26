<script setup lang="ts">
// The page of all projects (/projects, /cs/projects): the shelf of ten with the field that finds the right one, then
// every project from the first to the last, in three chapters, with the project at work beside its name. The first
// project of a chapter stands on a sheet of its colour, the others on the plain page.
import { CHAPTERS } from '#shared/data/shelf'
import type { OnSite } from '#shared/data/shelf'
import { OWNER, SITE } from '#shared/owner'

const { t } = useI18n()
const projects = useDatasheets()
const locale = useLocaleCode()
const address = computed(() => `${SITE}${locale.value === 'cs' ? '/cs' : ''}/projects`)

useSeoMeta({
  title: () => t('projects.title'),
  description: () => t('site.description'),
  ogType: 'website',
  ogTitle: () => `${t('projects.title')} · ${OWNER}`,
  ogDescription: () => t('site.description'),
  ogUrl: () => address.value,
  twitterCard: 'summary',
})
useHead(() => ({ link: [{ rel: 'canonical', href: address.value }] }))

// The projects that share their row with the one beside them; every other takes the window's whole width.
const HALVES: ReadonlySet<OnSite> = new Set<OnSite>(['lb-05', 'lb-06', 'lb-12', 'lb-13', 'lb-15', 'lb-16'])
// The one whose scene is a set of columns that stand on the band's lower edge.
const ON_THE_FLOOR: ReadonlySet<OnSite> = new Set<OnSite>(['lb-05'])

const chapters = computed(() => CHAPTERS.map(chapter => ({
  key: chapter.key,
  bands: chapter.projects.map(slug => ({ slug, project: projects.value.find(item => item.slug === slug)! })),
})))
</script>

<template>
  <div>
    <ProjectsShelf />

    <section
      v-for="chapter in chapters"
      :id="chapter.key"
      :key="chapter.key"
      class="chapter"
      :aria-labelledby="`chapter-${chapter.key}`"
    >
      <header class="lb-wrap">
        <h2
          :id="`chapter-${chapter.key}`"
          class="lb-display"
        >
          {{ t(`projects.chapters.${chapter.key}.title`) }}
        </h2>
        <p>{{ t(`projects.chapters.${chapter.key}.text`) }}</p>
      </header>
      <div class="bands">
        <ProjectsBand
          v-for="{ slug, project } in chapter.bands"
          :key="slug"
          :project="project"
          :size="HALVES.has(slug) ? 'half' : 'wide'"
          :lead="slug === chapter.bands[0]?.slug"
          :floor="ON_THE_FLOOR.has(slug)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.chapter header {
  display: grid;
  gap: 8px;
  padding-block: clamp(52px, 6vw, 88px) clamp(24px, 2.6vw, 36px);
}

.chapter header h2 {
  font-size: clamp(1.75rem, 2.4vw, 2.25rem);
}

.chapter header p {
  max-width: 60ch;
  font-size: 1.1rem;
  line-height: 1.5;
  text-wrap: pretty;
}

/* Bands laid edge to edge: a wide one fills a row, two halves share one. */
.bands {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.bands > :deep(.wide) {
  grid-column: 1 / -1;
}

@media (max-width: 1000px) {
  .bands {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
