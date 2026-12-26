<script setup lang="ts">
// <StageRoute>: LB-11 at a glance, and for real: the planner untangles a day of deliveries in the visitor's browser
// the first time the map comes into view, with the kilometres falling beside it.
import { dayOf, OPENING_DAY } from '#shared/labs/route'

const STOPS = dayOf(OPENING_DAY.seed, OPENING_DAY.stops)
const FLEET = OPENING_DAY.fleet

const { t, locale } = useI18n()
const root = ref<HTMLElement | null>(null)
const { progress, listed, listedKm, running, plan } = useRoutePlan(() => ({ stops: STOPS, fleet: FLEET }))
useOnceVisible(root, plan)

const whole = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }))
const km = computed(() => progress.value?.km ?? listedKm.value)
const saved = computed(() => (progress.value?.done ? t('stage.route.saved', { km: whole.value.format(listedKm.value - km.value), stops: STOPS.length }) : ''))
</script>

<template>
  <figure
    ref="root"
    class="route"
  >
    <LabRouteMap
      :stops="STOPS"
      :plan="progress?.plan ?? listed"
      :label="t('stage.route.map', { vans: FLEET.vans, stops: STOPS.length })"
    />
    <figcaption>
      <p class="figure">
        <span>{{ progress ? t('stage.route.planned') : t('stage.route.listed') }}</span>
        <strong class="lb-display">{{ t('stage.route.km', { km: whole.format(km) }) }}</strong>
      </p>
      <p
        class="saved"
        role="status"
      >
        {{ saved }}
      </p>
      <button
        type="button"
        class="lb-button lb-button--plain"
        :disabled="running"
        @click="plan"
      >
        {{ t('stage.route.replay') }}
      </button>
    </figcaption>
  </figure>
</template>

<style scoped>
.route {
  display: grid;
  gap: 16px;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  align-items: flex-end;
}

.figure span {
  display: block;
  font-size: 15px;
}

.figure strong {
  display: block;
  min-width: 3.6em;
  font-size: clamp(2rem, 3vw, 2.8rem);
  font-variant-numeric: tabular-nums;
}

.saved {
  flex: 1 1 12rem;
  min-height: 3em;
  align-content: end;
}

.lb-button:disabled {
  color: var(--p-soft);
  border-color: currentColor;
}
</style>
