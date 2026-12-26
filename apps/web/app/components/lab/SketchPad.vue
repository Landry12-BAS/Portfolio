<script setup lang="ts">
// <LabSketchPad>: a square to draw in with a finger, a pen or a mouse. The lines are kept as points from 0 to 1, the
// form the Sketch Trainer's network reads, and drawn as SVG, so they are sharp at any size. Drawing needs a pointer;
// whoever uses the pad offers a button beside it that draws an example, for everyone else.
import { computed } from 'vue'
import type { Drawing } from '#shared/labs/sketch'

const props = defineProps<{
  /** What the area is for, in words. */
  label: string
  /** Whether the visitor's next line starts a new drawing instead of joining the one on the pad. */
  fresh?: boolean
}>()

const emit = defineEmits<{
  /** The visitor put the pen down. */
  begin: []
  /** A line was finished: the finger or the button came up. */
  done: []
}>()

/** The drawing so far, two-way bound. */
const drawing = defineModel<Drawing>({ required: true })

/** The most points a drawing keeps: far more than any shape needs, and few enough to read at every move. */
const MOST_POINTS = 1500
let drawingWith: number | undefined

const lines = computed(() => drawing.value.map(line => line.map((point, at) => `${at === 0 ? 'M' : 'L'}${(point.x * 100).toFixed(1)} ${(point.y * 100).toFixed(1)}`).join('') + (line.length === 1 ? 'h0.01' : '')))

/** Where a pointer is over the pad, from 0 to 1 each way. */
function placeOf(event: PointerEvent) {
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  return { x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)), y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) }
}

/** Starts a line. */
function start(event: PointerEvent) {
  if (event.button !== 0 || drawing.value.flat().length > MOST_POINTS) return
  ;(event.currentTarget as SVGElement).setPointerCapture(event.pointerId)
  drawingWith = event.pointerId
  drawing.value = [...(props.fresh ? [] : drawing.value), [placeOf(event)]]
  emit('begin')
}

/** Carries the line on to where the pointer is now, unless it has hardly moved. */
function move(event: PointerEvent) {
  if (event.pointerId !== drawingWith) return
  const line = drawing.value.at(-1)
  const before = line?.at(-1)
  if (!line || !before) return
  const place = placeOf(event)
  if (Math.hypot(place.x - before.x, place.y - before.y) < 0.008) return
  drawing.value = [...drawing.value.slice(0, -1), [...line, place]]
}

/** Ends the line. */
function finish(event: PointerEvent) {
  if (event.pointerId !== drawingWith) return
  drawingWith = undefined
  emit('done')
}
</script>

<template>
  <svg
    class="pad"
    viewBox="0 0 100 100"
    role="img"
    :aria-label="label"
    @pointerdown="start"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="finish"
  >
    <rect
      width="100"
      height="100"
      class="ground"
    />
    <path
      v-for="(line, at) in lines"
      :key="at"
      class="stroke"
      :d="line"
    />
  </svg>
</template>

<style scoped>
.pad {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  cursor: crosshair;
  touch-action: none;
}

.ground {
  fill: var(--lb-sheet);
}

.stroke {
  fill: none;
  stroke: var(--lb-ink);
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
