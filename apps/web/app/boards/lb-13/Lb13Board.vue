<script setup lang="ts">
// LB-13's demo, the Privacy Filter: the visitor's text on the left, and on the right what an AI may see of it, as they
// type. Each find is a button that lets the AI see that value after all. Under it the way back: the AI's answer goes
// in with the labels, and comes out with the real values. The filter's score on texts it had never seen is worked out
// again in this browser, not quoted. Nothing here calls a server.
import { LbIcon } from '@lb/icons'
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { findPersonalData, KINDS, mask, plainTag, restore, scoreOn, tagsOf } from '#shared/labs/privacy'
import type { Find, Score } from '#shared/labs/privacy'
import { PRIVACY_HELD_BACK } from '#shared/labs/privacy-cases'
import { PRIVACY_SAMPLE_KEYS, PRIVACY_SAMPLES } from '#shared/labs/privacy-samples'
import { useLocaleCode } from '~/composables/useDatasheets'

/** The longest text the page takes, as the project's page promises. */
const MOST = 20_000

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-13', code.value)?.name ?? '')

const text = ref(PRIVACY_SAMPLES[code.value].message)
const answer = ref('')
// The values the visitor lets the AI see, as "kind:value", so that every place one appears goes with it.
const allowed = ref<ReadonlySet<string>>(new Set())
const copied = ref<'no' | 'yes' | 'failed'>('no')

/** A find's own name in the list of what the AI may see. */
const keyOf = (find: Find) => `${find.kind}:${find.value}`

const finds = computed(() => findPersonalData(text.value))
const hidden = computed(() => finds.value.filter(find => !allowed.value.has(keyOf(find))))
const masked = computed(() => mask(text.value, hidden.value))

/** The text cut at its finds: plain pieces, and finds with their tag, hidden or not. */
const pieces = computed(() => {
  const tags = tagsOf(hidden.value)
  const cut: { text: string, find?: Find, tag?: string }[] = []
  let read = 0
  for (const find of finds.value) {
    cut.push({ text: text.value.slice(read, find.start) })
    const tag = tags[hidden.value.indexOf(find)]
    cut.push({ text: find.value, find, ...(tag ? { tag: plainTag(tag) } : {}) })
    read = find.end
  }
  cut.push({ text: text.value.slice(read) })
  return cut
})

const counts = computed(() => KINDS.flatMap((kind) => {
  const count = hidden.value.filter(find => find.kind === kind).length
  return count > 0 ? [{ kind, count }] : []
}))
const restored = computed(() => restore(answer.value, masked.value.key))
const number = computed(() => new Intl.NumberFormat(locale.value))

/** Hides a value from the AI, or lets it be seen, everywhere it appears. */
function toggle(find: Find) {
  const next = new Set(allowed.value)
  if (!next.delete(keyOf(find))) next.add(keyOf(find))
  allowed.value = next
  copied.value = 'no'
}

/** Puts a text in the field and forgets what was allowed in the last one. */
function start(sample: string) {
  text.value = sample
  allowed.value = new Set()
  answer.value = ''
  copied.value = 'no'
}

/** Copies the safe text. */
async function copy() {
  try {
    await navigator.clipboard.writeText(masked.value.text)
    copied.value = 'yes'
  }
  catch {
    copied.value = 'failed'
  }
}

/** Writes an answer the way an AI would, with the labels it was given. */
function writeAnswer() {
  const tags = [...masked.value.key.keys()].slice(0, 3)
  answer.value = t('lb13.answer.text', { tags: new Intl.ListFormat(locale.value).format(tags) })
}

// The score is measured here and now, on the texts that were held back, once the page is up.
const score = shallowRef<Score>()
onMounted(() => {
  score.value = scoreOn(PRIVACY_HELD_BACK)
})
</script>

<template>
  <LabBench :name="name">
    <div class="bench-row">
      <span id="lb13-samples">{{ t('lb13.samples.label') }}</span>
      <ul
        class="bench-picks"
        aria-labelledby="lb13-samples"
      >
        <li
          v-for="key in PRIVACY_SAMPLE_KEYS"
          :key="key"
        >
          <button
            type="button"
            :aria-pressed="text === PRIVACY_SAMPLES[code][key]"
            @click="start(PRIVACY_SAMPLES[code][key])"
          >
            {{ t(`lb13.samples.${key}`) }}
          </button>
        </li>
      </ul>
    </div>

    <div class="bench-halves">
      <div class="bench-part">
        <h2><label for="lb13-text">{{ t('lb13.text.title') }}</label></h2>
        <textarea
          id="lb13-text"
          v-model="text"
          class="bench-input sheet"
          rows="11"
          spellcheck="false"
          :maxlength="MOST"
          :placeholder="t('lb13.text.placeholder')"
          @input="copied = 'no'"
        />
        <div class="bench-row spread">
          <span class="bench-hint">{{ t('lb13.text.count', { count: number.format(text.length), most: number.format(MOST) }) }}</span>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="text === ''"
            @click="start('')"
          >
            {{ t('lb13.text.clear') }}
          </button>
        </div>
      </div>

      <div class="bench-part">
        <h2>{{ t('lb13.safe.title') }}</h2>
        <div
          class="sheet safe"
          data-testid="safe-text"
        >
          <p
            v-if="text === ''"
            class="bench-hint"
          >
            {{ t('lb13.safe.empty') }}
          </p>
          <p v-else>
            <template
              v-for="(piece, at) in pieces"
              :key="at"
            >
              <button
                v-if="piece.find"
                type="button"
                :class="piece.tag ? 'covered' : 'seen'"
                :aria-label="piece.tag ? t('lb13.safe.show', { tag: piece.tag }) : t('lb13.safe.hide', { value: piece.text })"
                @click="toggle(piece.find)"
              >
                {{ piece.tag ?? piece.text }}
              </button>
              <span v-else>{{ piece.text }}</span>
            </template>
          </p>
        </div>
        <div class="bench-row spread">
          <span class="bench-hint">{{ finds.length > 0 ? t('lb13.safe.hint') : text === '' ? '' : t('lb13.safe.none') }}</span>
          <button
            type="button"
            class="lb-button"
            :disabled="text === ''"
            @click="copy"
          >
            <LbIcon
              :name="copied === 'yes' ? 'check' : 'copy'"
              :size="18"
              tone="mono"
            />
            {{ copied === 'yes' ? t('lb13.safe.copied') : t('lb13.safe.copy') }}
          </button>
        </div>
        <p
          v-if="copied === 'failed'"
          class="bench-note"
          role="alert"
        >
          {{ t('lb13.safe.failed') }}
        </p>
      </div>
    </div>

    <div class="bench-halves bench-ruled">
      <div class="bench-part">
        <h2>{{ t('lb13.answer.title') }}</h2>
        <div class="bench-field">
          <label for="lb13-answer">{{ t('lb13.answer.label') }}</label>
          <textarea
            id="lb13-answer"
            v-model="answer"
            class="bench-input"
            rows="4"
            :maxlength="MOST"
            :placeholder="t('lb13.answer.placeholder')"
          />
        </div>
        <div>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="masked.key.size === 0"
            @click="writeAnswer"
          >
            {{ t('lb13.answer.example') }}
          </button>
        </div>
        <h3>{{ t('lb13.answer.result') }}</h3>
        <p
          class="restored"
          data-testid="restored"
        >
          {{ restored || t('lb13.answer.empty') }}
        </p>
      </div>

      <div class="bench-part">
        <div class="bench-side">
          <h2>{{ t('lb13.found.title') }}</h2>
          <p v-if="counts.length === 0">
            {{ t('lb13.found.none') }}
          </p>
          <ul
            v-else
            class="counts"
          >
            <li
              v-for="row in counts"
              :key="row.kind"
            >
              <span>{{ t(`lb13.found.kinds.${row.kind}`) }}</span>
              <strong>{{ row.count }}</strong>
            </li>
          </ul>
        </div>
        <template v-if="score">
          <h2>{{ t('lb13.measured.title') }}</h2>
          <p data-testid="privacy-score">
            {{ t('lb13.measured.text', { texts: PRIVACY_HELD_BACK.length, found: score.found, marked: score.marked }) }}
          </p>
        </template>
      </div>
    </div>
  </LabBench>
</template>

<style scoped>
.spread {
  justify-content: space-between;
}

.spread > .bench-hint {
  flex: 1 1 12rem;
}

/* The two sheets are the same size, so a line of one can be found in the other. */
.sheet {
  min-height: 21rem;
  font-size: 1.1rem;
  line-height: 1.75;
}

.safe {
  max-height: 32rem;
  padding: 12px 16px;
  overflow: auto;
  overflow-wrap: anywhere;
  background: var(--p-tint);
}

.safe p {
  max-width: none;
  white-space: pre-wrap;
}

.covered,
.seen {
  display: inline;
  padding: 0.12em 0.45em;
  font: inherit;
  line-height: 1.3;
  cursor: pointer;
  border: 0;
  border-radius: 0;
}

.covered {
  color: var(--lb-sheet);
  background: var(--lb-ink);
}

.seen {
  color: inherit;
  background: transparent;
  outline: 2px dashed var(--lb-ink);
  outline-offset: -2px;
}

.covered:hover {
  text-decoration: underline;
}

.covered:focus-visible,
.seen:focus-visible {
  outline: 3px solid var(--lb-signal);
  outline-offset: 2px;
}

.restored {
  padding: 14px 16px;
  white-space: pre-wrap;
  background: var(--p-tint);
}

.counts {
  display: grid;
  gap: 10px;
  padding: 0;
  list-style: none;
}

.counts li {
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.counts strong {
  font-variant-numeric: tabular-nums;
}
</style>
