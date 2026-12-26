<script setup lang="ts">
// A project's page (/systems/lb-01, /cs/systems/lb-01): on a sheet of its colour, its name, what it does and the
// project at work; under it the problem, what a visitor can try, how one run goes, the decisions behind it and its
// limits, with what its recordings measured where there are any; and at the foot the next project, in its own colour.
// An unknown address answers a real 404.
import { LbIcon } from '@lb/icons'

import { findSystemIn } from '#shared/data/datasheets'
import { FIGURES, MEASURED } from '#shared/data/measured'
import { codeFolderOf, IN_BROWSER, isOnSite, ON_SITE } from '#shared/data/shelf'
import { OWNER, REPOSITORY, SITE } from '#shared/owner'

// Key the page by path so moving between projects, or languages, builds a fresh page.
definePageMeta({ key: route => route.path })

const { t, te } = useI18n()
const route = useRoute()
const locale = useLocaleCode()

const project = findSystemIn(String(route.params.slug), locale.value)
if (!project) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found' })
}

const address = `${SITE}${locale.value === 'cs' ? '/cs' : ''}/systems/${project.slug}`
useSeoMeta({
  title: project.name,
  description: project.function,
  ogType: 'article',
  ogTitle: `${project.name} · ${OWNER}`,
  ogDescription: project.function,
  ogUrl: address,
  twitterCard: 'summary',
})
useHead({ link: [{ rel: 'canonical', href: address }] })

const code = `${REPOSITORY}/tree/main/${codeFolderOf(project)}`
const inBrowser = IN_BROWSER.includes(project.slug)

// What the project's recordings measured, for those that have recordings reduced to the page: the figure is one run's
// time per step, the table is every curated sample's figures.
const figure = FIGURES[project.slug]
const measured = MEASURED[project.slug]
// The demo's strings, where each sample has its title in the visitor's language, live under lb01, lb02 and so on.
const systemKey = project.slug.replace('-', '')
const figureTitle = figure ? `${systemKey}.samples.${figure.sample}.title` : ''
const figureSample = figure ? (te(figureTitle) ? t(figureTitle) : figure.sample) : ''

// The project after this one, and after the last the first again.
const place = (ON_SITE as readonly string[]).indexOf(project.slug)
const next = findSystemIn(ON_SITE[(place + 1) % ON_SITE.length]!, locale.value)!
</script>

<template>
  <article
    v-if="project"
    class="project"
    :data-project="project.slug"
  >
    <header
      class="top lb-stock"
      data-sheet="open"
    >
      <div class="lb-wrap">
        <h1 class="lb-display">
          {{ project.name }}
        </h1>
        <div class="lead">
          <p class="does">
            {{ project.function }}
          </p>
          <p class="ways">
            <NuxtLinkLocale
              class="lb-button"
              :to="`/systems/${project.slug}/board`"
            >
              {{ t('datasheet.openDemo') }}
              <LbIcon
                name="arrow-right"
                :size="18"
                tone="mono"
              />
            </NuxtLinkLocale>
            <a
              class="lb-button lb-button--plain"
              :href="code"
              rel="noopener"
            >
              {{ t('datasheet.source') }}
              <LbIcon
                name="arrow-up-right"
                :size="18"
                tone="mono"
              />
            </a>
          </p>
        </div>
        <div
          v-if="isOnSite(project.slug)"
          class="scene"
        >
          <ProjectStage :slug="project.slug" />
          <p
            v-if="inBrowser"
            class="note"
          >
            {{ t('datasheet.browserNote') }}
          </p>
        </div>
      </div>
    </header>

    <div class="body lb-wrap">
      <section class="story">
        <h2 class="lb-display">
          {{ t('datasheet.problem') }}
        </h2>
        <p class="big">
          {{ project.problem }}
        </p>
      </section>
      <section class="story">
        <h2 class="lb-display">
          {{ t('datasheet.tryIt') }}
        </h2>
        <p>{{ project.tryIt }}</p>
      </section>
      <section class="story">
        <h2 class="lb-display">
          {{ t('datasheet.chain') }}
        </h2>
        <!-- A project with a recorded run shows its steps timed; the others list them. -->
        <DatasheetRunFigure
          v-if="figure"
          :trace="figure"
          :sample-title="figureSample"
          :labels="project.chain"
        />
        <ol
          v-else
          class="chain"
        >
          <li
            v-for="step in project.chain"
            :key="step"
          >
            {{ step }}
          </li>
        </ol>
      </section>
      <section class="story">
        <h2 class="lb-display">
          {{ t('datasheet.highlights') }}
        </h2>
        <ul class="decisions">
          <li
            v-for="line in project.highlights"
            :key="line"
          >
            {{ line }}
          </li>
        </ul>
      </section>
      <section
        v-if="measured"
        class="story"
      >
        <h2 class="lb-display">
          {{ t('datasheet.measured.title') }}
        </h2>
        <DatasheetMeasuredTable
          :rows="measured"
          :system-key="systemKey"
        />
      </section>
      <section class="story">
        <h2 class="lb-display">
          {{ t('datasheet.limits') }}
        </h2>
        <div class="limits">
          <LbSpecTable
            :columns="[t('datasheet.limit'), t('datasheet.value')]"
            :rows="[...project.limits]"
          />
          <dl class="facts">
            <div>
              <dt>{{ t('datasheet.runsOn') }}</dt>
              <dd>{{ inBrowser ? t('datasheet.inBrowser') : project.runtime }}</dd>
            </div>
            <div>
              <dt>{{ t('datasheet.stack') }}</dt>
              <dd>{{ project.stack.join(', ') }}</dd>
            </div>
            <div>
              <dt>{{ t('datasheet.proves') }}</dt>
              <dd>{{ project.proves }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>

    <nav
      class="next lb-stock"
      data-sheet=""
      :data-project="next.slug"
      :aria-label="t('datasheet.next')"
    >
      <div class="lb-wrap">
        <NuxtLinkLocale
          class="on"
          :to="`/systems/${next.slug}`"
        >
          <span>{{ t('datasheet.next') }}</span>
          <strong class="lb-display">{{ next.name }}</strong>
        </NuxtLinkLocale>
        <NuxtLinkLocale
          class="lb-button lb-button--plain"
          :to="{ path: '/', hash: '#projects' }"
        >
          {{ t('datasheet.all') }}
        </NuxtLinkLocale>
      </div>
    </nav>
  </article>
</template>

<style scoped>
.top .lb-wrap {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: clamp(28px, 4vw, 60px) clamp(32px, 5vw, 84px);
  align-items: end;
  padding-block: clamp(36px, 5vw, 72px) clamp(40px, 5vw, 76px);
}

h1 {
  font-size: clamp(3.9rem, 11vw, 11.5rem);
}

.lead {
  display: grid;
  gap: 22px;
}

.does {
  max-width: 34ch;
  font-size: clamp(1.2rem, 1.7vw, 1.6rem);
  line-height: 1.35;
}

.ways {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.scene {
  grid-column: 1 / -1;
  min-width: 0;
}

.note {
  padding-top: 18px;
  font-size: 14.5px;
}

.body {
  padding-block: clamp(24px, 4vw, 64px) clamp(56px, 8vw, 120px);
}

/* Each part of the story: its name in the margin, its text in the measure. */
.story {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 18px clamp(32px, 5vw, 84px);
  padding-block: clamp(36px, 4.5vw, 64px);
  border-top: 1px solid var(--lb-rule);
}

.story:first-child {
  border-top: 0;
}

h2 {
  font-size: clamp(2rem, 2.9vw, 2.9rem);
}

.story > p {
  max-width: 62ch;
  font-size: 1.15rem;
}

.story > .big {
  max-width: 44ch;
  font-size: clamp(1.4rem, 2.2vw, 2.1rem);
  font-weight: 550;
  font-stretch: 88%;
  line-height: 1.3;
}

/* The steps of a run, numbered because their order is the point, joined by a line in the project's colour. */
.chain {
  counter-reset: step;
  padding: 0;
  list-style: none;
}

.chain li {
  position: relative;
  padding: 0 0 26px 56px;
  font-size: 1.2rem;
  font-weight: 550;
  line-height: 34px;
  counter-increment: step;
}

.chain li::before {
  position: absolute;
  top: 0;
  left: 0;
  width: 34px;
  height: 34px;
  font-size: 16px;
  font-weight: 750;
  color: #0d1220;
  text-align: center;
  content: counter(step);
  background: var(--p-mark);
}

.chain li:not(:last-child)::after {
  position: absolute;
  top: 34px;
  bottom: 0;
  left: 16px;
  width: 2px;
  content: "";
  background: var(--p-mark);
}

.decisions {
  display: grid;
  gap: 24px;
  max-width: 62ch;
  padding: 0;
  font-size: 1.15rem;
  list-style: none;
}

.limits {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px clamp(24px, 4vw, 60px);
}

.facts {
  display: grid;
  gap: 18px;
  align-content: start;
}

.facts dt {
  font-size: 13px;
  font-weight: 600;
  color: var(--lb-graphite);
}

.facts dd {
  margin: 0;
}

.next .lb-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 48px;
  align-items: end;
  justify-content: space-between;
  padding-block: clamp(44px, 6vw, 96px);
}

.on {
  display: grid;
  gap: 8px;
  color: inherit;
  text-decoration: none;
}

.on span {
  font-size: 1.15rem;
  font-weight: 600;
}

.on strong {
  font-size: clamp(3.4rem, 9vw, 9.5rem);
}

.on:hover strong {
  text-decoration: underline;
  text-decoration-thickness: 0.05em;
  text-underline-offset: 0.1em;
}

/* The line that joins the steps draws itself as the reader comes to them. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .chain li:not(:last-child)::after {
      transform-origin: center top;
      animation: draw linear both;
      animation-timeline: view();
      animation-range: entry 100% cover 45%;
    }
  }
}

@keyframes draw {
  from { transform: scaleY(0); }
  to { transform: none; }
}

@media (max-width: 860px) {
  .top .lb-wrap,
  .story,
  .limits {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
