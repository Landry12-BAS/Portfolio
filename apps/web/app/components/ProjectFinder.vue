<script setup lang="ts">
// <ProjectFinder>: the field that finds a project from what a visitor needs done, said in their own words. The model
// behind it is small and trains in this browser (composables/useFinder.ts), so nothing typed here leaves the page. The
// home page's Engineering Lab and the page of all projects both show it; on the second one the shelf moves with it.
import { LbIcon } from '@lb/icons'

import { useFinder } from '~/composables/useFinder'

const props = defineProps<{
  /** Whether the model trains as soon as the page is idle, and not only once a visitor turns to the field. */
  eager?: boolean
}>()

/** What the visitor said. */
const said = defineModel<string>({ default: '' })

const { t } = useI18n()
const localePath = useLocalePath()
const projects = useDatasheets()
const { finder, start, sharesFor, bestOf } = useFinder()

const examples = computed(() => (['refund', 'van', 'stock', 'drawing'] as const).map(key => t(`finder.example.${key}`)))
const shares = computed(() => sharesFor(said.value))
const best = computed(() => (shares.value ? bestOf(shares.value) : undefined))
const bestName = computed(() => (best.value ? projects.value[best.value.row]?.name : undefined))

// One line under the field says where things stand: what the model is, that it is training, or what it found.
const status = computed(() => {
  if (!finder.value) return said.value ? t('finder.training') : t('finder.hint')
  if (!shares.value) return t('finder.hint')
  return best.value && bestName.value
    ? t('finder.match', { name: bestName.value, share: Math.round(best.value.share * 100) })
    : t('finder.unsure')
})

/** Opens the best match, if there is one: what pressing Enter in the field does. */
async function openBest() {
  if (best.value) await navigateTo(localePath(`/systems/${best.value.label}`))
}

onMounted(() => {
  if (props.eager) start()
})
// An example can be pressed without the field taking the focus (Safari does not focus a pressed button).
watch(said, start)
</script>

<template>
  <form
    class="finder"
    role="search"
    @submit.prevent="openBest"
    @focusin="start"
  >
    <label for="finder">{{ t('finder.label') }}</label>
    <div class="field">
      <input
        id="finder"
        v-model="said"
        type="text"
        maxlength="160"
        autocomplete="off"
        enterkeyhint="go"
        :placeholder="t('finder.placeholder')"
        aria-describedby="finder-status"
      >
      <button
        v-if="best && bestName"
        type="submit"
        class="lb-button go"
      >
        <span>{{ t('finder.open', { name: bestName }) }}</span>
        <LbIcon
          name="arrow-right"
          :size="18"
          tone="mono"
        />
      </button>
    </div>
    <p
      id="finder-status"
      class="status"
      role="status"
    >
      {{ status }}
    </p>
    <ul
      class="examples"
      :aria-label="t('finder.examples')"
    >
      <li
        v-for="example in examples"
        :key="example"
      >
        <button
          type="button"
          :aria-pressed="said === example"
          @click="said = said === example ? '' : example"
        >
          {{ example }}
        </button>
      </li>
    </ul>
  </form>
</template>

<style scoped>
.finder {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.finder label {
  font-size: 1.1rem;
  font-weight: 650;
  line-height: 1.3;
}

.field {
  position: relative;
  display: flex;
  background: var(--lb-sheet);
  border: 1.5px solid var(--lb-ink);
  border-radius: 3px;
}

.field:focus-within {
  outline: 3px solid var(--lb-signal);
  outline-offset: 2px;
}

.field input {
  flex: 1 1 auto;
  min-width: 0;
  height: 56px;
  padding: 0 16px;
  font: 500 19px/1 var(--lb-font-sans);
  color: var(--lb-ink);
  background: transparent;
  border: 0;
  outline: none;
}

.field input::placeholder {
  color: var(--lb-graphite);
  opacity: 1;
}

.go {
  flex: none;
  max-width: 60%;
  min-height: 0;
  margin: 5px;
  padding: 0 14px;
  font-size: 15px;
}

.go span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Two lines are kept for it, so that the page does not move when the answer is longer than the hint. */
.status {
  min-height: 2.9em;
  max-width: 70ch;
  font-size: 15px;
  line-height: 1.45;
  text-wrap: pretty;
  color: var(--lb-graphite);
}

.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.examples button {
  min-height: 36px;
  padding: 0 12px;
  font: 550 14.5px/1.2 var(--lb-font-sans);
  color: var(--lb-ink);
  background: var(--lb-shade);
  border: 0;
  border-radius: 3px;
  cursor: pointer;
}

.examples button:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.examples button[aria-pressed="true"] {
  color: var(--lb-sheet);
  background: var(--lb-ink);
}

@media (max-width: 480px) {
  .go {
    padding: 0 12px;
  }

  .go span {
    position: absolute;
    width: 1px;
    height: 1px;
    clip: rect(0 0 0 0);
  }

  .examples button {
    min-height: 40px;
  }
}
</style>
