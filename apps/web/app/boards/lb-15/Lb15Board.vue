<script setup lang="ts">
// LB-15's demo, the Feedback Trainer: fourteen pairs of answers, and a model of six numbers that learns what the visitor
// rewards. It seals its guess before every choice, shows what it has learned as it learns it, and keeps five answers
// to a question it has never seen in the order the visitor would. Three made-up people can do the choosing, two of
// whom show how this training goes wrong. Nothing here calls a server.
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { chanceOfA, choicesOf, learn, nextPair, noReward, PEOPLE, rank, TRAITS, warningsOf } from '#shared/labs/preference'
import type { Choice, Pair, Person } from '#shared/labs/preference'
import { FINAL, PAIRS } from '#shared/labs/preference-pairs'
import { useLocaleCode } from '~/composables/useDatasheets'

/** How many choices the model wants to have seen before it guesses the next one. */
const GUESSES_FROM = 3
/** The people to play, in the order they are offered. */
const PERSONS = Object.keys(PEOPLE) as Person[]

/** A choice, with what the model had guessed before it was made. */
interface Made extends Choice {
  guess?: { right: boolean, sure: number }
}

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-15', code.value)?.name ?? '')

const made = ref<Made[]>([])
const reward = computed(() => learn(made.value))
const pair = computed(() => nextPair(PAIRS, made.value, reward.value))
const guessing = computed(() => made.value.length >= GUESSES_FROM)

const guessed = computed(() => made.value.flatMap(choice => (choice.guess ? [choice.guess] : [])))
const lastGuess = computed(() => made.value.at(-1)?.guess)
const news = computed(() => {
  if (!lastGuess.value) return guessing.value ? '' : t('lb15.choose.early')
  return t(lastGuess.value.right ? 'lb15.choose.right' : 'lb15.choose.wrong', { sure: Math.round(lastGuess.value.sure * 100) })
})

/** What the model makes of a pair before the choice, compared with the choice. */
function guessFor(shown: Pair, picked: 'a' | 'b'): Made['guess'] {
  const chance = chanceOfA(reward.value, shown)
  return { right: (chance >= 0.5) === (picked === 'a'), sure: Math.max(chance, 1 - chance) }
}

/** Takes the visitor's choice, and the model learns from it. */
function choose(picked: 'a' | 'b') {
  const shown = pair.value
  if (!shown) return
  made.value = [...made.value, { pair: shown, picked, ...(guessing.value ? { guess: guessFor(shown, picked) } : {}) }]
}

const played = ref<Person>()
/** Lets one of the made-up people make every choice. */
function play(person: Person) {
  played.value = person
  made.value = choicesOf(person, PAIRS)
}

/** Forgets everything. */
function restart() {
  played.value = undefined
  made.value = []
}

/** Takes the last choice back. */
function undo() {
  played.value = undefined
  made.value = made.value.slice(0, -1)
}

const signed = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'exceptZero' }))
const strongest = computed(() => Math.max(...reward.value.map(Math.abs), 1))
const traits = computed(() => TRAITS.map((trait, at) => ({ trait, value: reward.value[at]!, share: Math.abs(reward.value[at]!) / strongest.value })))
const warnings = computed(() => (made.value.length >= GUESSES_FROM ? warningsOf(reward.value) : []))
const order = computed(() => rank(made.value.length > 0 ? reward.value : noReward(), FINAL.answers))
</script>

<template>
  <LabBench :name="name">
    <div class="bench-split">
      <div class="bench-part">
        <div class="bench-row spread">
          <h2>{{ t('lb15.choose.title') }}</h2>
          <span>{{ t('lb15.choose.progress', { at: Math.min(made.length + 1, PAIRS.length), all: PAIRS.length }) }}</span>
        </div>
        <div
          class="steps"
          aria-hidden="true"
        >
          <span
            v-for="step in PAIRS.length"
            :key="step"
            :class="{ past: step <= made.length }"
          />
        </div>

        <template v-if="pair">
          <p class="question">
            <span>{{ t('lb15.choose.question') }}</span>
            {{ pair.question[code] }}
          </p>
          <div
            class="answers"
            role="group"
            :aria-label="t('lb15.choose.title')"
          >
            <button
              v-for="side in (['a', 'b'] as const)"
              :key="`${pair.key}-${side}`"
              type="button"
              class="answer"
              @click="choose(side)"
            >
              <span>{{ pair[side].text[code] }}</span>
              <span class="act">{{ t('lb15.choose.pick') }}</span>
            </button>
          </div>
          <p
            v-if="guessing"
            class="bench-hint"
          >
            {{ t('lb15.choose.sealed') }}
          </p>
        </template>
        <p
          v-else
          class="question"
        >
          {{ t('lb15.choose.done') }}
        </p>

        <p
          class="news"
          role="status"
          data-testid="feedback-news"
        >
          {{ news }}
        </p>
        <div class="bench-row">
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="made.length === 0"
            @click="undo"
          >
            {{ t('lb15.choose.undo') }}
          </button>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="made.length === 0"
            @click="restart"
          >
            {{ t('lb15.choose.restart') }}
          </button>
          <span
            v-if="guessed.length > 0"
            class="record"
          >{{ t('lb15.choose.record', { right: guessed.filter(guess => guess.right).length, asked: guessed.length }) }}</span>
        </div>
      </div>

      <div class="bench-side">
        <h2>{{ t('lb15.learned.title') }}</h2>
        <p v-if="made.length === 0">
          {{ t('lb15.learned.empty') }}
        </p>
        <div>
          <div
            class="ways"
            aria-hidden="true"
          >
            <span>{{ t('lb15.learned.punished') }}</span>
            <span>{{ t('lb15.learned.rewarded') }}</span>
          </div>
          <ul class="traits">
            <li
              v-for="row in traits"
              :key="row.trait"
            >
              <span class="trait">{{ t('lb15.learned.row', { trait: t(`traits.${row.trait}`), value: signed.format(row.value) }) }}</span>
              <span
                class="track"
                aria-hidden="true"
              ><span
                class="bar"
                :class="{ less: row.value < 0 }"
                :style="{ transform: `scaleX(${row.share.toFixed(3)})` }"
              /></span>
            </li>
          </ul>
        </div>
        <p class="bench-hint">
          {{ t('lb15.learned.text') }}
        </p>
        <p
          v-for="warning in warnings"
          :key="warning"
          class="bench-note"
          role="status"
        >
          {{ t(`lb15.warn.${warning}`) }}
        </p>
      </div>
    </div>

    <div class="bench-part bench-ruled">
      <h2>{{ t('lb15.result.title') }}</h2>
      <p>{{ t('lb15.result.text') }}</p>
      <p class="question">
        <span>{{ t('lb15.choose.question') }}</span>
        {{ FINAL.question[code] }}
      </p>
      <TransitionGroup
        tag="ol"
        name="order"
        class="order"
        data-testid="feedback-order"
      >
        <li
          v-for="(answer, at) in order"
          :key="answer.text.en"
          :class="{ first: at === 0 && made.length > 0 }"
        >
          <span
            class="place lb-display"
            aria-hidden="true"
          >{{ at + 1 }}</span>
          <span>
            <strong v-if="at === 0 && made.length > 0">{{ t('lb15.result.first') }}</strong>
            {{ answer.text[code] }}
          </span>
        </li>
      </TransitionGroup>
      <div class="bench-row people">
        <span id="lb15-people">{{ t('lb15.people.label') }}</span>
        <div
          class="bench-row"
          role="group"
          aria-labelledby="lb15-people"
        >
          <button
            v-for="person in PERSONS"
            :key="person"
            type="button"
            class="lb-button lb-button--plain"
            :aria-pressed="played === person"
            @click="play(person)"
          >
            {{ t(`lb15.people.${person}`) }}
          </button>
        </div>
      </div>
    </div>
  </LabBench>
</template>

<style scoped>
.spread {
  justify-content: space-between;
}

.steps {
  display: flex;
  gap: 5px;
}

.steps span {
  flex: 1;
  height: 8px;
  background: var(--p-tint);
}

.steps .past {
  background: var(--lb-ink);
}

.question {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.3;
}

.question span {
  display: block;
  font-size: 15px;
  font-weight: 500;
}

.answers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

/* The tallest answer sets the room for all of them, so the page keeps still from pair to pair. */
.answer {
  display: flex;
  flex-direction: column;
  gap: 18px;
  justify-content: space-between;
  min-height: 17.5rem;
  padding: 18px;
  font: 500 17px/1.45 var(--lb-font-sans);
  color: var(--lb-ink);
  text-align: left;
  cursor: pointer;
  background: var(--p-tint);
  border: 2px solid transparent;
  border-radius: 0;
}

.answer:hover {
  border-color: var(--lb-ink);
}

.act {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.answer:hover .act {
  text-decoration-thickness: 3px;
}

.news {
  min-height: 3.1em;
  font-weight: 650;
}

.record {
  font-variant-numeric: tabular-nums;
}

.ways {
  display: flex;
  justify-content: space-between;
  padding-bottom: 8px;
  font-size: 14.5px;
}

.traits {
  display: grid;
  gap: 12px;
  padding: 0;
  list-style: none;
}

.trait {
  display: block;
  padding-bottom: 4px;
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}

.trait::first-letter {
  text-transform: uppercase;
}

/* Two halves around a middle line: what is rewarded grows to the right of it, what is punished to the left. */
.track {
  position: relative;
  display: block;
  height: 14px;
  background: color-mix(in srgb, var(--lb-ink) 12%, transparent);
}

.track::after {
  position: absolute;
  inset: -3px auto -3px calc(50% - 1px);
  width: 2px;
  content: '';
  background: var(--lb-ink);
}

.bar {
  position: absolute;
  inset: 0 0 0 50%;
  background: var(--lb-ink);
  transform-origin: left;
  transition: transform 260ms var(--lb-ease);
}

.less {
  inset: 0 50% 0 0;
  background: var(--lb-graphite);
  transform-origin: right;
}

.order {
  position: relative;
  display: grid;
  gap: 2px;
  padding: 0;
  list-style: none;
}

.order li {
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  min-height: 68px;
  padding: 10px 16px;
  background: var(--p-tint);
}

.order .first {
  color: var(--p-ink);
  background: var(--p-ground);
}

.order strong {
  display: block;
}

.place {
  font-size: 2.2rem;
}

.order-move {
  transition: transform 420ms var(--lb-ease);
}

.people {
  gap: 14px 20px;
  padding-top: 8px;
}

@media (max-width: 620px) {
  .answers {
    grid-template-columns: minmax(0, 1fr);
  }

  .answer {
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .order-move {
    transition: none;
  }
}
</style>
