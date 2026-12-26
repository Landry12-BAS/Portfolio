<script setup lang="ts">
// <HomeBand>: one project on the home page: a sheet of its colour with its name, what it does, the two ways in, and
// the project at a glance. A wide band spans the window and sets the words beside the scene; a half one shares the row
// with its neighbour and sets them above it.
import { LbIcon } from '@lb/icons'

import type { OnSite } from '#shared/data/shelf'
import type { System } from '#shared/schema/system'

defineProps<{
  project: System
  /** `half` when the band shares its row with another. */
  size: 'wide' | 'half'
  /** Whether the scene stands on the band's lower edge, as the columns of a chart do. */
  floor?: boolean
}>()

const { t } = useI18n()
</script>

<template>
  <article
    class="band lb-stock"
    :class="[size, { floor }]"
    :data-project="project.slug"
    data-sheet=""
    :aria-labelledby="`band-${project.slug}`"
  >
    <div class="words">
      <h3
        :id="`band-${project.slug}`"
        class="lb-display"
      >
        <NuxtLinkLocale :to="`/systems/${project.slug}`">
          {{ project.name }}
        </NuxtLinkLocale>
      </h3>
      <p class="does">
        {{ project.function }}
      </p>
      <p class="ways">
        <NuxtLinkLocale
          class="lb-button"
          :to="`/systems/${project.slug}/board`"
          :aria-label="t('stage.openNamed', { name: project.name })"
        >
          {{ t('stage.open') }}
          <LbIcon
            name="arrow-right"
            :size="18"
            tone="mono"
          />
        </NuxtLinkLocale>
        <NuxtLinkLocale
          class="lb-button lb-button--plain"
          :to="`/systems/${project.slug}`"
          :aria-label="t('stage.moreNamed', { name: project.name })"
        >
          {{ t('stage.more') }}
        </NuxtLinkLocale>
      </p>
    </div>
    <div class="scene">
      <ProjectStage :slug="project.slug as OnSite" />
    </div>
  </article>
</template>

<style scoped>
.band {
  --side: max(var(--lb-gutter), (100vw - var(--lb-page)) / 2);

  display: grid;
  min-width: 0;
  padding: clamp(40px, 6vw, 92px) var(--side);
}

.wide {
  grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
  gap: 36px clamp(32px, 5vw, 84px);
  align-items: start;
}

/* A half band keeps the page's margin on its outer side and a gutter towards its neighbour. A chart may run to both
   of its edges, so it is told how far they are (--bleed-start and --bleed-end). */
.half {
  --bleed-start: var(--side);
  --bleed-end: clamp(24px, 3.4vw, 52px);

  grid-template-rows: auto minmax(0, 1fr);
  gap: clamp(28px, 3.4vw, 48px);
  align-content: start;
  padding-inline: var(--bleed-start) var(--bleed-end);
}

.half + .half {
  --bleed-start: clamp(24px, 3.4vw, 52px);
  --bleed-end: var(--side);
}

.floor {
  padding-bottom: 0;
}

.words {
  display: grid;
  gap: 18px;
  align-content: start;
}

h3 {
  font-size: clamp(3.1rem, 6.2vw, 6.4rem);
}

.half h3 {
  font-size: clamp(3.1rem, 5vw, 5.2rem);
}

h3 a {
  color: inherit;
  text-decoration: none;
}

h3 a:hover {
  text-decoration: underline;
  text-decoration-thickness: 0.06em;
  text-underline-offset: 0.1em;
}

.does {
  max-width: 34ch;
  font-size: clamp(1.12rem, 1.45vw, 1.36rem);
  line-height: 1.4;
}

.half .does {
  min-height: 2.8em;
}

.ways {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 6px;
}

.scene {
  min-width: 0;
}

/* A scene taller than its words keeps them beside it while it passes. */
@media (min-width: 1001px) {
  .wide .words {
    position: sticky;
    top: calc(var(--lb-bar) + clamp(28px, 4vw, 60px));
  }
}

/* The scene comes in from a little below as its band enters the window: a move and no fade, tied to the scroll. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .scene {
      animation: rise linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 70%;
    }
  }
}

@keyframes rise {
  from { translate: 0 56px; }
  to { translate: none; }
}

@media (max-width: 1000px) {
  .wide {
    grid-template-columns: minmax(0, 1fr);
  }

  .band,
  .half + .half {
    --bleed-start: var(--lb-gutter);
    --bleed-end: var(--lb-gutter);

    padding-inline: var(--lb-gutter);
  }

  .half .does {
    min-height: 0;
  }
}
</style>
