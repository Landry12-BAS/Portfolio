<script setup lang="ts">
// <HomeFeatured>: the project the home page opens with, on a wide panel of its cobalt: its name with its picture, what
// it does in one sentence, the way into the demo and the way to its page, and beside them the recorded run. On a narrow
// screen the run comes last, so the name and the demo are the first things there.
import { LbIcon } from '@lb/icons'

import picture from '~/assets/home/incident-commander-telemetry-module.webp'

import { FEATURED } from '#shared/data/shelf'

const { t } = useI18n()
const projects = useDatasheets()
const project = computed(() => projects.value.find(item => item.slug === FEATURED)!)
</script>

<template>
  <article
    class="featured lb-stock"
    :data-project="FEATURED"
    data-sheet=""
    aria-labelledby="featured-title"
  >
    <div class="words">
      <!-- Decoration: the name beside it says what it is. -->
      <img
        class="picture"
        :src="picture"
        alt=""
        width="144"
        height="144"
        decoding="async"
      >
      <h2
        id="featured-title"
        class="lb-display"
      >
        {{ project.name }}
      </h2>
      <p class="does">
        {{ t('home.featured.text') }}
      </p>
      <p class="ways">
        <NuxtLinkLocale
          class="lb-button"
          :to="`/systems/${FEATURED}/board`"
        >
          {{ t('home.featured.run') }}
          <LbIcon
            name="arrow-right"
            :size="18"
            tone="mono"
          />
        </NuxtLinkLocale>
        <NuxtLinkLocale
          class="lb-button lb-button--plain"
          :to="`/systems/${FEATURED}`"
        >
          {{ t('home.featured.how') }}
        </NuxtLinkLocale>
      </p>
    </div>
    <HomeTimeline />
  </article>
</template>

<style scoped>
.featured {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: clamp(32px, 5vw, 84px);
  align-items: stretch;
  padding: clamp(20px, 3.4vw, 48px);
  border-radius: 14px;
}

/* The picture is level with the top of the run beside it, and the two ways in stand on its base line. */
.words {
  display: grid;
  grid-template-rows: auto auto auto 1fr;
  justify-items: start;
}

.picture {
  display: block;
}

h2 {
  margin-top: 28px;
  font-size: clamp(2.4rem, 4.6vw, 4.4rem);
}

.does {
  max-width: 34ch;
  margin-top: 18px;
  font-size: clamp(1.1rem, 1.4vw, 1.3rem);
  line-height: 1.45;
}

.ways {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-self: end;
  padding-top: 30px;
}

@media (max-width: 900px) {
  .featured {
    grid-template-columns: minmax(0, 1fr);
  }

  .picture {
    width: 112px;
    height: 112px;
  }

  h2 {
    margin-top: 20px;
  }
}

@media (max-width: 520px) {
  .featured {
    padding: 20px 16px 16px;
  }

  .picture {
    width: 88px;
    height: 88px;
  }

  .ways {
    width: 100%;
  }

  .ways .lb-button {
    flex: 1 1 auto;
  }
}
</style>
