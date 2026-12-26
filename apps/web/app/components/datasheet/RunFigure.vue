<script setup lang="ts">
// <DatasheetRunFigure>: a datasheet's first figure, the time each step of the signal chain took in one
// recorded run. One row per step, in the chain's order, with a bar drawn against the longest step in the
// Scope's channel colours (model, tool, retrieval, guard; a plain step in ink) and the time in words next
// to it. The bars are decoration: the names and times are text, so the figure reads without them. The
// bars grow in once, left to right, one after the other, and nothing fades.
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import type { HeroTrace } from '#shared/data/hero-trace'

import { useDatasheetFormat } from '~/composables/useDatasheetFormat'

const props = defineProps<{
  /** The recorded run, reduced to its steps. */
  trace: HeroTrace
  /** The sample's title in the visitor's language, for the caption. */
  sampleTitle: string
  /** The chain's step names in the visitor's language, in the trace's order; the trace's own names otherwise. */
  labels?: readonly string[]
}>()

const { t } = useI18n()
const { duration, count, day } = useDatasheetFormat()
const titleId = useId()

const longest = computed(() => Math.max(1, ...props.trace.steps.map(step => step.endMs - step.startMs)))

const rows = computed(() => props.trace.steps.map((step, index) => {
  const ms = step.endMs - step.startMs
  return {
    name: props.labels?.length === props.trace.steps.length ? props.labels[index] ?? step.name : step.name,
    kind: step.kind,
    ms,
    // An instant step gets a hairline, so the row still shows where its bar would start.
    width: ms < 10 ? 0 : (ms / longest.value) * 100,
  }
}))

const seconds = computed(() => count(Math.round(props.trace.totalMs / 100) / 10))
const kinds = ['model', 'tool', 'retrieval', 'guard'] as const
</script>

<template>
  <figure
    class="fig"
    :aria-labelledby="titleId"
  >
    <figcaption class="cap">
      <span
        :id="titleId"
        class="cap-title"
      >{{ t('datasheet.figure.title') }}</span>
      <span class="cap-text">{{ t('datasheet.figure.caption', { sample: sampleTitle, steps: trace.steps.length, seconds, date: day(trace.recordedAt) }) }}</span>
    </figcaption>
    <ol class="rows">
      <li
        v-for="(row, index) in rows"
        :key="`${index}-${row.name}`"
        class="row"
        :data-kind="row.kind"
        :style="{ '--i': index }"
      >
        <span class="name">{{ row.name }}</span>
        <span
          class="track"
          aria-hidden="true"
        >
          <span
            class="bar"
            :class="{ instant: row.width === 0 }"
            :style="{ width: row.width === 0 ? undefined : `${row.width}%` }"
          />
        </span>
        <span class="time">{{ duration(row.ms) }}</span>
      </li>
    </ol>
    <ul
      class="legend"
      :aria-label="t('datasheet.figure.legend')"
    >
      <li
        v-for="kind in kinds"
        :key="kind"
        :data-kind="kind"
      >
        {{ t(`datasheet.figure.kinds.${kind}`) }}
      </li>
    </ul>
  </figure>
</template>

<style scoped>
.fig {
  display: grid;
  gap: 14px;
  margin: 0;
}

.cap {
  display: grid;
  gap: 2px;
}

.cap-title {
  font-weight: 700;
}

.cap-text {
  max-width: 62ch;
  font-size: 15px;
  color: var(--lb-graphite);
}

.rows {
  display: grid;
  padding: 0;
  margin: 0;
  list-style: none;
}

.row {
  display: grid;
  grid-template-columns: minmax(0, 11rem) minmax(0, 1fr) 6.2rem;
  gap: 14px;
  align-items: center;
  min-height: 42px;
}

.time {
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}

.name {
  overflow: hidden;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name::first-letter {
  text-transform: uppercase;
}

.track {
  position: relative;
  display: block;
  height: 22px;
}

.bar {
  position: absolute;
  inset: 0 auto 0 0;
  min-width: 3px;
  background: var(--lb-ink);
  border-radius: 0 3px 3px 0;
  transform-origin: left center;
  animation: grow var(--lb-motion-enter) var(--lb-ease) both;
  animation-delay: calc(80ms + var(--i, 0) * 40ms);
}

.bar.instant {
  width: 3px;
  background: var(--lb-graphite);
}

.row[data-kind="model"] .bar { background: var(--lb-ch1); }
.row[data-kind="tool"] .bar { background: var(--lb-ch2); }
.row[data-kind="retrieval"] .bar { background: var(--lb-ch3); }
.row[data-kind="guard"] .bar { background: var(--lb-ch4); }

/* Where the browser can, the bars grow as the reader scrolls to them, and not before anyone sees them. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .row {
      view-timeline: --row;
    }

    .bar {
      animation: grow linear both;
      animation-timeline: --row;
      animation-range: entry 0% cover 28%;
    }
  }
}

@keyframes grow {
  from { transform: scaleX(0); }
  to { transform: none; }
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  padding: 0;
  margin: 0;
  font-size: 15px;
  list-style: none;
}

.legend li {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.legend li::before {
  width: 12px;
  height: 12px;
  content: "";
}

.legend [data-kind="model"]::before { background: var(--lb-ch1); }
.legend [data-kind="tool"]::before { background: var(--lb-ch2); }
.legend [data-kind="retrieval"]::before { background: var(--lb-ch3); }
.legend [data-kind="guard"]::before { background: var(--lb-ch4); }

@media (max-width: 600px) {
  .row {
    grid-template-areas:
      "name time"
      "track track";
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 4px;
    padding-block: 7px;
  }

  .name { grid-area: name; }
  .track { grid-area: track; height: 12px; }
  .time { grid-area: time; }
}
</style>
