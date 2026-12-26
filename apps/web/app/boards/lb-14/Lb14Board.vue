<script setup lang="ts">
// LB-14's demo, the Text Trainer: the model behind the field on the home page, trained in front of the visitor. Its 80
// test sentences are 80 squares that fill in as it learns. A sentence to try shows which words tipped the answer, and
// when the answer is wrong the visitor can teach it the right one and train again. Nothing here calls a server.
import { LbIcon } from '@lb/icons'
import { computed, onMounted, ref, shallowRef, triggerRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { LABELS } from '#shared/router/examples'
import { bestOf, emptyModel, featuresOf, guessOf, pushesOf, sharesOf, TRAINING, trainInSteps, wordsOf } from '#shared/router/model'
import type { RouterModel, Sample } from '#shared/router/model'
import { samplesFor } from '~/composables/useFinder'
import { nextFrame } from '~/composables/useSketchNetwork'
import { useLocaleCode } from '~/composables/useDatasheets'

/** The most lessons a visitor can add: enough to change the model, few enough to list. */
const MOST_LESSONS = 40

/** A lesson of the visitor's: a sentence and the project they say it belongs to. */
interface Lesson extends Sample {
  id: number
}

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-14', code.value)?.name ?? '')
const names = computed(() => LABELS.map(label => findSystemIn(label, code.value)?.name ?? label))

const starting = samplesFor('train')
const test = samplesFor('test')

const model = shallowRef<RouterModel>()
const losses = ref<number[]>([])
const guesses = ref<number[]>([])
const seconds = ref<number>()
const running = ref(false)

// The page opens on a training: that is what it is about, and it takes less than a second.
onMounted(train)

const lessons = ref<Lesson[]>([])
let lessonsMade = 0

/** Trains a new model from nothing, a pass a frame, and sits the test after each pass. */
async function train() {
  if (running.value) return
  running.value = true
  const fresh = emptyModel()
  const passes = trainInSteps([...starting, ...lessons.value], fresh)
  model.value = fresh
  losses.value = []
  seconds.value = undefined
  let worked = 0
  for (;;) {
    const began = performance.now()
    const pass = passes.next()
    worked += performance.now() - began
    if (pass.done) break
    losses.value = [...losses.value, pass.value.loss]
    guesses.value = test.map(sample => guessOf(fresh, sample.text))
    // The weights changed in place: the answer to the sentence below follows the training.
    triggerRef(model)
    await nextFrame()
  }
  seconds.value = worked / 1000
  running.value = false
}

const right = computed(() => guesses.value.filter((guess, at) => guess === test[at]!.label).length)
/** Each project's test sentences, with whether the model got them right. */
const squares = computed(() => LABELS.map((label, row) => {
  const hits = test.flatMap((sample, at) => (sample.label === row ? [guesses.value[at] === row] : []))
  return { label, name: names.value[row]!, hits, right: hits.filter(Boolean).length }
}))
const mistakes = computed(() => (running.value || !model.value
  ? []
  : test.flatMap((sample, at) => (guesses.value[at] === sample.label ? [] : [{ text: sample.text, guess: names.value[guesses.value[at]!]!, truth: names.value[sample.label]! }]))))

const sentence = ref(t('lb14.ask.opening'))
const answer = computed(() => {
  if (!model.value || wordsOf(sentence.value).length === 0) return undefined
  const shares = sharesOf(model.value, featuresOf(sentence.value))
  const row = shares.indexOf(Math.max(...shares))
  return { shares, row, sure: bestOf(shares) !== undefined, words: pushesOf(model.value, sentence.value, row) }
})
const rows = computed(() => LABELS
  .map((label, row) => ({ key: label, name: names.value[row]!, share: answer.value?.shares[row] ?? 0 }))
  .sort((a, b) => b.share - a.share)
  .slice(0, 4))
const said = computed(() => {
  if (!answer.value) return wordsOf(sentence.value).length === 0 ? t('lb14.ask.empty') : ''
  return t(answer.value.sure ? 'lb14.ask.best' : 'lb14.ask.unsure', { name: names.value[answer.value.row]! })
})

const belongs = ref(0)
/** Keeps the sentence as a lesson with the project the visitor chose. */
function addLesson() {
  const text = sentence.value.trim()
  if (wordsOf(text).length === 0 || lessons.value.length >= MOST_LESSONS) return
  lessonsMade += 1
  lessons.value = [...lessons.value.filter(lesson => lesson.text !== text), { id: lessonsMade, text, label: belongs.value }]
}

const tenths = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
</script>

<template>
  <LabBench :name="name">
    <div class="bench-split">
      <div class="bench-part">
        <h2>{{ t('lb14.train.title') }}</h2>
        <p>{{ t('lb14.train.text', { sentences: starting.length + lessons.length, passes: TRAINING.epochs }) }}</p>
        <div>
          <LabLossCurve
            class="curve"
            :losses="losses"
            :passes="TRAINING.epochs"
            :label="t('lb14.train.chart')"
          />
          <div
            class="ends"
            aria-hidden="true"
          >
            <span>{{ t('lb14.train.first') }}</span>
            <span>{{ t('lb14.train.last', { passes: TRAINING.epochs }) }}</span>
          </div>
        </div>
        <div class="bench-row">
          <button
            type="button"
            class="lb-button"
            :disabled="running"
            @click="train"
          >
            {{ running ? t('lb14.train.running', { pass: losses.length, passes: TRAINING.epochs }) : lessons.length > 0 ? t('lb14.teach.again') : t('lb14.train.start') }}
          </button>
          <p role="status">
            {{ seconds === undefined ? '' : t('lb14.train.seconds', { seconds: tenths.format(Math.max(0.1, seconds)) }) }}
          </p>
        </div>
      </div>

      <div class="bench-side">
        <p
          class="score lb-display"
          data-testid="test-score"
        >
          {{ t('lb14.train.score', { right, total: test.length }) }}
        </p>
        <h2 class="lb-sr-only">
          {{ t('lb14.test.title') }}
        </h2>
        <ul class="squares">
          <li
            v-for="row in squares"
            :key="row.label"
          >
            <span aria-hidden="true">{{ row.name }}</span>
            <span class="lb-sr-only">{{ t('lb14.test.row', { name: row.name, right: row.right, total: row.hits.length }) }}</span>
            <span
              class="hits"
              aria-hidden="true"
            >
              <span
                v-for="(hit, at) in row.hits"
                :key="at"
                :class="{ hit }"
              />
            </span>
          </li>
        </ul>
        <p class="bench-hint">
          {{ t('lb14.test.key') }}
        </p>
      </div>
    </div>

    <div class="bench-halves bench-ruled">
      <div class="bench-part">
        <h2>{{ t('lb14.ask.title') }}</h2>
        <div class="bench-field">
          <label for="lb14-sentence">{{ t('lb14.ask.label') }}</label>
          <input
            id="lb14-sentence"
            v-model="sentence"
            class="bench-input"
            type="text"
            maxlength="200"
            autocomplete="off"
            :placeholder="t('lb14.ask.placeholder')"
          >
        </div>
        <p
          class="said"
          role="status"
        >
          {{ said }}
        </p>
        <template v-if="answer">
          <p
            class="words"
            aria-hidden="true"
          >
            <span
              v-for="(word, at) in answer.words"
              :key="at"
              :style="{ '--push': word.push.toFixed(2) }"
              :class="{ pushed: word.push > 0.08 }"
            >{{ word.text }}</span>
          </p>
          <p class="bench-hint">
            {{ t('lb14.ask.words') }}
          </p>
          <LabShareBars :rows="rows" />
        </template>
      </div>

      <div class="bench-part">
        <h2>{{ t('lb14.teach.title') }}</h2>
        <p>{{ t('lb14.teach.text') }}</p>
        <div class="bench-field">
          <label for="lb14-belongs">{{ t('lb14.teach.label') }}</label>
          <select
            id="lb14-belongs"
            v-model.number="belongs"
            class="bench-input"
          >
            <option
              v-for="(option, row) in names"
              :key="option"
              :value="row"
            >
              {{ option }}
            </option>
          </select>
        </div>
        <div>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="!answer || lessons.length >= MOST_LESSONS"
            @click="addLesson"
          >
            {{ t('lb14.teach.add') }}
          </button>
        </div>
        <p
          v-if="lessons.length >= MOST_LESSONS"
          class="bench-hint"
        >
          {{ t('lb14.teach.full') }}
        </p>
        <h3>{{ t('lb14.teach.list') }}</h3>
        <p v-if="lessons.length === 0">
          {{ t('lb14.teach.none') }}
        </p>
        <ul
          v-else
          class="lessons"
        >
          <li
            v-for="lesson in lessons"
            :key="lesson.id"
          >
            <span>
              {{ lesson.text }}
              <strong>{{ names[lesson.label] }}</strong>
            </span>
            <button
              type="button"
              :aria-label="t('lb14.teach.remove', { text: lesson.text })"
              @click="lessons = lessons.filter(item => item.id !== lesson.id)"
            >
              <LbIcon
                name="close"
                :size="18"
                tone="mono"
              />
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div class="bench-part bench-ruled">
      <h2>{{ t('lb14.wrong.title') }}</h2>
      <p v-if="model && !running && mistakes.length === 0">
        {{ t('lb14.wrong.none') }}
      </p>
      <ul class="mistakes">
        <li
          v-for="mistake in mistakes"
          :key="mistake.text"
        >
          <q>{{ mistake.text }}</q>
          <span>{{ t('lb14.wrong.said', { guess: mistake.guess, truth: mistake.truth }) }}</span>
        </li>
      </ul>
    </div>
  </LabBench>
</template>

<style scoped>
.curve {
  --chart-height: clamp(200px, 21vw, 290px);
}

.ends {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  font-size: 14.5px;
}

.score {
  font-size: clamp(1.6rem, 2.3vw, 2.2rem);
  font-variant-numeric: tabular-nums;
}

.squares {
  display: grid;
  gap: 9px;
  padding: 0;
  font-size: 15px;
  line-height: 1.2;
  list-style: none;
}

.squares li {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.hits {
  display: flex;
  flex: none;
  gap: 4px;
}

.hits > span {
  width: 15px;
  height: 15px;
  border: 2px solid var(--lb-ink);
}

.hits > .hit {
  background: var(--lb-ink);
}

.said {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.3;
}

.words {
  font-size: 1.15rem;
  line-height: 2;
}

.pushed {
  text-decoration: underline;
  text-decoration-color: var(--p-mark);
  text-decoration-thickness: calc(2px + var(--push) * 9px);
  text-decoration-skip-ink: none;
  text-underline-offset: 5px;
}

.lessons {
  display: grid;
  padding: 0;
  list-style: none;
}

.lessons li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 40px;
  gap: 12px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--lb-rule);
}

.lessons strong {
  display: block;
}

.lessons button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  color: var(--lb-ink);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 3px;
}

.lessons button:hover {
  background: var(--p-tint);
}

.mistakes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr));
  gap: 22px clamp(24px, 3vw, 44px);
  padding: 0;
  list-style: none;
}

.mistakes li {
  display: grid;
  gap: 4px;
  align-content: start;
}

.mistakes q {
  font-size: 1.08rem;
  font-weight: 650;
  line-height: 1.35;
}

.mistakes span {
  font-size: 15px;
}
</style>
