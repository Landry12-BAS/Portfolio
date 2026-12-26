<script setup lang="ts">
// <LabRouteMap>: a day's deliveries as a map: the depot, the stops, and each van's round as one line. The map is an
// invented town, so it has no streets, only a river and a grid to judge distances by. The rounds take the chart
// colours in their fixed order and are numbered at their first stop, so no van is told apart by colour alone.
import { computed } from 'vue'
import { DEPOT, MAP } from '#shared/labs/route'
import type { Plan, Stop } from '#shared/labs/route'

const props = defineProps<{
  stops: readonly Stop[]
  plan: Plan
  /** What the map shows, in words. */
  label: string
  /** The stop to ring, as its place in the list. */
  chosen?: number
  /** Whether pressing the map adds a stop there. */
  editable?: boolean
}>()

const emit = defineEmits<{
  /** The map was pressed, at a place in kilometres. */
  add: [place: { x: number, y: number }]
}>()

/** How close to the edge a new stop may stand, in kilometres, so that its dot is whole. */
const EDGE = 1.5

/** Reads where on the map the visitor pressed. The list beside the map adds a stop without a pointer. */
function press(event: MouseEvent) {
  if (!props.editable) return
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  emit('add', {
    x: Math.max(EDGE, Math.min(MAP.width - EDGE, ((event.clientX - box.left) / box.width) * MAP.width)),
    y: Math.max(EDGE, Math.min(MAP.height - EDGE, ((event.clientY - box.top) / box.height) * MAP.height)),
  })
}

/** A round as a line: from the depot through its stops and back. */
function lineOf(round: readonly number[]): string {
  const points = round.map(index => `${props.stops[index]!.x} ${props.stops[index]!.y}`)
  return `M${DEPOT.x} ${DEPOT.y}L${points.join('L')}Z`
}

const rounds = computed(() => props.plan.flatMap((round, van) => (round.length > 0 ? [{ van, line: lineOf(round), first: props.stops[round[0]!]! }] : [])))
</script>

<template>
  <!-- Pressing the map is a shortcut: the list beside it adds the same stop with the keyboard. -->
  <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
  <svg
    class="map"
    :class="{ editable }"
    :viewBox="`0 0 ${MAP.width} ${MAP.height}`"
    role="img"
    :aria-label="label"
    @click="press"
  >
    <g class="grid">
      <path
        v-for="column in 11"
        :key="`c${column}`"
        :d="`M${column * 5} 0V${MAP.height}`"
      />
      <path
        v-for="row in 7"
        :key="`r${row}`"
        :d="`M0 ${row * 5}H${MAP.width}`"
      />
    </g>
    <path
      class="river"
      d="M0 27C9 24 13 30 22 27S34 15 43 13S55 7 60 8"
    />
    <path
      v-for="round in rounds"
      :key="round.van"
      class="round"
      :d="round.line"
      :style="{ stroke: `var(--lb-series-${round.van + 1})` }"
    />
    <circle
      v-for="(stop, index) in stops"
      :key="stop.name"
      class="stop"
      :class="{ chosen: chosen === index }"
      :cx="stop.x"
      :cy="stop.y"
      :r="0.42 + stop.crates * 0.09"
    />
    <g
      v-for="round in rounds"
      :key="`n${round.van}`"
    >
      <circle
        class="number-disc"
        :cx="round.first.x"
        :cy="round.first.y"
        r="1.25"
        :style="{ stroke: `var(--lb-series-${round.van + 1})` }"
      />
      <text
        class="number"
        :x="round.first.x"
        :y="round.first.y + 0.58"
      >{{ round.van + 1 }}</text>
    </g>
    <rect
      class="depot"
      :x="DEPOT.x - 1.1"
      :y="DEPOT.y - 1.1"
      width="2.2"
      height="2.2"
    />
  </svg>
</template>

<style scoped>
.map {
  display: block;
  width: 100%;
  background: var(--lb-sheet);
}

.editable {
  cursor: crosshair;
}

.grid {
  fill: none;
  stroke: var(--lb-shade);
  stroke-width: 0.12;
}

.river {
  fill: none;
  stroke: var(--lb-shade);
  stroke-width: 2;
}

.round {
  fill: none;
  stroke-width: 0.42;
  stroke-linejoin: round;
}

.stop {
  fill: var(--lb-ink);
  stroke: var(--lb-sheet);
  stroke-width: 0.24;
}

.chosen {
  stroke: var(--lb-signal);
  stroke-width: 0.6;
}

.depot {
  fill: var(--lb-ink);
  stroke: var(--lb-sheet);
  stroke-width: 0.3;
}

.number-disc {
  fill: var(--lb-sheet);
  stroke-width: 0.4;
}

.number {
  font-size: 1.6px;
  font-weight: 750;
  text-anchor: middle;
  fill: var(--lb-ink);
}
</style>
