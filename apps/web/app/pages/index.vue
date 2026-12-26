<script setup lang="ts">
// The home page: the shelf of ten projects with the field that finds the right one, then every project from the first to
// the last, in three chapters, with the project at work beside its name; then who built them and how to get in touch.
// The first project of a chapter stands on a sheet of its colour, the others on the plain page.
import { LbIcon } from '@lb/icons'

import { CHAPTERS } from '#shared/data/shelf'
import type { OnSite } from '#shared/data/shelf'
import { GITHUB_PROFILE, OWNER, REPOSITORY, SITE } from '#shared/owner'

const { t } = useI18n()
const projects = useDatasheets()
const locale = useLocaleCode()
const address = computed(() => (locale.value === 'cs' ? `${SITE}/cs` : `${SITE}/`))

useSeoMeta({
  title: () => t('home.title'),
  description: () => t('site.description'),
  ogType: 'website',
  ogTitle: () => `${t('home.title')} · ${OWNER}`,
  ogDescription: () => t('site.description'),
  ogUrl: () => address.value,
  twitterCard: 'summary',
})
useHead(() => ({ link: [{ rel: 'canonical', href: address.value }] }))

// The projects that share their row with the one beside them; every other takes the window's whole width.
const HALVES: ReadonlySet<OnSite> = new Set<OnSite>(['lb-05', 'lb-06', 'lb-12', 'lb-13', 'lb-15', 'lb-16'])
// The one whose scene is a set of columns that stand on the band's lower edge.
const ON_THE_FLOOR: ReadonlySet<OnSite> = new Set<OnSite>(['lb-05'])
// Where the menu's links lead: the first chapter starts the projects, the last is the training.
const ANCHORS = { agents: 'projects', everyday: 'everyday', training: 'training' } as const

const chapters = computed(() => CHAPTERS.map(chapter => ({
  key: chapter.key,
  anchor: ANCHORS[chapter.key],
  bands: chapter.projects.map(slug => ({ slug, project: projects.value.find(item => item.slug === slug)! })),
})))
const stack = ['front', 'back', 'ai', 'run', 'proof'] as const
</script>

<template>
  <div class="home">
    <HomeShelf />

    <section
      v-for="chapter in chapters"
      :id="chapter.anchor"
      :key="chapter.key"
      class="chapter"
      :aria-labelledby="`chapter-${chapter.key}`"
    >
      <header class="lb-wrap">
        <h2
          :id="`chapter-${chapter.key}`"
          class="lb-display"
        >
          {{ t(`home.chapters.${chapter.key}.title`) }}
        </h2>
        <p>{{ t(`home.chapters.${chapter.key}.text`) }}</p>
      </header>
      <div class="bands">
        <HomeBand
          v-for="{ slug, project } in chapter.bands"
          :key="slug"
          :project="project"
          :size="HALVES.has(slug) ? 'half' : 'wide'"
          :lead="slug === chapter.bands[0]?.slug"
          :floor="ON_THE_FLOOR.has(slug)"
        />
      </div>
    </section>

    <section
      id="about"
      class="about lb-wrap"
      aria-labelledby="about-title"
    >
      <div class="who">
        <h2
          id="about-title"
          class="lb-display"
        >
          {{ t('home.about.title') }}
        </h2>
        <p>{{ t('home.about.text') }}</p>
        <a
          class="lb-button lb-button--plain"
          :href="REPOSITORY"
          rel="noopener"
        >
          {{ t('home.about.github') }}
          <LbIcon
            name="arrow-up-right"
            :size="18"
            tone="mono"
          />
        </a>
      </div>
      <div class="made">
        <h3>{{ t('home.about.stack') }}</h3>
        <dl>
          <div
            v-for="part in stack"
            :key="part"
          >
            <dt>{{ t(`home.about.${part}`) }}</dt>
            <dd>{{ t(`home.about.${part}Value`) }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section
      id="contact"
      class="contact"
      aria-labelledby="contact-title"
    >
      <div class="lb-wrap">
        <h2
          id="contact-title"
          class="lb-display"
        >
          {{ t('home.contact.title') }}
        </h2>
        <p>{{ t('home.contact.text') }}</p>
        <a
          class="lb-button"
          :href="GITHUB_PROFILE"
          rel="noopener me"
        >
          {{ t('home.contact.action') }}
          <LbIcon
            name="arrow-up-right"
            :size="18"
            tone="mono"
          />
        </a>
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

.about {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 48px clamp(32px, 6vw, 110px);
  padding-block: clamp(64px, 8vw, 116px);
}

.about h2,
.contact h2 {
  font-size: clamp(1.75rem, 2.4vw, 2.25rem);
}

.who {
  display: grid;
  gap: 16px;
  align-content: start;
  justify-items: start;
}

.who p {
  max-width: 52ch;
  font-size: 1.1rem;
  line-height: 1.55;
}

.made h3 {
  padding-bottom: 14px;
  font-size: 1.1rem;
  font-weight: 650;
}

.made dl > div {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: 4px 20px;
  padding: 16px 0;
  border-top: 1px solid var(--lb-rule);
}

.made dt {
  font-weight: 700;
}

.made dd {
  margin: 0;
}

.contact .lb-wrap {
  display: grid;
  gap: 16px;
  justify-items: start;
  padding-block: clamp(48px, 5vw, 76px) clamp(64px, 8vw, 116px);
  border-top: 1px solid var(--lb-rule);
}

.contact p {
  max-width: 52ch;
  font-size: 1.1rem;
  line-height: 1.55;
}

@media (max-width: 1000px) {
  .about {
    grid-template-columns: minmax(0, 1fr);
  }

  .bands {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .made dl > div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
