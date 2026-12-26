<script setup lang="ts">
// <StageFeedback>: LB-15 at a glance, and for real: two answers to one question. Choosing one says what the choice
// rewarded, which is what the full demo learns from fourteen of them.
import { traitsOf, TRAITS } from '#shared/labs/preference'
import { PAIRS } from '#shared/labs/preference-pairs'

/** The pairs the glance goes through: three whose answers differ in more than one way. */
const SHOWN = ['train', 'bug', 'recipe'] as const

const { t } = useI18n()
const locale = useLocaleCode()
const at = ref(0)
const picked = ref<'a' | 'b'>()

const pair = computed(() => PAIRS.find(item => item.key === SHOWN[at.value % SHOWN.length])!)
const list = computed(() => new Intl.ListFormat(locale.value, { type: 'conjunction' }))

// What the chosen answer has and the other lacks, in words; a choice for the shorter of two is a reward too.
const rewarded = computed(() => {
  if (!picked.value) return ''
  const [won, lost] = picked.value === 'a' ? [pair.value.a, pair.value.b] : [pair.value.b, pair.value.a]
  const [has, lacks] = [traitsOf(won), traitsOf(lost)]
  const traits = TRAITS.filter((trait, index) => has[index]! - lacks[index]! > (trait === 'long' ? 0.75 : 0)).map(trait => t(`traits.${trait}`))
  return t('stage.feedback.picked', { traits: traits.length > 0 ? list.value.format(traits) : t('stage.feedback.nothing') })
})

/** Shows the next pair. */
function next() {
  at.value += 1
  picked.value = undefined
}
</script>

<template>
  <figure class="feedback">
    <p class="question">
      {{ t('stage.feedback.question', { question: pair.question[locale] }) }}
    </p>
    <div
      class="answers"
      role="group"
      :aria-label="t('stage.feedback.ask')"
    >
      <button
        v-for="side in (['a', 'b'] as const)"
        :key="side"
        type="button"
        class="answer lb-paper"
        :class="{ picked: picked === side }"
        :aria-pressed="picked === side"
        @click="picked = side"
      >
        <span>{{ pair[side].text[locale] }}</span>
        <span class="act">{{ picked === side ? t('stage.feedback.chosen') : t('stage.feedback.choose') }}</span>
      </button>
    </div>
    <figcaption>
      <p role="status">
        {{ rewarded || t('stage.feedback.ask') }}
      </p>
      <button
        v-if="picked"
        type="button"
        class="lb-button lb-button--plain"
        @click="next"
      >
        {{ t('stage.feedback.again') }}
      </button>
    </figcaption>
  </figure>
</template>

<style scoped>
.feedback {
  display: grid;
  gap: 16px;
}

.question {
  font-size: 1.3rem;
  font-weight: 650;
  line-height: 1.3;
}

.answers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.answer {
  display: flex;
  flex-direction: column;
  gap: 18px;
  justify-content: space-between;
  min-height: 13rem;
  font: 500 17px/1.45 var(--lb-font-sans);
  text-align: left;
  border: 3px solid transparent;
  border-radius: 0;
  cursor: pointer;
}

.act {
  font-size: 15px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.answer:hover .act {
  text-decoration-thickness: 3px;
}

.picked {
  border-color: var(--p-ink);
}

.answer.picked .act {
  text-decoration: none;
}

/* Room for the longest sentence, so the page does not move when the answer comes. */
figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: flex-start;
  min-height: 5.6rem;
}

figcaption p {
  flex: 1 1 18rem;
  font-size: 17px;
}

@media (max-width: 520px) {
  .answers {
    grid-template-columns: minmax(0, 1fr);
  }

  .answer {
    min-height: 0;
  }
}
</style>
