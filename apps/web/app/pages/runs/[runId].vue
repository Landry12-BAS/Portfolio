<script setup lang="ts">
// The permalink of one run (/runs/<id>, /cs/runs/<id>): the Scope's trace of a single run, for a
// link a visitor can share. Anyone who has the run's ID can read its trace, which holds names,
// timings, models and token counts only, never what was typed or answered, and which the
// platform deletes after 24 hours. A run that has none says so; an ID of the wrong shape is a 404.
import { LbIcon } from '@lb/icons'
import { storeToRefs } from 'pinia'
import { onBeforeUnmount, onMounted } from 'vue'

import { findSystemIn } from '#shared/data/datasheets'
import { isOnSite } from '#shared/data/shelf'
import { useScopeStore } from '~/stores/scope'

// Key the page by path so moving between runs, or languages, builds a fresh page.
definePageMeta({ key: route => route.path })

// A run's ID, as the gateway and the site's server accept it.
const RUN_ID = /^[\w-]{8,64}$/

const { t } = useI18n()
const route = useRoute()
const locale = useLocaleCode()
const scope = useScopeStore()
const { spans } = storeToRefs(scope)

const runId = String(route.params.runId)
if (!RUN_ID.test(runId)) {
  throw createError({ statusCode: 404, statusMessage: 'Run not found' })
}

useSeoMeta({
  title: t('runs.title', { id: runId }),
  description: t('runs.lede'),
  // A trace is for whoever was sent its link, not for a search engine.
  robots: 'noindex',
})

// The system that ran it is named by its spans, once they arrive. One that is off the site has no page to link to.
const system = computed(() => {
  const slug = spans.value[0]?.system
  return slug ? findSystemIn(slug, locale.value) : undefined
})

onMounted(() => scope.follow(runId))
onBeforeUnmount(() => scope.clear())
</script>

<template>
  <article class="run lb-wrap">
    <header class="head">
      <h1 class="lb-display">
        {{ t('runs.heading') }}
      </h1>
      <p class="lede">
        {{ t('runs.lede') }}
      </p>
      <dl class="facts">
        <div v-if="spans.length > 0">
          <dt>{{ t('runs.system') }}</dt>
          <dd v-if="system && isOnSite(system.slug)">
            <NuxtLinkLocale :to="`/systems/${system.slug}`">
              {{ system.name }}
            </NuxtLinkLocale>
          </dd>
          <dd v-else>
            {{ system?.name ?? spans[0]?.system.toUpperCase() }}
          </dd>
        </div>
        <div>
          <dt>{{ t('runs.runId') }}</dt>
          <dd class="mono">
            {{ runId }}
          </dd>
        </div>
      </dl>
    </header>

    <div class="trace">
      <BoardScopePanel :brief="false" />
    </div>

    <NuxtLinkLocale
      to="/"
      class="back"
    >
      <LbIcon
        name="arrow-left"
        :size="20"
      />
      {{ t('runs.back') }}
    </NuxtLinkLocale>
  </article>
</template>

<style scoped>
.run {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
  padding-block: clamp(36px, 5vw, 72px);
}

.head {
  display: grid;
  gap: 18px;
}

h1 {
  font-size: clamp(3rem, 7vw, 6rem);
}

.lede {
  max-width: 60ch;
  font-size: 1.15rem;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 40px;
  margin: 0;
}

.facts div {
  display: grid;
  gap: 2px;
}

.facts dt {
  font-size: 15px;
  color: var(--lb-graphite);
}

.facts dd {
  margin: 0;
  font-weight: 650;
}

.mono {
  overflow-wrap: anywhere;
}

.trace {
  padding: clamp(16px, 2.4vw, 32px);
  background: var(--lb-sheet);
}

.back {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-self: start;
  font-weight: 650;
}
</style>
