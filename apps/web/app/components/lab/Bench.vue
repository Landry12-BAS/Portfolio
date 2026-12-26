<script setup lang="ts">
// <LabBench>: the sheet a demo that runs in the browser stands on. It names itself for screen readers and says, at
// its foot, what matters most about such a demo: nothing entered here leaves the page.
import { LbIcon } from '@lb/icons'
import { useI18n } from 'vue-i18n'

defineProps<{
  /** The project's name, for screen readers. */
  name: string
}>()

const { t } = useI18n()
</script>

<template>
  <section
    class="bench"
    :aria-label="t('lab.bench', { name })"
  >
    <slot />
    <p class="bench-stays bench-ruled">
      <LbIcon
        name="redact"
        :size="22"
      />
      {{ t('lab.stays') }}
    </p>
  </section>
</template>

<style src="./bench.css"></style>
