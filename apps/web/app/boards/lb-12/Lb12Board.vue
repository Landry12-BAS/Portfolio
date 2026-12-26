<script setup lang="ts">
// LB-12's demo, the Demand Forecaster: three made-up products or the visitor's own daily sales, four weeks ahead with a
// range, a check on four weeks the method had not seen, and the day and size of the next order. One of the products
// is there to be got wrong, and the page then says not to trust the forecast. Nothing here calls a server.
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { FEWEST_DAYS, HORIZON, outlookOf, PRODUCTS, readSales, reorderOf, salesOf } from '#shared/labs/forecast'
import type { Product } from '#shared/labs/forecast'
import { useLocaleCode } from '~/composables/useDatasheets'

/** How many of the days already sold the chart shows. */
const SHOWN_DAYS = 84
/** What an empty field shows: three days, one a line. */
const FIRST_LINES = '42\n38\n51'
/** What the page can forecast: three products made for it, or the visitor's own numbers. */
const SOURCES = [...PRODUCTS, 'own'] as const

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-12', code.value)?.name ?? '')

const source = ref<Product | 'own'>('weekend')
const pasted = ref('')
const stock = ref(600)
const delivery = ref(5)
const showCheck = ref(false)
const pointed = ref<number>()

const sales = computed(() => (source.value === 'own' ? readSales(pasted.value) : salesOf(source.value)))
const enough = computed(() => sales.value.length >= FEWEST_DAYS)
const outlook = computed(() => (enough.value ? outlookOf(sales.value) : undefined))
const recent = computed(() => sales.value.slice(-SHOWN_DAYS))

// Small sellers need the decimals that would only be noise for a big one.
const number = computed(() => {
  const small = Math.max(...recent.value, 0) < 20
  return new Intl.NumberFormat(locale.value, { maximumFractionDigits: small ? 1 : 0 })
})
const one = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))

const reading = computed(() => {
  const at = pointed.value
  if (at === undefined || !outlook.value) return t('lb12.chart.hint')
  if (at < recent.value.length) {
    return t('lb12.chart.past', { day: at - recent.value.length, value: number.value.format(recent.value[at]!) })
  }
  const ahead = outlook.value.days[at - recent.value.length]!
  return t('lb12.chart.future', { day: at - recent.value.length + 1, middle: number.value.format(ahead.middle), low: number.value.format(ahead.low), high: number.value.format(ahead.high) })
})

const checks = computed(() => {
  const check = outlook.value?.check
  if (!check) return []
  const worst = Math.max(check.offBy, check.simpleOffBy, 0.1)
  return [
    { key: 'own', off: check.offBy, share: check.offBy / worst },
    { key: 'simple', off: check.simpleOffBy, share: check.simpleOffBy / worst },
  ]
})

const reorder = computed(() => (enough.value ? reorderOf(sales.value, stock.value, delivery.value) : undefined))
const orderWhen = computed(() => {
  if (!reorder.value) return ''
  if (reorder.value.orderIn === 0) return t('lb12.order.today')
  return reorder.value.orderIn >= HORIZON ? t('lb12.order.later') : t('lb12.order.in', { days: reorder.value.orderIn })
})
const outWhen = computed(() => (reorder.value?.runsOutIn ? t('lb12.order.out', { day: reorder.value.runsOutIn }) : t('lb12.order.lasts')))

// A reasonable stock to start from: about twelve days of what sells now, to a round number.
watch([source, () => sales.value.length], () => {
  const week = sales.value.slice(-7)
  if (week.length > 0) stock.value = Math.max(1, Math.round((week.reduce((sum, units) => sum + units, 0) / 7) * 12 / 10) * 10)
}, { immediate: true })
const mostStock = computed(() => Math.max(100, Math.ceil((sales.value.slice(-28).reduce((sum, units) => sum + units, 0) * 1.6) / 100) * 100))

/** Fills the field with a product's sales, dated, so that the visitor sees the form a paste can take. */
function fillExample() {
  const first = Date.UTC(2026, 0, 5)
  pasted.value = salesOf('growing').slice(-120).map((units, day) => `${new Date(first + day * 86_400_000).toISOString().slice(0, 10)}, ${units}`).join('\n')
}
</script>

<template>
  <LabBench :name="name">
    <div class="bench-part">
      <div class="bench-row">
        <span id="lb12-source">{{ t('lb12.source') }}</span>
        <ul
          class="bench-picks"
          aria-labelledby="lb12-source"
        >
          <li
            v-for="option in SOURCES"
            :key="option"
          >
            <button
              type="button"
              :aria-pressed="source === option"
              @click="source = option"
            >
              {{ t(`lb12.products.${option}`) }}
            </button>
          </li>
        </ul>
      </div>
      <p>{{ t(`lb12.notes.${source}`) }}</p>
      <div
        v-if="source === 'own'"
        class="bench-field own"
      >
        <label for="lb12-own">{{ t('lb12.own.label') }}</label>
        <textarea
          id="lb12-own"
          v-model="pasted"
          class="bench-input"
          rows="7"
          maxlength="60000"
          spellcheck="false"
          :placeholder="FIRST_LINES"
          aria-describedby="lb12-read"
        />
        <div class="bench-row">
          <button
            type="button"
            class="lb-button lb-button--plain"
            @click="fillExample"
          >
            {{ t('lb12.own.example') }}
          </button>
          <p
            id="lb12-read"
            role="status"
          >
            {{ enough ? t('lb12.own.read', { days: sales.length }) : t('lb12.own.few', { days: sales.length, fewest: FEWEST_DAYS }) }}
          </p>
        </div>
      </div>
    </div>

    <template v-if="outlook && reorder">
      <div class="bench-part">
        <div class="bench-row spread">
          <h2>{{ t('lb12.chart.title') }}</h2>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :aria-pressed="showCheck"
            @click="showCheck = !showCheck"
          >
            {{ t('lb12.chart.showCheck') }}
          </button>
        </div>
        <p
          class="reading"
          role="status"
        >
          {{ reading }}
        </p>
        <LabForecastChart
          v-model:pointed="pointed"
          readable
          class="chart"
          :sales="recent"
          :ahead="outlook.days"
          :checked="showCheck ? outlook.check.forecast : []"
          :label="t('lb12.chart.label')"
        />
        <input
          class="scrub"
          type="range"
          min="0"
          :max="recent.length + HORIZON - 1"
          :value="pointed ?? recent.length"
          :aria-label="t('lb12.chart.scrub')"
          :aria-valuetext="reading"
          @input="pointed = Number(($event.target as HTMLInputElement).value)"
        >
        <ul class="legend">
          <li>
            <span
              class="key"
              aria-hidden="true"
            />{{ t('lb12.chart.sold') }}
          </li>
          <li>
            <span
              class="key ahead"
              aria-hidden="true"
            />{{ t('lb12.chart.ahead') }}
          </li>
          <li v-if="showCheck">
            <span
              class="key check"
              aria-hidden="true"
            />{{ t('lb12.chart.check') }}
          </li>
        </ul>
        <details>
          <summary>{{ t('lb12.chart.table') }}</summary>
          <div
            class="bench-scroll"
            tabindex="0"
            role="region"
            :aria-label="t('lb12.chart.table')"
          >
            <table class="bench-table">
              <thead>
                <tr>
                  <th
                    v-for="column in (['day', 'middle', 'low', 'high'] as const)"
                    :key="column"
                    scope="col"
                    :class="{ 'bench-number': column !== 'day' }"
                  >
                    {{ t(`lb12.chart.${column}`) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(ahead, at) in outlook.days"
                  :key="at"
                >
                  <th scope="row">
                    +{{ at + 1 }}
                  </th>
                  <td class="bench-number">
                    {{ number.format(ahead.middle) }}
                  </td>
                  <td class="bench-number">
                    {{ number.format(ahead.low) }}
                  </td>
                  <td class="bench-number">
                    {{ number.format(ahead.high) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <div class="bench-halves bench-ruled">
        <div class="bench-part">
          <h2>{{ t('lb12.check.title') }}</h2>
          <p>{{ t('lb12.check.text') }}</p>
          <ul class="checks">
            <li
              v-for="row in checks"
              :key="row.key"
            >
              <span>{{ t(`lb12.check.${row.key}`) }}</span>
              <span class="off">{{ t('lb12.check.off', { units: one.format(row.off) }) }}</span>
              <span
                class="bar"
                aria-hidden="true"
                :style="{ transform: `scaleX(${row.share})` }"
              />
            </li>
          </ul>
          <p
            class="bench-note"
            data-testid="forecast-verdict"
          >
            {{ outlook.check.beatsSimple ? t('lb12.check.wins') : t('lb12.check.loses') }}
          </p>
        </div>

        <div class="bench-side">
          <h2>{{ t('lb12.order.title') }}</h2>
          <div class="bench-field">
            <label for="lb12-stock">{{ t('lb12.order.stock') }} <output for="lb12-stock">{{ t('lb12.order.units', { units: number.format(stock) }) }}</output></label>
            <input
              id="lb12-stock"
              v-model.number="stock"
              type="range"
              min="0"
              :max="mostStock"
              :step="mostStock > 400 ? 10 : 1"
            >
          </div>
          <div class="bench-field">
            <label for="lb12-delivery">{{ t('lb12.order.delivery') }} <output for="lb12-delivery">{{ t('lb12.order.days', { days: delivery }) }}</output></label>
            <input
              id="lb12-delivery"
              v-model.number="delivery"
              type="range"
              min="1"
              max="21"
            >
          </div>
          <div role="status">
            <p class="when lb-display">
              {{ orderWhen }}
            </p>
            <p v-if="reorder.orderIn < HORIZON">
              {{ t('lb12.order.amount') }}: <strong>{{ t('lb12.order.units', { units: number.format(reorder.units) }) }}</strong>
            </p>
            <p>{{ outWhen }}</p>
          </div>
          <p class="bench-hint">
            {{ t('lb12.order.rule') }}
          </p>
        </div>
      </div>
    </template>
  </LabBench>
</template>

<style scoped>
.own {
  max-width: 34rem;
}

.spread {
  justify-content: space-between;
}

.reading {
  font-size: 1.15rem;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.chart {
  --chart-height: clamp(240px, 27vw, 360px);

  border-bottom: 2px solid var(--lb-ink);
}

/* The slider runs under the chart from edge to edge: the thumb stands below the day it reads. */
.scrub {
  width: calc(100% + 16px);
  height: 40px;
  margin: -14px -8px -4px;
  accent-color: var(--lb-ink);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  padding: 0;
  font-size: 15px;
  list-style: none;
}

.legend li {
  display: flex;
  gap: 10px;
  align-items: center;
}

.key {
  flex: none;
  width: 28px;
  border-top: 2.5px solid var(--lb-ink);
}

.ahead {
  display: grid;
  align-items: center;
  height: 14px;
  background: color-mix(in srgb, var(--lb-ink) 18%, transparent);
  border-top: 0;
}

.ahead::after {
  content: '';
  border-top: 2px dashed var(--lb-ink);
}

.check {
  border-top: 2.5px dashed var(--lb-series-2);
}

summary {
  padding: 8px 0;
  font-weight: 650;
  cursor: pointer;
}

.checks {
  display: grid;
  gap: 16px;
  padding: 0;
  list-style: none;
}

.checks li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 4px 16px;
}

.checks li:first-child {
  font-weight: 700;
}

.off {
  font-variant-numeric: tabular-nums;
}

.bar {
  grid-column: 1 / -1;
  height: 16px;
  background: var(--lb-graphite);
  transform-origin: left;
  transition: transform 260ms var(--lb-ease);
}

.checks li:first-child .bar {
  background: var(--lb-ink);
}

.when {
  margin-bottom: 10px;
  font-size: clamp(1.5rem, 2.2vw, 2.1rem);
}
</style>
