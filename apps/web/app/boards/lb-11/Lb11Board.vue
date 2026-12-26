<script setup lang="ts">
// LB-11's demo, the Route Planner: a day of deliveries on a map, as many vans as the visitor likes, and a search that
// untangles the rounds while they watch. Every change of the day plans it again, so the cost of one more delivery, or
// one van less, shows at once. The plan is compared with the two people make without a planner: the order of the list,
// and always the nearest place next. Nothing here calls a server.
import { LbIcon } from '@lb/icons'
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { findSystemIn } from '#shared/data/datasheets'
import { randomFrom, wholeBelow } from '#shared/labs/random'
import { crates, dayOf, fits, MAP, OPENING_DAY, planByNearest, planKm, roundKm } from '#shared/labs/route'
import type { Stop } from '#shared/labs/route'
import { useLocaleCode } from '~/composables/useDatasheets'
import { useRoutePlan } from '~/composables/useRoutePlan'

/** The most deliveries a day can have, vans, and crates a van can be set to carry: what the project's page promises. */
const MOST_STOPS = 30
const MOST_VANS = 6
const CAPACITY = { least: 10, most: 60 } as const
/** How many changes the search tries, for the progress line. */
const ALL_CHANGES = 240_000

const { t, locale } = useI18n()
const code = useLocaleCode()
const name = computed(() => findSystemIn('lb-11', code.value)?.name ?? '')

// Every name the town has, so that a delivery the visitor adds gets one that is free.
const TOWN = dayOf(1, MOST_STOPS).map(stop => stop.name)

const stops = ref<Stop[]>(dayOf(OPENING_DAY.seed, OPENING_DAY.stops))
const fleet = reactive<{ vans: number, capacity: number }>({ ...OPENING_DAY.fleet })
const chosen = ref<number>()
let day = OPENING_DAY.seed as number
let added = 0

const { progress, listed, listedKm, running, plan, reset } = useRoutePlan(() => ({ stops: stops.value, fleet: { ...fleet } }))
// Once the visitor has asked for a plan, they get one for every change they make.
const wanted = ref(false)

const shownPlan = computed(() => (progress.value?.plan.length === fleet.vans ? progress.value.plan : listed.value))
const km = computed(() => progress.value?.km ?? listedKm.value)
const nearestKm = computed(() => planKm(stops.value, planByNearest(stops.value, { ...fleet })))
const dayCrates = computed(() => stops.value.reduce((sum, stop) => sum + stop.crates, 0))
const possible = computed(() => fits(stops.value, fleet))

const whole = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }))
const tenth = computed(() => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))

const rows = computed(() => {
  const planned = progress.value?.done ? progress.value.km : undefined
  const longest = Math.max(listedKm.value, nearestKm.value, planned ?? 0, 1)
  return [
    { key: 'listed', km: listedKm.value },
    { key: 'nearest', km: nearestKm.value },
    { key: 'planned', km: planned },
  ].map(row => ({ ...row, name: t(`lb11.compare.${row.key}`), value: row.km === undefined ? t('lb11.compare.waiting') : t('lb11.km', { km: tenth.value.format(row.km) }), share: (row.km ?? 0) / longest }))
})
const verdict = computed(() => {
  if (!progress.value?.done) return ''
  const saved = nearestKm.value - progress.value.km
  return saved >= 0.1 ? t('lb11.compare.saved', { km: tenth.value.format(saved) }) : t('lb11.compare.same')
})

const rounds = computed(() => shownPlan.value.map((round, van) => {
  const load = crates(stops.value, round)
  const facts = { km: tenth.value.format(roundKm(stops.value, round)), crates: load, capacity: fleet.capacity }
  return {
    van: van + 1,
    names: round.map(index => stops.value[index]?.name ?? ''),
    text: round.length === 0 ? t('lb11.rounds.empty') : load > fleet.capacity ? t('lb11.rounds.over', facts) : t('lb11.rounds.load', facts),
    over: load > fleet.capacity,
  }
}))
const vanOf = computed(() => stops.value.map((_, index) => shownPlan.value.findIndex(round => round.includes(index)) + 1))

/** Asks for a plan, now and after every change from here on. */
function start() {
  wanted.value = true
  plan()
}

/** Shows the day as it was written down, and waits to be asked again. */
function backToList() {
  wanted.value = false
  reset()
}

/** Puts a delivery on the map: where the visitor pressed, or somewhere in town. */
function add(place?: { x: number, y: number }) {
  if (stops.value.length >= MOST_STOPS) return
  added += 1
  const random = randomFrom(day * 1_000 + added)
  const taken = new Set(stops.value.map(stop => stop.name))
  const at = place ?? { x: 3 + random() * (MAP.width - 6), y: 3 + random() * (MAP.height - 6) }
  stops.value = [...stops.value, {
    name: TOWN.find(free => !taken.has(free)) ?? TOWN[0]!,
    x: Math.round(at.x * 10) / 10,
    y: Math.round(at.y * 10) / 10,
    crates: 1 + wholeBelow(random, 5),
  }]
}

/** Takes a delivery off the day. */
function remove(index: number) {
  chosen.value = undefined
  stops.value = stops.value.filter((_, at) => at !== index)
}

/** Makes up another day of the same size. */
function newDay() {
  day += 1
  chosen.value = undefined
  stops.value = dayOf(day, Math.max(stops.value.length, 12))
}

// A changed day makes the old plan wrong: plan it again, or go back to the list if no plan was asked for.
watch([stops, () => fleet.vans, () => fleet.capacity], () => (wanted.value ? plan() : reset()))
</script>

<template>
  <LabBench :name="name">
    <div class="bench-split">
      <div class="bench-part">
        <h2>{{ t('lb11.title') }}</h2>
        <p>{{ t('lb11.intro') }}</p>
        <LabRouteMap
          editable
          class="map"
          :stops="stops"
          :plan="shownPlan"
          :chosen="chosen"
          :label="t('lb11.map', { stops: stops.length, vans: fleet.vans })"
          @add="add"
        />
        <div class="bench-row">
          <button
            type="button"
            class="lb-button"
            :disabled="running || stops.length === 0"
            @click="start"
          >
            {{ running ? t('lb11.running') : progress ? t('lb11.again') : t('lb11.start') }}
          </button>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="!progress"
            @click="backToList"
          >
            {{ t('lb11.asListed') }}
          </button>
          <button
            type="button"
            class="lb-button lb-button--plain"
            @click="newDay"
          >
            {{ t('lb11.newDay') }}
          </button>
        </div>
      </div>

      <div class="bench-side">
        <p
          class="bench-figure"
          data-testid="route-km"
        >
          <span>{{ t('lb11.now') }}</span>
          <strong>{{ t('lb11.km', { km: whole.format(km) }) }}</strong>
        </p>
        <p class="bench-hint tried">
          {{ t('lb11.tried', { tried: whole.format(progress?.tried ?? 0), all: whole.format(ALL_CHANGES) }) }}
        </p>
        <div class="bench-field">
          <label for="lb11-vans">{{ t('lb11.vans') }} <output for="lb11-vans">{{ fleet.vans }}</output></label>
          <input
            id="lb11-vans"
            v-model.number="fleet.vans"
            type="range"
            min="1"
            :max="MOST_VANS"
          >
        </div>
        <div class="bench-field">
          <label for="lb11-capacity">{{ t('lb11.capacity') }} <output for="lb11-capacity">{{ fleet.capacity }}</output></label>
          <input
            id="lb11-capacity"
            v-model.number="fleet.capacity"
            type="range"
            :min="CAPACITY.least"
            :max="CAPACITY.most"
          >
        </div>
        <p
          v-if="!possible"
          class="bench-note"
          role="status"
        >
          {{ t('lb11.tooMuch', { crates: dayCrates, room: fleet.vans * fleet.capacity }) }}
        </p>
      </div>
    </div>

    <div class="bench-halves bench-ruled">
      <div class="bench-part">
        <h2>{{ t('lb11.compare.title') }}</h2>
        <ul class="compare">
          <li
            v-for="row in rows"
            :key="row.key"
            :class="{ ours: row.key === 'planned' }"
          >
            <span>{{ row.name }}</span>
            <span class="value">{{ row.value }}</span>
            <span
              class="bar"
              aria-hidden="true"
              :style="{ transform: `scaleX(${row.share})` }"
            />
          </li>
        </ul>
        <p role="status">
          {{ verdict }}
        </p>

        <h2 class="later">
          {{ t('lb11.rounds.title') }}
        </h2>
        <ul class="rounds">
          <li
            v-for="round in rounds"
            :key="round.van"
          >
            <span
              class="number"
              aria-hidden="true"
              :style="{ borderColor: `var(--lb-series-${round.van})` }"
            >{{ round.van }}</span>
            <div>
              <h3>{{ t('lb11.rounds.van', { van: round.van }) }}</h3>
              <p :class="{ over: round.over }">
                {{ round.text }}
              </p>
              <p class="bench-hint">
                {{ round.names.join(', ') }}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div class="bench-part">
        <div class="bench-row heading">
          <h2>{{ t('lb11.list.title') }}</h2>
          <button
            type="button"
            class="lb-button lb-button--plain"
            :disabled="stops.length >= MOST_STOPS"
            @click="add()"
          >
            {{ t('lb11.list.add') }}
          </button>
        </div>
        <p
          v-if="stops.length >= MOST_STOPS"
          class="bench-hint"
        >
          {{ t('lb11.list.full') }}
        </p>
        <p v-if="stops.length === 0">
          {{ t('lb11.list.empty') }}
        </p>
        <div
          v-else
          class="bench-scroll"
          tabindex="0"
          role="region"
          :aria-label="t('lb11.list.title')"
        >
          <table class="bench-table">
            <thead>
              <tr>
                <th scope="col">
                  {{ t('lb11.list.name') }}
                </th>
                <th
                  scope="col"
                  class="bench-number"
                >
                  {{ t('lb11.list.crates') }}
                </th>
                <th
                  scope="col"
                  class="bench-number"
                >
                  {{ t('lb11.list.van') }}
                </th>
                <td />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(stop, index) in stops"
                :key="stop.name"
                @pointerenter="chosen = index"
                @pointerleave="chosen = undefined"
                @focusin="chosen = index"
                @focusout="chosen = undefined"
              >
                <th scope="row">
                  {{ stop.name }}
                </th>
                <td class="bench-number">
                  {{ stop.crates }}
                </td>
                <td class="bench-number">
                  {{ vanOf[index] || '' }}
                </td>
                <td class="act">
                  <button
                    type="button"
                    class="take"
                    :aria-label="t('lb11.list.remove', { name: stop.name })"
                    @click="remove(index)"
                  >
                    <LbIcon
                      name="close"
                      :size="18"
                      tone="mono"
                    />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </LabBench>
</template>

<style scoped>
.map {
  border: 1px solid var(--lb-rule);
}

.tried {
  margin-top: -14px;
  font-variant-numeric: tabular-nums;
}

.compare {
  display: grid;
  gap: 16px;
  padding: 0;
  list-style: none;
}

.compare li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 4px 16px;
}

.value {
  font-variant-numeric: tabular-nums;
}

.bar {
  grid-column: 1 / -1;
  height: 16px;
  background: var(--lb-graphite);
  transform-origin: left;
  transition: transform 260ms var(--lb-ease);
}

.ours {
  font-weight: 700;
}

.ours .bar {
  background: var(--lb-ink);
}

.later {
  margin-top: 18px;
}

.rounds {
  display: grid;
  gap: 18px;
  padding: 0;
  list-style: none;
}

.rounds li {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 14px;
}

.number {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-weight: 750;
  border: 3px solid;
  border-radius: 50%;
}

.over {
  font-weight: 700;
}

.heading {
  justify-content: space-between;
}

.act {
  width: 44px;
  padding-block: 0;
}

.take {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  color: var(--lb-ink);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 3px;
}

.take:hover {
  background: var(--p-tint);
}
</style>
