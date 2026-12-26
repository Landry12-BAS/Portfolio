<script setup lang="ts">
// <HomeLab>: the Engineering Lab on the home page: three more projects in a row, each with its picture, its name as the
// way straight into the demo, and what a visitor can try there; under them the field that finds a project from what the
// visitor needs done, and the way to all ten.
import { LbIcon } from '@lb/icons'

import analyst from '~/assets/home/data-analyst-three-bars.webp'
import evaluation from '~/assets/home/eval-lab-test-module.webp'
import support from '~/assets/home/support-desk-agent-message-tray.webp'

import { LAB } from '#shared/data/shelf'
import type { InLab } from '#shared/data/shelf'

/** What each project of the lab shows: its picture, and the message that says what to try. */
const SHOWN: Readonly<Record<InLab, { picture: string, text: string }>> = {
  'lb-01': { picture: support, text: 'home.lab.support' },
  'lb-05': { picture: analyst, text: 'home.lab.analyst' },
  'lb-10': { picture: evaluation, text: 'home.lab.evaluation' },
}

const { t } = useI18n()
const projects = useDatasheets()
const items = computed(() => LAB.map(slug => ({
  slug,
  picture: SHOWN[slug].picture,
  text: t(SHOWN[slug].text),
  name: projects.value.find(project => project.slug === slug)!.name,
})))
</script>

<template>
  <section
    id="lab"
    class="lab lb-wrap"
    aria-labelledby="lab-title"
  >
    <header>
      <h2
        id="lab-title"
        class="lb-display"
      >
        {{ t('home.lab.title') }}
      </h2>
      <p>{{ t('home.lab.text') }}</p>
    </header>

    <ul class="row">
      <li
        v-for="item in items"
        :key="item.slug"
      >
        <!-- Decoration: the name under it says what it is. -->
        <img
          :src="item.picture"
          alt=""
          width="120"
          height="120"
          loading="lazy"
          decoding="async"
        >
        <div>
          <h3>
            <NuxtLinkLocale :to="`/systems/${item.slug}/board`">
              {{ item.name }}
              <LbIcon
                name="arrow-right"
                :size="18"
                tone="mono"
              />
            </NuxtLinkLocale>
          </h3>
          <p>{{ item.text }}</p>
        </div>
      </li>
    </ul>

    <div class="find">
      <ProjectFinder />
      <NuxtLinkLocale
        class="lb-button lb-button--plain all"
        to="/projects"
      >
        {{ t('home.lab.all') }}
        <LbIcon
          name="arrow-right"
          :size="18"
          tone="mono"
        />
      </NuxtLinkLocale>
    </div>
  </section>
</template>

<style scoped>
.lab {
  padding-block: clamp(72px, 9vw, 136px) clamp(64px, 8vw, 116px);
}

header {
  display: grid;
  gap: 10px;
}

h2 {
  font-size: clamp(1.9rem, 3vw, 2.75rem);
}

header p {
  max-width: 56ch;
  font-size: 1.1rem;
  line-height: 1.5;
  color: var(--lb-graphite);
}

.row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 0;
  margin-top: clamp(32px, 4vw, 56px);
  list-style: none;
  border-block: 1px solid var(--lb-rule);
}

/* The whole cell is the link: the name's own link is stretched over it. */
li {
  position: relative;
  display: grid;
  gap: 24px;
  align-content: start;
  padding: clamp(24px, 2.6vw, 40px) clamp(20px, 2.4vw, 36px);
}

li + li {
  border-left: 1px solid var(--lb-rule);
}

li:first-child {
  padding-left: 0;
}

li:last-child {
  padding-right: 0;
}

img {
  display: block;
}

h3 {
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

h3 a {
  color: inherit;
  text-decoration: underline transparent;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

h3 a::after {
  position: absolute;
  inset: 0;
  content: "";
}

h3 a:focus-visible {
  outline: none;
}

h3 a:focus-visible::after {
  outline: 2px solid var(--lb-signal);
  outline-offset: -4px;
}

li:hover h3 a {
  text-decoration-color: currentColor;
}

/* The arrow stays with the last word of a name that takes two lines. */
h3 :deep(svg) {
  margin-left: 6px;
  vertical-align: -0.12em;
  transition: transform var(--lb-motion-fast) var(--lb-ease);
}

li:hover h3 :deep(svg) {
  transform: translateX(4px);
}

li p {
  max-width: 34ch;
  margin-top: 8px;
  line-height: 1.5;
  text-wrap: pretty;
  color: var(--lb-graphite);
}

.find {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 28px clamp(32px, 5vw, 84px);
  align-items: start;
  padding-top: clamp(32px, 4vw, 56px);
}

/* In line with the field beside it, under the field's label. */
.all {
  justify-self: end;
  margin-top: calc(1.43rem + 8px);
  min-height: 59px;
}

@media (max-width: 760px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }

  li,
  li:first-child,
  li:last-child {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 18px;
    align-items: center;
    padding: 20px 0;
  }

  li + li {
    border-top: 1px solid var(--lb-rule);
    border-left: 0;
  }

  img {
    width: 88px;
    height: 88px;
  }

  h3 {
    font-size: 1.2rem;
  }

  li p {
    margin-top: 4px;
  }

  .find {
    grid-template-columns: minmax(0, 1fr);
  }

  .all {
    justify-self: stretch;
    margin-top: 0;
  }
}
</style>
