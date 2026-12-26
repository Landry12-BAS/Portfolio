<script setup lang="ts">
// <ProjectsBand>: one project on the page of all projects: its name, what it does, the two ways in, and the project at
// a glance. A lead band opens a chapter on a whole sheet of the project's colour; the others stand on the plain page. A
// wide band sets the words beside the scene, a half one shares the row with its neighbour and sets them above it.
import type { OnSite } from '#shared/data/shelf'
import type { System } from '#shared/schema/system'

defineProps<{
  project: System
  /** `half` when the band shares its row with another. */
  size: 'wide' | 'half'
  /** Whether it leads its chapter, on its own colour. */
  lead?: boolean
  /** Whether the scene stands on the band's lower edge, as the columns of a chart do. */
  floor?: boolean
}>()

const { t } = useI18n()
</script>

<template>
  <article
    class="band lb-stock"
    :class="[size, lead ? 'lead' : 'plain', { floor }]"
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
          :class="lead ? 'lb-button' : 'way'"
          :to="`/systems/${project.slug}/board`"
          :aria-label="t('stage.openNamed', { name: project.name })"
        >
          {{ t('stage.open') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          class="way"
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
  padding: clamp(40px, 5vw, 76px) var(--side);
}

/* On the plain page the scene is drawn in the page's own ink, and a sheet of paper in it gets a hairline round it. Two
   classes, so that it wins over the project's own colours in the dark theme as well. */
.band.plain {
  --p-ground: var(--lb-desk);
  --p-ink: var(--lb-ink);
  --p-soft: var(--lb-graphite);

  border-top: 1px solid var(--lb-rule);
}

.plain :deep(:is(.lb-paper, .pad)) {
  outline: 1px solid var(--lb-rule);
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

  border-left: 1px solid var(--lb-rule);
}

.floor {
  padding-bottom: 0;
}

.words {
  display: grid;
  gap: 12px;
  align-content: start;
}

h3 {
  font-size: clamp(1.75rem, 2.4vw, 2.25rem);
}

.lead h3 {
  font-size: clamp(2.3rem, 4vw, 3.9rem);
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
  max-width: 40ch;
  font-size: 1.1rem;
  line-height: 1.45;
}

.half .does {
  min-height: 2.8em;
}

.ways {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
  align-items: center;
}

.lead .ways {
  padding-top: 10px;
}

.way {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  font-weight: 600;
  color: inherit;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

.way:hover {
  text-decoration-thickness: 2px;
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

  .half + .half {
    border-left: 0;
  }

  .half .does {
    min-height: 0;
  }
}
</style>
