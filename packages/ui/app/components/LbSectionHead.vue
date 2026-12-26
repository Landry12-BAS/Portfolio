<script setup lang="ts">
// <LbSectionHead>: a numbered section heading in the datasheet style ("3 · Build order").
withDefaults(defineProps<{
  /** Section number, datasheet style. */
  num: string | number
  title: string
  /** Heading level, so the outline stays correct wherever the section sits. */
  level?: 2 | 3
}>(), {
  level: 2,
})
</script>

<template>
  <div class="lb-sec">
    <span
      class="lb-sec__num"
      aria-hidden="true"
    >{{ num }}</span>
    <component
      :is="`h${level}`"
      class="lb-sec__title"
    >
      {{ title }}
    </component>
  </div>
</template>

<style scoped>
.lb-sec {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding-top: 14px;
  margin-bottom: 18px;
  border-top: 2px solid var(--lb-ink);
}

.lb-sec__num {
  font-size: 15px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--lb-graphite);
}

.lb-sec__title {
  font-size: 1.35rem;
  font-weight: 750;
  font-stretch: 85%;
  line-height: 1.15;
}
</style>
