<script setup lang="ts">
// The error page, in the visitor's language: one message for an address with nothing behind it (a real 404), another
// for anything else. The way back is a plain link and not a script, so it works even when the scripts are what failed.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()

const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => (notFound.value ? t('error.notFound') : t('error.generic')) })
</script>

<template>
  <NuxtLayout>
    <section class="error lb-wrap">
      <p>
        {{ t('error.code', { code: error.statusCode }) }}
      </p>
      <h1 class="lb-display">
        {{ notFound ? t('error.notFound') : t('error.generic') }}
      </h1>
      <p v-if="notFound">
        {{ t('error.notFoundText') }}
      </p>
      <p v-else>
        {{ t('error.genericText') }}
      </p>
      <a
        class="lb-button"
        :href="localePath('/')"
      >
        {{ t('error.back') }}
      </a>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.error {
  display: grid;
  gap: 22px;
  justify-items: start;
  padding-block: clamp(48px, 9vw, 140px);
}

h1 {
  max-width: 20ch;
  font-size: clamp(2.2rem, 4.4vw, 4rem);
}

p {
  max-width: 56ch;
  font-size: 1.15rem;
}
</style>
