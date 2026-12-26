<script setup lang="ts">
// <StageSketch>: LB-16 at a glance, and for real: a place to draw, and a small network, trained in this browser, that
// makes up its mind while the visitor draws.
import { cellsOf, look, SHAPES } from '#shared/labs/sketch'

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const { drawing, drawnFor, drawOne, takeOver, clear } = useGuideHand()
const { network, prepare } = useSketchNetwork()
// Once the stage is on screen the network learns, and a hand draws a first shape for it.
useOnceVisible(root, async () => {
  await prepare()
  if (drawing.value.length === 0) await drawOne('triangle', 6)
})

const shares = computed(() => {
  if (!network.value || drawing.value.flat().length < 3) return undefined
  return look(network.value, cellsOf(drawing.value)).shares
})
const rows = computed(() => SHAPES.map((shape, kind) => ({ key: shape, name: t(`shapes.${shape}`), share: shares.value?.[kind] ?? 0 })))
const said = computed(() => {
  if (!shares.value) return t('stage.sketch.waiting')
  const share = Math.max(...shares.value)
  return t('stage.sketch.says', { shape: t(`shapes.${SHAPES[shares.value.indexOf(share)]!}`), share: Math.round(share * 100) })
})
</script>

<template>
  <figure
    ref="root"
    class="sketch"
  >
    <div class="pad">
      <LabSketchPad
        v-model="drawing"
        :fresh="drawnFor"
        :label="t('stage.sketch.canvas')"
        @begin="takeOver"
      />
      <p
        v-if="drawing.length === 0 || drawnFor"
        class="hint"
        aria-hidden="true"
      >
        {{ t('stage.sketch.draw') }}
      </p>
    </div>
    <figcaption>
      <p
        class="said"
        role="status"
      >
        {{ said }}
      </p>
      <LabShareBars :rows="rows" />
      <div class="buttons">
        <button
          type="button"
          class="lb-button lb-button--plain"
          @click="drawOne()"
        >
          {{ t('stage.sketch.example') }}
        </button>
        <button
          type="button"
          class="lb-button lb-button--plain"
          :disabled="drawing.length === 0"
          @click="clear"
        >
          {{ t('stage.sketch.clear') }}
        </button>
      </div>
    </figcaption>
  </figure>
</template>

<style scoped>
.sketch {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.pad {
  position: relative;
}

.hint {
  position: absolute;
  inset: auto 16px 14px;
  font-size: 15px;
  color: var(--lb-graphite);
  pointer-events: none;
}

figcaption {
  display: grid;
  gap: 16px;
}

.said {
  min-height: 2.6em;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.lb-button:disabled {
  color: var(--p-soft);
  border-color: currentColor;
}

@media (max-width: 520px) {
  .sketch {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
