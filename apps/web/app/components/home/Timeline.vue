<script setup lang="ts">
// <HomeTimeline>: the recorded Incident Commander run as a dark panel: the share of failed requests as a line, and the
// five moments that matter as an ordered list, each with its minute. The list is plain HTML that says everything the
// line shows, so the line is hidden from screen readers. Every number is the recording's (shared/data/stages.ts).
import { LbIcon } from '@lb/icons'

import { INCIDENT_STAGE } from '#shared/data/stages'

const { t, locale } = useI18n()
const { day } = useDatasheetFormat()
const stage = INCIDENT_STAGE

const WIDTH = 600
const HEIGHT = 96
/** The share that reaches the top of the drawing: a little over the highest one recorded. */
const TOP = 0.085
const last = stage.errorRates.length - 1

const line = stage.errorRates
  .map((rate, minute) => `${minute === 0 ? 'M' : 'L'}${((minute / last) * WIDTH).toFixed(1)} ${(HEIGHT - (rate / TOP) * HEIGHT).toFixed(1)}`)
  .join('')

const shares = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
/** The share of requests that failed in a minute, said in words. */
const failingAt = (minute: number) => t('home.featured.failing', { value: shares.value.format((stage.errorRates[minute] ?? 0) * 100) })

// What happened, in order. Trouble is amber, a step of the work light cobalt; the icon tells them apart without colour.
const moments = computed(() => [
  { key: 'fault', minute: stage.fault, icon: 'error', alarm: true, detail: undefined },
  { key: 'alert', minute: stage.alert, icon: 'warning', alarm: true, detail: failingAt(stage.alert) },
  { key: 'diagnosed', minute: stage.diagnosed, icon: 'search', alarm: false, detail: t('home.featured.sure', { share: Math.round(stage.confidence * 100) }) },
  { key: 'approved', minute: stage.approved, icon: 'check', alarm: false, detail: t('home.featured.fix') },
  { key: 'recovered', minute: stage.recovered, icon: 'success', alarm: false, detail: failingAt(stage.recovered) },
] as const)
</script>

<template>
  <section
    class="run"
    aria-labelledby="run-title"
  >
    <header>
      <h3 id="run-title">
        {{ t('home.featured.simulation') }}
      </h3>
      <p>{{ t('stage.recorded', { date: day(stage.recordedAt) }) }}</p>
    </header>

    <div
      class="chart"
      aria-hidden="true"
    >
      <p>{{ t('home.featured.chart') }}</p>
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        preserveAspectRatio="none"
      >
        <path :d="line" />
      </svg>
    </div>

    <ol>
      <li
        v-for="moment in moments"
        :key="moment.key"
        :class="{ alarm: moment.alarm }"
      >
        <span class="minute">{{ t('stage.incident.minute', { minute: moment.minute }) }}</span>
        <span class="mark">
          <LbIcon
            :name="moment.icon"
            :size="18"
            tone="mono"
          />
        </span>
        <span class="what">
          {{ t(`home.featured.${moment.key}`) }}
          <small v-if="moment.detail">{{ moment.detail }}</small>
        </span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.run {
  display: grid;
  gap: 20px;
  align-content: start;
  padding: clamp(20px, 2.4vw, 32px);
  color: var(--lb-night-ink);
  background: var(--lb-night);
  border-radius: 8px;
}

header {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 20px;
  align-items: baseline;
  justify-content: space-between;
}

h3 {
  font-size: 1.1rem;
  font-weight: 650;
  line-height: 1.3;
}

header p,
.chart p,
small {
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--lb-night-soft);
}

.chart {
  display: grid;
  gap: 8px;
}

.chart svg {
  display: block;
  width: 100%;
  height: clamp(56px, 6vw, 84px);
  border-bottom: 1px solid var(--lb-night-rule);
}

.chart path {
  fill: none;
  stroke: var(--lb-night-alarm);
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

ol {
  padding: 0;
  list-style: none;
}

li {
  position: relative;
  display: grid;
  grid-template-columns: 3.4rem 32px minmax(0, 1fr);
  gap: 0 12px;
  align-items: start;
  padding-bottom: 16px;
}

li:last-child {
  padding-bottom: 0;
}

/* The line that ties one moment to the next, behind their marks. */
li:not(:last-child)::before {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(3.4rem + 12px + 15px);
  width: 2px;
  content: "";
  background: var(--lb-night-rule);
}

.minute {
  font-size: 14.5px;
  font-variant-numeric: tabular-nums;
  line-height: 32px;
  color: var(--lb-night-soft);
}

.mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  color: var(--lb-night-mark);
  background: var(--lb-night);
}

.alarm .mark {
  color: var(--lb-night-alarm);
}

.what {
  padding-top: 3px;
  font-weight: 600;
  line-height: 1.4;
  text-wrap: pretty;
}

small {
  display: block;
  font-weight: 450;
}
</style>
