<script setup lang="ts">
// <StageSupport>: LB-01 at a glance, from its recorded run: the customer's ticket, the drafted reply, and the shop's
// own rule that the marked sentence rests on. Every word is the recording's (shared/data/stages.ts).
import { SUPPORT_STAGE } from '#shared/data/stages'

const { t, locale } = useI18n()
const { day } = useDatasheetFormat()
const stage = SUPPORT_STAGE
// The greeting and the farewell say nothing about how the system works, so the glance leaves them out.
const sentences = stage.reply.slice(2, 5)
const seconds = computed(() => new Intl.NumberFormat(locale.value).format(stage.seconds))
</script>

<template>
  <figure class="support">
    <blockquote
      class="ticket lb-paper"
      lang="en"
    >
      <p
        class="lb-label"
        :lang="locale"
      >
        {{ t('stage.support.ticket', { name: stage.customer }) }}
      </p>
      <p>{{ stage.ticket }}</p>
    </blockquote>
    <div class="reply lb-paper">
      <p class="lb-label">
        {{ t('stage.support.reply') }}
      </p>
      <p
        class="draft"
        lang="en"
      >
        <template
          v-for="sentence in sentences"
          :key="sentence.text"
        >
          <span :class="{ rests: sentence === sentences[1] }">{{ sentence.text }}</span>{{ ' ' }}
        </template>
      </p>
      <div class="rule">
        <p class="lb-label">
          {{ t('stage.support.source') }}
        </p>
        <p lang="en">
          <strong class="rests">{{ stage.source.title }}</strong><br>
          {{ stage.source.text }}
        </p>
      </div>
    </div>
    <figcaption>
      {{ t('stage.support.time', { seconds }) }}. {{ t('stage.recorded', { date: day(stage.recordedAt) }) }}.
    </figcaption>
  </figure>
</template>

<style scoped>
.support {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  gap: 14px;
  align-items: start;
}

.ticket {
  display: grid;
  gap: 8px;
  margin: 0;
  font-size: 1.15rem;
  font-weight: 550;
  line-height: 1.4;
}

.reply {
  display: grid;
  gap: 8px;
  margin-top: clamp(20px, 5vw, 76px);
}

.draft {
  font-size: 1.05rem;
}

/* The sentence and the rule it rests on carry the same mark. */
.rests {
  padding: 1px 3px;
  margin-inline: -3px;
  color: #0d1220;
  background: var(--p-mark);
  box-decoration-break: clone;
}

.rule {
  display: grid;
  gap: 4px;
  padding-top: 16px;
  margin-top: 8px;
  font-size: 15px;
  border-top: 1px solid var(--lb-rule);
}

.rule strong {
  font-weight: 650;
}

figcaption {
  grid-column: 1 / -1;
  font-size: 14.5px;
}

@media (max-width: 760px) {
  .support {
    grid-template-columns: minmax(0, 1fr);
  }

  .reply {
    margin-top: 0;
    margin-left: 20px;
  }
}
</style>
