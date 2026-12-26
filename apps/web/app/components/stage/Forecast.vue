<script setup lang="ts">
// <StageForecast>: LB-12 at a glance: two months of a product's sales, the next four weeks with their range, and how
// far off the method was on four weeks it had not seen. The forecast is worked out here, not stored.
import { outlookOf, salesOf } from '#shared/labs/forecast'

const { t, locale } = useI18n()
const sales = salesOf('weekend')
const outlook = outlookOf(sales)
const one = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
</script>

<template>
  <figure class="forecast">
    <div class="names">
      <span>{{ t('stage.forecast.sold') }}</span>
      <span>{{ t('stage.forecast.ahead') }}</span>
    </div>
    <LabForecastChart
      class="drawing"
      :sales="sales.slice(-56)"
      :ahead="outlook.days"
      :label="t('stage.forecast.chart')"
    />
    <figcaption>
      {{ t('stage.forecast.check', { off: one.format(outlook.check.offBy), simple: one.format(outlook.check.simpleOffBy) }) }}
    </figcaption>
  </figure>
</template>

<style scoped>
.forecast {
  display: grid;
  gap: 10px;
}

/* The names stand over their parts of the chart: eight weeks sold, then four ahead. */
.names {
  display: grid;
  grid-template-columns: 2fr 1fr;
  font-weight: 650;
}

.drawing {
  --chart-height: clamp(220px, 24vw, 300px);

  width: calc(100% + var(--bleed-start, 0px) + var(--bleed-end, 0px));
  margin-inline: calc(var(--bleed-start, 0px) * -1) calc(var(--bleed-end, 0px) * -1);
  border-bottom: 2px solid var(--p-ink);
}

figcaption {
  max-width: 56ch;
  font-size: 15.5px;
}
</style>
