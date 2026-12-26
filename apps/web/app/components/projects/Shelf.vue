<script setup lang="ts">
// <ProjectsShelf>: the first screen of the page of all projects: the ten side by side like folders on a shelf, each a
// link to its page. They are plain, and only the open one shows its colour: the one under the pointer or the focus, or
// the one that fits. Saying what you need done sets them moving: a small model, trained in this browser a moment ago,
// gives each project its share, and the spines widen by it. Without scripts the page is ten links. On a narrow screen
// the spines lie down as rows.
import { LbIcon } from '@lb/icons'

import { useFinder } from '~/composables/useFinder'

/** The width of a spine at rest, and of the open one, as shares of the row. */
const REST = 1
const OPEN = 5.2
/** The project that stands open until the visitor picks one: the one the field's own example describes. */
const AT_REST = 'lb-11'

const { t, locale } = useI18n()
const projects = useDatasheets()
const { finder, sharesFor, bestOf } = useFinder()

const said = ref('')
// The spine under the pointer or the focus.
const pointed = ref<number>()

const shares = computed(() => sharesFor(said.value))
const best = computed(() => (shares.value ? bestOf(shares.value) : undefined))
const open = computed(() => pointed.value ?? best.value?.row ?? (shares.value ? undefined : projects.value.findIndex(project => project.slug === AT_REST)))

const numbers = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }))

/** A share as a whole number of hundredths. */
function percent(share: number): number {
  return Math.round(share * 100)
}

/** How wide a spine stands: by its share while there is something to answer, else open or at rest. */
function widthOf(index: number): number {
  const share = shares.value?.[index]
  if (share !== undefined && pointed.value === undefined) return 0.55 + share * 9
  return open.value === index ? OPEN : REST
}

// New words move the shelf again, whatever the pointer rests on.
watch(said, () => {
  pointed.value = undefined
})
</script>

<template>
  <section class="hero">
    <div class="intro lb-wrap">
      <h1 class="lb-display">
        {{ t('projects.heading') }}
      </h1>
      <div class="ask">
        <p class="lede">
          {{ t('projects.lede') }}
        </p>
        <ProjectFinder
          v-model="said"
          eager
        />
      </div>
    </div>

    <nav
      class="shelf-frame"
      :aria-label="t('projects.shelf')"
    >
      <ol
        class="shelf"
        @pointerleave="pointed = undefined"
      >
        <li
          v-for="(project, index) in projects"
          :key="project.slug"
          class="spine"
          :class="{ open: open === index }"
          :data-project="project.slug"
          data-sheet=""
          :style="{ '--grow': widthOf(index), '--letters': project.name.length }"
          @pointerenter="pointed = $event.pointerType === 'mouse' ? index : pointed"
          @focusin="pointed = index"
          @focusout="pointed = undefined"
        >
          <NuxtLinkLocale :to="`/systems/${project.slug}`">
            <span
              class="upright"
              aria-hidden="true"
            >{{ project.name }}</span>
            <span class="card">
              <span class="name lb-display">{{ project.name }}</span>
              <span class="does">{{ project.function }}</span>
            </span>
            <span
              class="foot"
              aria-hidden="true"
            >
              <span
                v-if="shares"
                class="share"
              >{{ percent(shares[index] ?? 0) }}<small>%</small></span>
              <LbIcon
                v-if="open === index"
                class="go-in"
                name="arrow-right"
                :size="24"
                tone="mono"
              />
            </span>
          </NuxtLinkLocale>
        </li>
      </ol>
    </nav>

    <p class="trained lb-wrap">
      <template v-if="finder">
        {{ t('finder.trained', { sentences: numbers.format(finder.sentences), seconds: numbers.format(finder.seconds), right: finder.right, total: finder.total }) }}
        <NuxtLinkLocale to="/systems/lb-14/board">
          {{ t('finder.how') }}
        </NuxtLinkLocale>
      </template>
      <template v-else>
        {{ t('finder.training') }}
      </template>
    </p>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-rows: auto minmax(320px, 1fr) auto;
  min-height: calc(100vh - var(--lb-bar));
  min-height: calc(100svh - var(--lb-bar));
}

.intro {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 24px clamp(40px, 7vw, 120px);
  align-items: start;
  padding-block: clamp(32px, 6vh, 72px) clamp(28px, 5vh, 56px);
}

h1 {
  max-width: 22ch;
  font-size: clamp(2.2rem, 3.5vw, 3.5rem);
}

.ask {
  display: grid;
  gap: 18px;
  min-width: 0;
}

.lede {
  max-width: 46ch;
  font-size: 17.5px;
  line-height: 1.5;
}

/* The shelf. Each spine takes its share of the row; its upright name is sized to fit its height, so a long Czech
   name is set smaller rather than cut. */
.shelf-frame {
  min-width: 0;
}

.shelf {
  display: flex;
  height: 100%;
  padding: 0;
  list-style: none;
  border-block: 1px solid var(--lb-rule);
}

.spine {
  position: relative;
  flex: var(--grow, 1) 1 0;
  min-width: 0;
  overflow: hidden;
  color: var(--lb-ink);
  transition: flex-grow 520ms cubic-bezier(0.22, 0.8, 0.2, 1);
  container-type: size;
}

.spine + .spine {
  border-left: 1px solid var(--lb-rule);
}

.spine.open {
  color: var(--p-ink);
  background: var(--p-ground);
}

.spine a {
  position: absolute;
  inset: 0;
  display: block;
  color: inherit;
  text-decoration: none;
}

.spine a:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: -7px;
}

.upright {
  position: absolute;
  top: 20px;
  left: 50%;
  font-size: min(25px, calc((100cqh - 84px) / (var(--letters) * 0.56)));
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.015em;
  white-space: nowrap;
  writing-mode: vertical-rl;
  transform: translateX(-50%);
  transition: opacity 120ms linear 160ms;
}

/* The open side of a spine: set at one width whatever the spine is doing, so its lines never break anew while it
   widens. It is out of sight, not gone, while the spine is closed: the link keeps its name. */
.card {
  position: absolute;
  top: 24px;
  left: 28px;
  display: grid;
  gap: 14px;
  width: min(25rem, 100vw - 2 * var(--lb-gutter));
  opacity: 0;
  transition: opacity 120ms linear;
}

.name {
  font-size: clamp(1.8rem, 2.5vw, 2.4rem);
}

.does {
  max-width: 30ch;
  font-size: 17.5px;
  line-height: 1.4;
}

.foot {
  position: absolute;
  bottom: 18px;
  left: 50%;
  display: flex;
  gap: 10px;
  align-items: center;
  transform: translateX(-50%);
}

.share {
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.share small {
  font-size: 0.65em;
}

.open .upright {
  opacity: 0;
  transition-delay: 0ms;
}

.open .card {
  opacity: 1;
  transition: opacity 200ms linear 180ms;
}

.open .foot {
  right: 24px;
  left: 28px;
  transform: none;
}

.go-in {
  margin-left: auto;
}

.trained {
  padding-block: 14px;
  font-size: 14.5px;
  color: var(--lb-graphite);
}

@media (max-width: 1000px) {
  .hero {
    display: block;
    min-height: 0;
  }

  .intro {
    grid-template-columns: minmax(0, 1fr);
    padding-block: 28px 24px;
  }

  h1 {
    font-size: clamp(1.95rem, 7.6vw, 3.2rem);
  }

  .shelf {
    display: block;
    height: auto;
  }

  .spine {
    container-type: normal;
    overflow: visible;
  }

  .spine + .spine {
    border-top: 1px solid var(--lb-rule);
    border-left: 0;
  }

  .spine a {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 14px;
    align-items: center;
    min-height: 52px;
    padding: 10px var(--lb-gutter);
  }

  .upright {
    display: none;
  }

  .card {
    position: static;
    display: contents;
    width: auto;
  }

  .name {
    grid-column: 1;
    grid-row: 1;
    font-size: 1.2rem;
  }

  /* What it does shows under the project that fits, once the visitor has said what they need. */
  .does {
    grid-column: 1 / -1;
    grid-row: 2;
    display: none;
    font-size: 16px;
  }

  .open .does {
    display: block;
  }

  .foot,
  .open .foot {
    position: static;
    display: contents;
  }

  .foot :deep(.go-in) {
    display: none;
  }

  .share {
    grid-column: 2;
    grid-row: 1;
  }
}
</style>
