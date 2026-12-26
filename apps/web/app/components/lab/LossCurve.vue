<script setup lang="ts">
// <LabLossCurve>: how wrong a model is after each pass over its examples, as a falling line. The line grows as the
// passes come in. It draws in the ink of whatever it stands on.
import { computed } from 'vue'

const props = defineProps<{
  losses: readonly number[]
  /** How many passes there will be, so the line knows how wide to grow. */
  passes: number
  /** What the chart shows, in words. */
  label: string
}>()

const WIDTH = 600
const HEIGHT = 200

const points = computed(() => {
  const highest = Math.max(...props.losses, 0.001) * 1.05
  return props.losses.map((loss, at) => [(at / Math.max(1, props.passes - 1)) * WIDTH, HEIGHT - (loss / highest) * HEIGHT] as const)
})
const line = computed(() => points.value.map(([x, y], at) => `${at === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''))
const area = computed(() => (points.value.length > 1 ? `${line.value}L${points.value.at(-1)![0].toFixed(1)} ${HEIGHT}L0 ${HEIGHT}Z` : ''))
</script>

<template>
  <svg
    class="curve"
    :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
    preserveAspectRatio="none"
    role="img"
    :aria-label="label"
  >
    <path
      class="area"
      :d="area"
    />
    <path
      class="line"
      :d="line"
    />
  </svg>
</template>

<style scoped>
.curve {
  display: block;
  width: 100%;
  height: var(--chart-height, 200px);
  border-bottom: 2px solid currentColor;
}

.area {
  fill: currentColor;
  fill-opacity: 0.14;
}

.line {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
</style>
