<script setup lang="ts">
// <BoardSamplePicker>: the curated samples a demo opens on, as a group of radio buttons so the
// keyboard works the way it does everywhere (arrow keys move, space chooses). Choosing a sample
// starts nothing by itself; the board has its own button for that, so moving through the list
// with the arrow keys never spends anything. Each sample says whether a recording of it exists:
// a recorded sample can be replayed free, and one without says the run would be live. A card is
// kept short (its name, its language, its recording); what the sample shows and what it says are
// read out as the radio button's description, and the board shows them in full for the chosen one.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import type { PickerSample } from '~/board-kit/samples'

const props = defineProps<{
  samples: readonly PickerSample[]
  /** The IDs of the samples that have a recording, or undefined while that is not known yet. */
  recorded: readonly string[] | undefined
  /** Names the group for assistive tech. */
  legend: string
}>()

const selected = defineModel<string | undefined>({ required: true })

const { t } = useI18n()
const recordedIds = computed(() => new Set(props.recorded ?? []))

/** Says whether a sample has a recording, has none, or it is not known yet. */
function recordingState(id: string): 'yes' | 'no' | 'unknown' {
  if (props.recorded === undefined) return 'unknown'
  return recordedIds.value.has(id) ? 'yes' : 'no'
}
</script>

<template>
  <fieldset
    class="picker"
    data-testid="sample-picker"
  >
    <legend class="lb-label">
      {{ legend }}
    </legend>
    <div class="grid">
      <div
        v-for="sample in samples"
        :key="sample.id"
        class="card"
        :class="{ chosen: selected === sample.id }"
      >
        <label class="choice">
          <input
            v-model="selected"
            type="radio"
            name="sample"
            class="radio"
            :value="sample.id"
            :aria-describedby="`sample-${sample.id}-about`"
          >
          <span class="head">
            <span class="title">{{ sample.title }}</span>
            <span class="lang">{{ sample.language.toUpperCase() }}</span>
          </span>
          <span
            class="state"
            :data-recording="recordingState(sample.id)"
          >{{ t(`board.samples.recording.${recordingState(sample.id)}`) }}</span>
        </label>
        <span
          :id="`sample-${sample.id}-about`"
          class="lb-sr-only"
        >{{ sample.note }} {{ sample.excerpt }}</span>
      </div>
    </div>
  </fieldset>
</template>

<style scoped>
.picker {
  min-width: 0;
  padding: 0;
  margin: 0;
  border: 0;
}

.picker legend {
  padding: 0;
  margin-bottom: 8px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.card {
  background: var(--lb-sheet);
  border: 1.5px solid var(--lb-rule);
}

.card:hover {
  border-color: var(--lb-ink);
}

.card.chosen {
  border-color: var(--lb-board-mark);
  background: var(--lb-board-tint);
}

.card:has(.radio:focus-visible) {
  outline: 2px solid var(--lb-signal);
  outline-offset: 2px;
}

.choice {
  position: relative;
  display: grid;
  gap: 3px;
  padding: 8px 10px 8px 34px;
  cursor: pointer;
}

/* The dot is 16 pixels wide and the target 24, so it stays easy to hit at the edge of the toolbar. */
.radio {
  position: absolute;
  top: 6px;
  left: 7px;
  display: grid;
  place-content: center;
  width: 24px;
  height: 24px;
  margin: 0;
  appearance: none;
  cursor: pointer;
}

.radio::before {
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  content: "";
  border: 1.5px solid var(--lb-graphite);
  border-radius: 50%;
}

.radio:checked::before {
  border: 5px solid var(--lb-board-mark);
}

.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.title {
  font-size: 14px;
  font-weight: 700;
}

.lang {
  font-size: 13.5px;
  color: var(--lb-graphite);
}

.state {
  font-size: 13.5px;
}

.state[data-recording="no"] {
  color: var(--lb-graphite);
}
</style>
