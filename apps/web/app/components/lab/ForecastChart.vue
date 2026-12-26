<script setup lang="ts">
// <LabForecastChart>: a series of daily sales with its forecast: what was sold as a line, the forecast as a dashed
// line, and the range eight futures in ten fall in as a band. Moving over it, or the arrow keys once it has the
// focus, reads off a day. It draws in the ink of whatever it stands on.
import { computed } from 'vue'
import type { ForecastDay } from '#shared/labs/forecast'

const props = withDefaults(defineProps<{
  /** What was sold each day, oldest first. */
  sales: readonly number[]
  /** The days ahead. */
  ahead: readonly ForecastDay[]
  /** What the chart shows, in words. */
  label: string
  /** Whether the reader can step through its days. */
  readable?: boolean
  /** The forecast made for the days already sold, when the check is shown. */
  checked?: readonly number[]
}>(), {
  readable: false,
  checked: () => [],
})

/** The day the visitor points at, counted from the first day drawn; undefined when none. */
const pointed = defineModel<number>('pointed')

const WIDTH = 900
const HEIGHT = 300

const total = computed(() => props.sales.length + props.ahead.length)
const highest = computed(() => Math.max(1, ...props.sales, ...props.ahead.map(day => day.high)) * 1.06)

/** Where a day stands across the drawing. */
const x = (day: number) => (day / Math.max(1, total.value - 1)) * WIDTH
/** Where a number of units stands down the drawing. */
const y = (units: number) => HEIGHT - (units / highest.value) * HEIGHT

/** Joins points into a line. */
function lineThrough(points: readonly (readonly [number, number])[]): string {
  return points.map(([day, units], at) => `${at === 0 ? 'M' : 'L'}${x(day).toFixed(1)} ${y(units).toFixed(1)}`).join('')
}

const first = computed(() => props.sales.length)
const sold = computed(() => lineThrough(props.sales.map((units, day) => [day, units] as const)))
const middle = computed(() => lineThrough([[first.value - 1, props.sales.at(-1) ?? 0] as const, ...props.ahead.map((day, at) => [first.value + at, day.middle] as const)]))
const range = computed(() => {
  const top = props.ahead.map((day, at) => [first.value + at, day.high] as const)
  const bottom = props.ahead.map((day, at) => [first.value + at, day.low] as const).reverse()
  return `${lineThrough([...top, ...bottom])}Z`
})
const check = computed(() => lineThrough(props.checked.map((units, at) => [props.sales.length - props.checked.length + at, units] as const)))

/** Points at the day under the pointer. */
function point(event: PointerEvent) {
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  pointed.value = Math.max(0, Math.min(total.value - 1, Math.round(((event.clientX - box.left) / box.width) * (total.value - 1))))
}
</script>

<template>
  <svg
    class="chart"
    :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
    preserveAspectRatio="none"
    role="img"
    :aria-label="label"
    @pointermove="readable && point($event)"
    @pointerleave="pointed = undefined"
  >
    <rect
      :width="WIDTH"
      :height="HEIGHT"
      fill="transparent"
    />
    <path
      class="range"
      :d="range"
    />
    <path
      class="today"
      :d="`M${x(first - 0.5)} 0V${HEIGHT}`"
    />
    <path
      class="sold"
      :d="sold"
    />
    <path
      v-if="checked.length > 0"
      class="check"
      :d="check"
    />
    <path
      class="middle"
      :d="middle"
    />
    <path
      v-if="pointed !== undefined"
      class="cross"
      :d="`M${x(pointed)} 0V${HEIGHT}`"
    />
  </svg>
</template>

<style scoped>
.chart {
  display: block;
  width: 100%;
  height: var(--chart-height, 260px);
  touch-action: pan-y;
}

.chart path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.chart .range {
  stroke: none;
  fill: currentColor;
  fill-opacity: 0.18;
}

.chart .middle {
  stroke-width: 2.5;
  stroke-dasharray: 7 5;
}

.chart .check {
  stroke: var(--lb-series-2);
  stroke-width: 2.5;
  stroke-dasharray: 7 5;
}

.chart .today {
  stroke-width: 1;
}

.chart .cross {
  stroke-width: 1.5;
}
</style>
