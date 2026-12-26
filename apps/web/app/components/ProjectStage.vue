<script setup lang="ts">
// <ProjectStage>: a project at a glance, whichever it is: the same small scene on the home page and at the top of the
// project's own page. The server renders every scene whole; the browser wires a scene up only when it is about to come
// into view, so a page of ten costs no more to open than a page of one.
import { hydrateOnVisible } from 'vue'
import type { AsyncComponentLoader, Component } from 'vue'

import type { OnSite } from '#shared/data/shelf'

const props = defineProps<{ slug: OnSite }>()

/** Loads a scene's code when its project is on the page, and wires it up when it is near the screen. */
function scene(loader: AsyncComponentLoader): Component {
  return defineAsyncComponent({ loader, hydrate: hydrateOnVisible({ rootMargin: '300px' }) })
}

const SCENES: Readonly<Record<OnSite, Component>> = {
  'lb-01': scene(() => import('./stage/Support.vue')),
  'lb-05': scene(() => import('./stage/Analyst.vue')),
  'lb-06': scene(() => import('./stage/Incident.vue')),
  'lb-10': scene(() => import('./stage/Evaluation.vue')),
  'lb-11': scene(() => import('./stage/Route.vue')),
  'lb-12': scene(() => import('./stage/Forecast.vue')),
  'lb-13': scene(() => import('./stage/Privacy.vue')),
  'lb-14': scene(() => import('./stage/TextTrainer.vue')),
  'lb-15': scene(() => import('./stage/Feedback.vue')),
  'lb-16': scene(() => import('./stage/Sketch.vue')),
}
const Scene = computed(() => SCENES[props.slug])
</script>

<template>
  <component :is="Scene" />
</template>
