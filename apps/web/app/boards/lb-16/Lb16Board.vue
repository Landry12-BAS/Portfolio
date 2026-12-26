<script setup lang="ts">
// LB-16's demo, the Sketch Trainer: draw, and a small network decides while the line is still growing. When it is wrong,
// or when the visitor invents a symbol, the drawing becomes a lesson and the network is trained again from nothing, in
// this browser. Underneath, its 24 hidden units are drawn as they are, and change as it learns. Nothing here calls a
// server.
import { LbIcon } from '@lb/icons'
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { cellsOf, examplesFrom, GRID, HIDDEN, look, newNetwork, SHAPES, teach } from '#shared/labs/sketch'
import type { Drawing, Lesson, Network } from '#shared/labs/sketch'
import { useGuideHand } from '~/composables/useGuideHand'
import { nextFrame, PASSES, STARTERS_EACH, starters } from '~/composables/useSketchNetwork'
import { useLocaleCode } from '~/composables/useDatasheets'
import { squaresPath } from './squares'

/** The most kinds of drawing the network learns, and the most lessons it keeps. */
const MOST_KINDS = 8
const MOST_LESSONS = 60
/** From which share on the network is said to be sure. */
const SURE = 0.6

/** A lesson with an identity, so that the list can forget one. */
interface Kept extends Lesson {
  id: number
}

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-16', code.value)?.name ?? '')

const { drawing, drawnFor, drawOne, takeOver, clear } = useGuideHand()
const network = shallowRef<Network>()
/** A number that goes up with every pass, so that what is drawn from the weights is drawn again. */
const pass = ref(0)
const losses = ref<number[]>([])
const running = ref(false)
const trained = ref<{ drawings: number, seconds: number }>()

const symbols = ref<string[]>([])
const lessons = ref<Kept[]>([])
const newName = ref('')
let made = 0

const kinds = computed(() => [...SHAPES.map(shape => t(`shapes.${shape}`)), ...symbols.value])

/** Trains a new network from nothing on the starter drawings and the visitor's lessons, a pass a frame. */
async function train() {
  if (running.value) return
  running.value = true
  const taught = Math.max(SHAPES.length, ...lessons.value.map(lesson => lesson.kind + 1))
  const fresh = newNetwork(taught)
  const examples = [...starters(), ...examplesFrom(lessons.value, STARTERS_EACH, 3)]
  losses.value = []
  let worked = 0
  const passes = teach(fresh, examples, { passes: PASSES })
  for (;;) {
    const began = performance.now()
    const step = passes.next()
    worked += performance.now() - began
    if (step.done) break
    losses.value = [...losses.value, step.value.loss]
    network.value = fresh
    pass.value += 1
    await nextFrame()
  }
  trained.value = { drawings: examples.length, seconds: worked / 1000 }
  running.value = false
}
onMounted(async () => {
  await train()
  if (drawing.value.length === 0) await drawOne('triangle', 6)
})

const cells = computed(() => (drawing.value.flat().length < 3 ? undefined : cellsOf(drawing.value)))
const seen = computed(() => {
  // Reading the pass makes the answer follow the training too.
  if (!network.value || !cells.value || pass.value === 0) return undefined
  return look(network.value, cells.value)
})
const rows = computed(() => kinds.value.map((kind, at) => ({ key: `${at}`, name: kind, share: seen.value?.shares[at] ?? 0 })))
const said = computed(() => {
  if (!trained.value) return t('lb16.draw.waiting', { drawings: STARTERS_EACH * SHAPES.length })
  if (!seen.value) return t('lb16.draw.ready')
  const share = Math.max(...seen.value.shares)
  return t(share >= SURE ? 'lb16.draw.says' : 'lb16.draw.unsure', { name: kinds.value[seen.value.shares.indexOf(share)]! })
})
const seenPath = computed(() => (cells.value ? squaresPath([...cells.value], GRID, 1) : ''))

/** Each hidden unit as squares: what strengthens it, what weakens it, and how strongly it answers the drawing. */
const units = computed(() => {
  if (!network.value || pass.value === 0) return []
  const first = network.value.first
  const inputs = GRID * GRID
  const loudest = Math.max(...(seen.value?.hidden ?? [0]), 1e-6)
  return Array.from({ length: HIDDEN }, (_, unit) => {
    const weights = [...first.subarray(unit * inputs, (unit + 1) * inputs)]
    const strongest = Math.max(...weights.map(Math.abs), 1e-6)
    return {
      more: squaresPath(weights, GRID, strongest),
      less: squaresPath(weights.map(weight => -weight), GRID, strongest),
      answers: (seen.value?.hidden[unit] ?? 0) / loudest > 0.35,
    }
  })
})

/** Keeps the drawing as a lesson of one kind, and clears the pad for the next. */
function keep(kind: number) {
  if (!cells.value || lessons.value.length >= MOST_LESSONS) return
  made += 1
  lessons.value = [...lessons.value, { id: made, drawing: drawing.value, kind }]
  clear()
}

const trimmed = computed(() => newName.value.trim().toLocaleLowerCase(locale.value))
const taken = computed(() => kinds.value.some(kind => kind.toLocaleLowerCase(locale.value) === trimmed.value))
/** Adds a symbol of the visitor's own. */
function addSymbol() {
  if (trimmed.value === '' || taken.value || kinds.value.length >= MOST_KINDS) return
  symbols.value = [...symbols.value, newName.value.trim()]
  newName.value = ''
}

/** Lines of a drawing as an SVG path in a square of 100. */
function pathOf(lines: Drawing): string {
  return lines.map(line => line.map((point, at) => `${at === 0 ? 'M' : 'L'}${(point.x * 100).toFixed(1)} ${(point.y * 100).toFixed(1)}`).join('')).join('')
}

const untaught = computed(() => symbols.value.filter((_, at) => SHAPES.length + at >= (network.value?.kinds ?? 0)))
const tenths = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
</script>

<template>
  <LabBench :name="name">
    <div class="bench-split easel">
      <div class="bench-part">
        <h2>{{ t('lb16.draw.title') }}</h2>
        <div class="pad">
          <LabSketchPad
            v-model="drawing"
            :fresh="drawnFor"
            :label="t('lb16.draw.pad')"
            @begin="takeOver"
          />
          <p
            v-if="drawing.length === 0 || drawnFor"
            class="hint"
            aria-hidden="true"
          >
            {{ t('lb16.draw.hint') }}
          </p>
        </div>
        <div class="bench-row">
          <button
            type="button"
            class="lb-button lb-button--plain"
            @click="drawOne()"
          >
            {{ t('lb16.draw.example') }}
          </button>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="drawing.length === 0"
            @click="clear"
          >
            {{ t('lb16.draw.clear') }}
          </button>
        </div>
      </div>

      <div class="bench-side">
        <p
          class="said"
          role="status"
          data-testid="sketch-said"
        >
          {{ said }}
        </p>
        <LabShareBars :rows="rows" />
        <figure class="seen">
          <svg
            :viewBox="`0 0 ${GRID} ${GRID}`"
            aria-hidden="true"
          ><path :d="seenPath" /></svg>
          <figcaption>{{ t('lb16.draw.seen') }}</figcaption>
        </figure>
      </div>
    </div>

    <div class="bench-halves bench-ruled">
      <div class="bench-part">
        <h2>{{ t('lb16.teach.title') }}</h2>
        <p>{{ t('lb16.teach.text') }}</p>
        <form
          class="bench-field"
          @submit.prevent="addSymbol"
        >
          <label for="lb16-name">{{ t('lb16.teach.name') }}</label>
          <div class="add">
            <input
              id="lb16-name"
              v-model="newName"
              class="bench-input"
              type="text"
              maxlength="24"
              autocomplete="off"
              :placeholder="t('lb16.teach.placeholder')"
              :disabled="kinds.length >= MOST_KINDS"
            >
            <button
              type="submit"
              class="lb-button lb-button--plain"
              :disabled="trimmed === '' || taken || kinds.length >= MOST_KINDS"
            >
              {{ t('lb16.teach.add') }}
            </button>
          </div>
          <p
            class="bench-hint"
            role="status"
          >
            {{ kinds.length >= MOST_KINDS ? t('lb16.teach.full') : taken ? t('lb16.teach.taken') : '' }}
          </p>
        </form>
        <div class="bench-field">
          <span
            id="lb16-save"
            class="bench-name"
          >{{ t('lb16.teach.save') }}</span>
          <div
            class="bench-row"
            role="group"
            aria-labelledby="lb16-save"
          >
            <button
              v-for="(kind, at) in kinds"
              :key="kind"
              type="button"
              class="lb-button lb-button--plain kind"
              :disabled="!cells || lessons.length >= MOST_LESSONS"
              @click="keep(at)"
            >
              {{ kind }}
            </button>
          </div>
        </div>
      </div>

      <div class="bench-part">
        <h2>{{ t('lb16.teach.lessons') }}</h2>
        <p v-if="lessons.length === 0">
          {{ t('lb16.teach.none') }}
        </p>
        <ul
          v-else
          class="lessons"
        >
          <li
            v-for="lesson in lessons"
            :key="lesson.id"
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
            ><path :d="pathOf(lesson.drawing)" /></svg>
            <span>{{ kinds[lesson.kind] }}</span>
            <button
              type="button"
              :aria-label="t('lb16.teach.remove', { name: kinds[lesson.kind]! })"
              @click="lessons = lessons.filter(item => item.id !== lesson.id)"
            >
              <LbIcon
                name="close"
                :size="16"
                tone="mono"
              />
            </button>
          </li>
        </ul>
        <LabLossCurve
          class="curve"
          :losses="losses"
          :passes="PASSES"
          :label="t('lb16.teach.chart')"
        />
        <div class="bench-row">
          <button
            type="button"
            class="lb-button"
            :disabled="running || lessons.length === 0"
            @click="train"
          >
            {{ running ? t('lb16.teach.running', { pass: losses.length, passes: PASSES }) : t('lb16.teach.train') }}
          </button>
          <p role="status">
            {{ trained && !running ? t('lb16.teach.trained', { drawings: trained.drawings, seconds: tenths.format(Math.max(0.1, trained.seconds)) }) : '' }}
          </p>
        </div>
        <p
          v-for="symbol in untaught"
          :key="symbol"
          class="bench-hint"
        >
          {{ t('lb16.teach.untaught', { name: symbol }) }}
        </p>
      </div>
    </div>

    <div class="bench-part bench-ruled">
      <h2>{{ t('lb16.inside.title') }}</h2>
      <p>{{ t('lb16.inside.text') }}</p>
      <div class="units">
        <svg
          v-for="(unit, at) in units"
          :key="at"
          :viewBox="`0 0 ${GRID} ${GRID}`"
          :class="{ answers: unit.answers }"
          role="img"
          :aria-label="t('lb16.inside.label', { unit: at + 1 })"
        >
          <path
            class="more"
            :d="unit.more"
          />
          <path
            class="less"
            :d="unit.less"
          />
        </svg>
      </div>
    </div>
  </LabBench>
</template>

<style scoped>
/* A square pad needs a column about as wide as it is tall. */
.easel {
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
}

.pad {
  position: relative;
  border: 2px solid var(--lb-ink);
}

.hint {
  position: absolute;
  inset: auto 16px 14px;
  font-size: 15px;
  color: var(--lb-graphite);
  pointer-events: none;
}

.said {
  min-height: 2.6em;
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.3;
}

.seen {
  display: grid;
  gap: 8px;
}

.seen svg {
  width: 100%;
  max-width: 15rem;
  background: var(--lb-sheet);
}

.seen path {
  fill: var(--lb-ink);
}

.seen figcaption {
  font-size: 14.5px;
}

.add {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
}

.kind::first-letter {
  text-transform: uppercase;
}

.lessons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 10px;
  padding: 0;
  list-style: none;
}

.lessons li {
  position: relative;
  padding: 8px;
  font-size: 14.5px;
  text-align: center;
  background: var(--p-tint);
}

.lessons svg {
  display: block;
  width: 100%;
}

.lessons path {
  fill: none;
  stroke: var(--lb-ink);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.lessons button {
  position: absolute;
  inset: 0 0 auto auto;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  color: var(--lb-ink);
  cursor: pointer;
  background: transparent;
  border: 0;
}

.lessons button:hover {
  background: var(--lb-sheet);
}

.lessons button :deep(path) {
  stroke-width: inherit;
}

.curve {
  --chart-height: 150px;
}

.units {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 10px;
}

.units svg {
  display: block;
  width: 100%;
  background: var(--p-tint);
  outline: 3px solid transparent;
}

.units .answers {
  outline-color: var(--lb-ink);
}

.more {
  fill: var(--lb-ink);
}

.less {
  fill: var(--lb-series-2);
}

@media (max-width: 900px) {
  .easel {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 1000px) {
  .units {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .units {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
