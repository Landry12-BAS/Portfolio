<script setup lang="ts">
// <LabShareBars>: how a model splits its answer between the choices it has: a row for each, with its share as a bar
// and in words. The highest is set in bold. It draws in the ink of whatever it stands on.
defineProps<{
  rows: readonly { key: string, name: string, share: number }[]
}>()
</script>

<template>
  <ul class="shares">
    <li
      v-for="row in rows"
      :key="row.key"
      :class="{ top: row.share > 0 && row.share === Math.max(...rows.map(item => item.share)) }"
    >
      <span class="name">{{ row.name }}</span>
      <span
        class="track"
        aria-hidden="true"
      ><span
        class="bar"
        :style="{ transform: `scaleX(${row.share})` }"
      /></span>
      <span class="number">{{ Math.round(row.share * 100) }} %</span>
    </li>
  </ul>
</template>

<style scoped>
/* The rows share one set of columns, so every bar starts at the same place whatever the length of its name. */
.shares {
  display: grid;
  grid-template-columns: minmax(5.5rem, max-content) minmax(0, 1fr) 3.4em;
  gap: 8px 12px;
  padding: 0;
  list-style: none;
}

.shares li {
  display: grid;
  grid-template-columns: subgrid;
  grid-column: 1 / -1;
  align-items: center;
}

.name::first-letter {
  text-transform: uppercase;
}

.track {
  display: block;
  height: 16px;
  background: color-mix(in srgb, currentColor 14%, transparent);
}

.bar {
  display: block;
  height: 100%;
  background: currentColor;
  transform-origin: left;
  transition: transform 180ms var(--lb-ease);
}

.number {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.top {
  font-weight: 750;
}
</style>
