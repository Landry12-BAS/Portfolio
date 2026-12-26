<script setup lang="ts">
// A project's demo (/systems/lb-01/board, /cs/systems/lb-01/board): the project's name on its sheet of colour, and the
// working thing under it. The page finds the board in the registry and loads it on demand; a project with no board
// says so and links back. An unknown address answers a real 404, as the project's page does.
import { LbIcon } from '@lb/icons'
import { defineAsyncComponent } from 'vue'

import { findSystemIn } from '#shared/data/datasheets'
import { IN_BROWSER } from '#shared/data/shelf'
import { boardLinks, boardLoader } from '~/boards/registry'

// Key the page by path so moving between projects, or languages, builds a fresh page.
definePageMeta({ key: route => route.path })

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const locale = useLocaleCode()

const slug = String(route.params.slug)
const system = findSystemIn(slug, locale.value)
if (!system) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found' })
}

useSeoMeta({
  title: t('boardPage.title', { name: system.name }),
  description: system.function,
})

// A board that can be installed as an app names its manifest here, in the page's head.
useHead({ link: boardLinks(slug, locale.value) })

// A demo with a back end can be read in two ways, with its technical detail or without; the ones that run in the
// browser have one way.
const readable = !IN_BROWSER.includes(system.slug)

// The board is loaded on demand, and only for a project that has one.
const loader = boardLoader(slug)
const Board = loader ? defineAsyncComponent(loader) : undefined

/** Builds the address of a run's permalink page in the visitor's language. */
function permalinkFor(runId: string): string {
  return localePath(`/runs/${runId}`)
}
</script>

<template>
  <article
    v-if="system"
    class="demo"
    :data-project="system.slug"
  >
    <header
      class="top lb-stock"
      data-sheet="open"
    >
      <div class="lb-wrap">
        <NuxtLinkLocale
          :to="`/systems/${system.slug}`"
          class="back"
        >
          <LbIcon
            name="arrow-left"
            :size="18"
          />
          {{ t('boardPage.back') }}
        </NuxtLinkLocale>
        <h1 class="lb-display">
          {{ system.name }}
        </h1>
        <p class="fn">
          {{ system.function }}
        </p>
        <ReadingModeSwitch
          v-if="readable"
          class="reading"
        />
      </div>
    </header>

    <div class="stand lb-wrap">
      <Board
        v-if="Board"
        v-bind="readable ? { permalinkFor } : {}"
      />
      <div
        v-else
        class="missing"
      >
        <h2>{{ t('boardPage.missing') }}</h2>
        <p>{{ t('boardPage.missingText') }}</p>
      </div>
    </div>
  </article>
</template>

<style scoped>
/* On a demo's page the board kit takes the project's colours: a pale wash of it beside the work, and ink for marks
   that must be told from it. */
.demo {
  --lb-board: var(--lb-ink);
  --lb-board-mark: var(--lb-ink);
  --lb-board-tint: var(--p-tint);

  accent-color: var(--lb-ink);
}

.top .lb-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px 32px;
  align-items: end;
  padding-block: 18px clamp(84px, 9vw, 128px);
}

.back {
  display: inline-flex;
  grid-column: 1 / -1;
  gap: 8px;
  align-items: center;
  justify-self: start;
  min-height: 40px;
  font-weight: 600;
  color: inherit;
}

h1 {
  grid-column: 1 / -1;
  font-size: clamp(3.1rem, 6.6vw, 6.6rem);
}

.fn {
  max-width: 56ch;
  font-size: 1.15rem;
  line-height: 1.4;
}

/* The board overlaps the sheet of colour, like a worksheet laid on it. */
/* The bench lies on the coloured head. The head has a transition name, which paints it above what follows it unless
   that is lifted too. */
.stand {
  position: relative;
  z-index: 1;
  margin-top: clamp(-88px, -6vw, -52px);
  padding-bottom: clamp(56px, 7vw, 110px);
}

.missing {
  display: grid;
  gap: 6px;
  padding: clamp(18px, 2.4vw, 34px);
  background: var(--lb-sheet);
}

.missing h2 {
  font-size: 1.3rem;
}

@media (max-width: 760px) {
  .top .lb-wrap {
    grid-template-columns: minmax(0, 1fr);
  }

  /* On a phone the board takes the whole width: a frame inside a frame wastes what little there is. */
  .stand {
    padding-inline: 0;
  }
}
</style>
