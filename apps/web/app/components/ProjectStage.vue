<script setup lang="ts">
// <ProjectStage>: a project at a glance, whichever it is: the same small scene on the home page and at the top of the
// project's own page. The server renders every scene whole; the browser wires a scene up only when it is about to come
// into view or is pressed, so a page of ten costs no more to open than a page of one and no press is lost.
import { hydrateOnInteraction, hydrateOnVisible } from 'vue'
import type { AsyncComponentLoader, Component, HydrationStrategy } from 'vue'

import type { OnSite } from '#shared/data/shelf'

const props = defineProps<{ slug: OnSite }>()

/**
 * Wires a scene up when it comes near the screen, or at once when it is pressed first. Vue plays the press again after
 * wiring, so a visitor who jumps to a scene and presses its button straight away still gets an answer.
 */
const whenNearOrPressed: HydrationStrategy = (hydrate, forEachElement) => {
  const waiting: (() => void)[] = []
  /** Stops waiting for whatever has not happened yet. */
  const stopWaiting = () => waiting.splice(0).forEach(stop => stop())
  /** Wires the scene up, once, whichever came first. */
  const wireUp = () => {
    stopWaiting()
    hydrate()
  }
  // The press is listened for first: a scene that is on the screen already is wired up inside the second call, which
  // then has to end the first one's wait, or a later press would count twice.
  for (const strategy of [hydrateOnInteraction(['pointerdown', 'click']), hydrateOnVisible({ rootMargin: '300px' })]) {
    const stop = strategy(wireUp, forEachElement)
    if (stop) waiting.push(stop)
  }
  return stopWaiting
}

/** Loads a scene's code when its project is on the page, and wires it up as above. */
function scene(loader: AsyncComponentLoader): Component {
  return defineAsyncComponent({ loader, hydrate: whenNearOrPressed })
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
