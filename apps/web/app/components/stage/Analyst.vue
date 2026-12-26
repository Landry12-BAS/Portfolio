<script setup lang="ts">
// <StageAnalyst>: LB-05 at a glance, from its recorded run: the question somebody typed, and the twelve months the
// written query brought back, as columns that stand on the floor of the panel. The columns are a list with every
// month's value in words, so the figure reads without the drawing.
import { ANALYST_STAGE } from '#shared/data/stages'

const { t, locale } = useI18n()
const { day } = useDatasheetFormat()
const stage = ANALYST_STAGE
const highest = Math.max(...stage.months)

const pointed = ref<number>()
// The last month stands out until the visitor points at another.
const shown = computed(() => pointed.value ?? stage.months.length - 1)

const months = computed(() => {
  const long = new Intl.DateTimeFormat(locale.value, { month: 'long', timeZone: 'UTC' })
  const short = new Intl.DateTimeFormat(locale.value, { month: 'narrow', timeZone: 'UTC' })
  const value = new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return stage.months.map((czk, month) => {
    const date = new Date(Date.UTC(2026, month, 1))
    return { name: long.format(date), letter: locale.value === 'cs' ? String(month + 1) : short.format(date), value: value.format(czk / 1_000_000), height: (czk / highest) * 100 }
  })
})
const seconds = computed(() => new Intl.NumberFormat(locale.value).format(stage.seconds))
</script>

<template>
  <figure class="analyst">
    <div class="asked lb-paper">
      <p class="lb-label">
        {{ t('stage.analyst.question') }}
      </p>
      <p
        class="question"
        lang="en"
      >
        {{ stage.question }}
      </p>
    </div>
    <figcaption>
      <span>{{ t('stage.analyst.chart') }}</span>
      <span>{{ t('stage.analyst.answer', { seconds }) }}. {{ t('stage.recorded', { date: day(stage.recordedAt) }) }}.</span>
    </figcaption>
    <ol
      class="bars"
      @pointerleave="pointed = undefined"
    >
      <li
        v-for="(month, index) in months"
        :key="month.name"
        :class="{ shown: shown === index }"
        @pointerenter="pointed = index"
      >
        <span class="lb-sr-only">{{ t('stage.analyst.month', { month: month.name, value: month.value }) }}</span>
        <span
          class="bar"
          aria-hidden="true"
          :style="{ 'height': `${month.height}%`, '--i': index }"
        >
          <span class="value">{{ month.value }}</span>
        </span>
        <span
          class="letter"
          aria-hidden="true"
        >{{ month.letter }}</span>
      </li>
    </ol>
  </figure>
</template>

<style scoped>
.analyst {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  gap: 16px;
  height: 100%;
}

.asked {
  display: grid;
  gap: 4px;
  justify-self: start;
}

.question {
  font-size: 1.3rem;
  font-weight: 650;
  line-height: 1.25;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 24px;
  justify-content: space-between;
  font-size: 14.5px;
}

.bars {
  display: flex;
  gap: 3px;
  min-height: 260px;
  padding: 34px 0 0;
  list-style: none;
}

.bars li {
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  justify-content: flex-end;
  min-width: 0;
}

.bar {
  position: relative;
  display: block;
  background: var(--p-ink);
  opacity: 0.86;
  transform-origin: bottom;
}

.shown .bar {
  opacity: 1;
}

.value {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  visibility: hidden;
  transform: translateX(-50%);
}

.bars li:last-child .value {
  right: 0;
  left: auto;
  transform: none;
}

.shown .value {
  visibility: visible;
}

.letter {
  padding: 7px 0 12px;
  font-size: 14px;
  font-weight: 550;
  text-align: center;
}
</style>
