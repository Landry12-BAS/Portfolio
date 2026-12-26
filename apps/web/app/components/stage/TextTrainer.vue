<script setup lang="ts">
// <StageTextTrainer>: LB-14 at a glance: the very model that answers the field at the top of the home page, with the
// curve of the training it just went through in this browser, its score on sentences it had not seen, and one it
// still gets wrong.
import { LABELS } from '#shared/router/examples'
import { sharesOf, featuresOf, TRAINING } from '#shared/router/model'
import { samplesFor, useFinder } from '~/composables/useFinder'

const { t, locale } = useI18n()
const projects = useDatasheets()
const { finder, start } = useFinder()
onMounted(start)

/** The name of a label's project. */
function nameOf(row: number): string {
  return projects.value.find(project => project.slug === LABELS[row])?.name ?? ''
}

// One of the model's own mistakes, in the visitor's language where there is one.
const missed = computed(() => {
  const model = finder.value?.model
  if (!model) return undefined
  const wrong = samplesFor('test').flatMap((sample) => {
    const shares = sharesOf(model, featuresOf(sample.text))
    const guess = shares.indexOf(Math.max(...shares))
    return guess === sample.label ? [] : [{ text: sample.text, guess: nameOf(guess), truth: nameOf(sample.label) }]
  })
  const czech = (text: string) => /[ěščřžýáíéúůďťň]/i.test(text)
  return wrong.find(item => czech(item.text) === (locale.value === 'cs')) ?? wrong[0]
})
</script>

<template>
  <figure class="trainer">
    <div class="curve">
      <p>{{ t('stage.trainer.chart') }}</p>
      <LabLossCurve
        :losses="finder?.losses ?? []"
        :passes="TRAINING.epochs"
        :label="t('stage.trainer.chart')"
      />
      <div
        class="ends"
        aria-hidden="true"
      >
        <span>{{ t('stage.trainer.start') }}</span>
        <span>{{ t('stage.trainer.end', { passes: TRAINING.epochs }) }}</span>
      </div>
    </div>
    <figcaption>
      <p class="score lb-display">
        {{ finder ? t('stage.trainer.score', { right: finder.right, total: finder.total }) : t('stage.trainer.waiting') }}
      </p>
    </figcaption>
    <div
      v-if="missed"
      class="missed lb-paper"
    >
      <p class="lb-label">
        {{ t('stage.trainer.missed') }}
      </p>
      <p class="sentence">
        {{ missed.text }}
      </p>
      <p>{{ t('stage.trainer.says', { guess: missed.guess, truth: missed.truth }) }}</p>
    </div>
  </figure>
</template>

<style scoped>
.trainer {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 20px 32px;
  align-items: end;
}

.curve {
  --chart-height: clamp(200px, 22vw, 320px);

  grid-row: span 2;
}

.ends {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  font-size: 14.5px;
}

.score {
  font-size: clamp(1.4rem, 1.9vw, 1.8rem);
}

/* The space the card takes is kept while the model trains, so nothing moves when it arrives. */
.missed {
  display: grid;
  gap: 4px;
  min-height: 9.5rem;
  align-content: start;
}

.sentence {
  font-size: 1.2rem;
  font-weight: 650;
  line-height: 1.3;
}

@media (max-width: 760px) {
  .trainer {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
