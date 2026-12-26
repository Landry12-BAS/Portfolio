<script setup lang="ts">
// <LbPill>: a small status label, such as a system's phase or its back end.
withDefaults(defineProps<{
  /** `solid` marks the current or most important state, `dashed` a later one. */
  variant?: 'outline' | 'solid' | 'dashed'
}>(), {
  variant: 'outline',
})
</script>

<template>
  <span
    class="lb-pill"
    :class="`lb-pill--${variant}`"
  ><slot /></span>
</template>

<style scoped>
.lb-pill {
  display: inline-block;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.2;
  white-space: nowrap;
  border: 1.5px solid var(--lb-ink);
  border-radius: 999px;
}

.lb-pill--solid {
  background: var(--lb-ink);
  color: var(--lb-sheet);
}

.lb-pill--dashed {
  border-style: dashed;
}
</style>
