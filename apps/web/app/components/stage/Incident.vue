<script setup lang="ts">
// <StageIncident>: LB-06 at a glance, from its recorded run: the share of failed requests in each minute of a slow
// payment provider, with the four moments that matter, and what the agents worked out. Moving over the chart reads
// off a minute. The moments are also a list in words under the drawing's edge, in order.
import { INCIDENT_STAGE } from '#shared/data/stages'

const { t, locale } = useI18n()
const { day } = useDatasheetFormat()
const stage = INCIDENT_STAGE

const WIDTH = 660
const HEIGHT = 210
const last = stage.errorRates.length - 1
const highest = 0.085

/** Where a minute stands across the drawing. */
const x = (minute: number) => (minute / last) * WIDTH
/** Where a share of failed requests stands down the drawing. */
const y = (rate: number) => HEIGHT - (rate / highest) * HEIGHT

const line = stage.errorRates.map((rate, minute) => `${minute === 0 ? 'M' : 'L'}${x(minute).toFixed(1)} ${y(rate).toFixed(1)}`).join('')
const area = `${line}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`
const moments = computed(() => (['fault', 'alert', 'approved', 'recovered'] as const).map(key => ({ key, minute: stage[key], text: t(`stage.incident.${key}`) })))

const pointed = ref<number>()
const percent = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
const reading = computed(() => (pointed.value === undefined ? undefined : t('stage.incident.reading', { minute: pointed.value, value: percent.value.format((stage.errorRates[pointed.value] ?? 0) * 100) })))

/** Reads off the minute under the pointer. */
function point(event: PointerEvent) {
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  pointed.value = Math.max(0, Math.min(last, Math.round(((event.clientX - box.left) / box.width) * last)))
}
</script>

<template>
  <figure class="incident">
    <figcaption>
      <span>{{ t('stage.incident.chart') }}</span>
      <span class="reading">{{ reading ?? t('stage.recorded', { date: day(stage.recordedAt) }) }}</span>
    </figcaption>
    <div class="chart">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        preserveAspectRatio="none"
        aria-hidden="true"
        @pointermove="point"
        @pointerleave="pointed = undefined"
      >
        <rect
          :width="WIDTH"
          :height="HEIGHT"
          fill="transparent"
        />
        <path
          :d="area"
          class="area"
        />
        <path
          :d="line"
          class="line"
        />
        <line
          v-for="moment in moments.filter(item => item.minute < last)"
          :key="moment.key"
          :x1="x(moment.minute)"
          :x2="x(moment.minute)"
          y1="0"
          :y2="HEIGHT"
          class="moment"
        />
        <line
          v-if="pointed !== undefined"
          :x1="x(pointed)"
          :x2="x(pointed)"
          y1="0"
          :y2="HEIGHT"
          class="cross"
        />
      </svg>
    </div>
    <ol class="moments">
      <li
        v-for="moment in moments"
        :key="moment.key"
      >
        <span class="minute">{{ t('stage.incident.minute', { minute: moment.minute }) }}</span>
        {{ moment.text }}
      </li>
    </ol>
    <div class="cause lb-paper">
      <p class="lb-label">
        {{ t('stage.incident.cause') }}, {{ t('stage.incident.sure', { share: Math.round(stage.confidence * 100) }) }}
      </p>
      <p lang="en">
        {{ stage.cause }}
      </p>
    </div>
  </figure>
</template>

<style scoped>
.incident {
  display: grid;
  gap: 14px;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 24px;
  justify-content: space-between;
  font-size: 14.5px;
}

.reading {
  font-variant-numeric: tabular-nums;
}

.chart {
  margin-inline: calc(var(--bleed-start, 0px) * -1) calc(var(--bleed-end, 0px) * -1);
  border-bottom: 2px solid var(--p-ink);
}

svg {
  display: block;
  width: 100%;
  height: clamp(170px, 20vw, 250px);
  touch-action: pan-y;
}

.area {
  fill: var(--p-ink);
  fill-opacity: 0.14;
}

.line {
  fill: none;
  stroke: var(--p-ink);
  stroke-width: 2.5;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.moment,
.cross {
  stroke: var(--p-ink);
  stroke-width: 1;
  stroke-dasharray: 3 4;
  vector-effect: non-scaling-stroke;
}

.cross {
  stroke-width: 2;
  stroke-dasharray: none;
}

.moments {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 14px;
  padding: 0;
  font-size: 15px;
  line-height: 1.3;
  list-style: none;
}

.minute {
  display: block;
  font-size: 1.35rem;
  font-weight: 750;
  font-stretch: 75%;
}

.cause {
  display: grid;
  gap: 4px;
  font-size: 16px;
}

@media (max-width: 520px) {
  .moments {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
