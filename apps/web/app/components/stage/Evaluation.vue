<script setup lang="ts">
// <StageEvaluation>: LB-10 at a glance, from its recorded run: ten test cases on a prompt as it is, and the same ten
// after one line was taken out of it. Each case is a square with a tick or a cross, so the result never rests on
// colour alone, and the count is in words beside it.
import { LbIcon } from '@lb/icons'

import { EVAL_STAGE } from '#shared/data/stages'

const { t } = useI18n()
const { day } = useDatasheetFormat()
const stage = EVAL_STAGE

const rows = computed(() => [
  { key: 'before', name: t('stage.evaluation.before'), cases: stage.before },
  { key: 'after', name: t('stage.evaluation.after'), cases: stage.after },
].map(row => ({ ...row, count: t('stage.evaluation.passed', { passed: row.cases.filter(Boolean).length, total: row.cases.length }) })))
</script>

<template>
  <figure class="evaluation">
    <div class="line lb-paper">
      <p class="lb-label">
        {{ t('stage.evaluation.removed') }}
      </p>
      <del lang="en">{{ stage.removedLine }}</del>
    </div>
    <div
      v-for="row in rows"
      :key="row.key"
      class="row"
    >
      <p><strong>{{ row.name }}</strong> {{ row.count }}</p>
      <div
        class="cases"
        aria-hidden="true"
      >
        <span
          v-for="(passed, index) in row.cases"
          :key="index"
          :class="passed ? 'pass' : 'fail'"
        >
          <LbIcon
            :name="passed ? 'check' : 'close'"
            :size="24"
            tone="mono"
          />
        </span>
      </div>
    </div>
    <figcaption>{{ t('stage.recorded', { date: day(stage.recordedAt) }) }}.</figcaption>
  </figure>
</template>

<style scoped>
.evaluation {
  display: grid;
  gap: 20px;
}

.line {
  display: grid;
  gap: 6px;
}

del {
  font-size: 1.15rem;
  font-weight: 550;
  line-height: 1.4;
  text-decoration-thickness: 2px;
}

.row {
  display: grid;
  gap: 8px;
}

.row strong {
  margin-right: 0.6em;
  font-size: 1.25rem;
  font-weight: 750;
  font-stretch: 80%;
}

.cases {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 4px;
}

.cases span {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  max-height: 76px;
  width: 100%;
  border: 2px solid var(--p-ink);
}

.cases svg {
  width: 45%;
  height: auto;
}

.pass {
  color: var(--p-ground);
  background: var(--p-ink);
}

figcaption {
  font-size: 14.5px;
}
</style>
