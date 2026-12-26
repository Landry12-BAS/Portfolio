<script setup lang="ts">
// <LbSpecTable>: a two-column datasheet table (parameter, value) with row headers, so
// screen readers announce each value with its parameter.
import type { SpecRow } from '../types/components'

defineProps<{
  rows: SpecRow[]
  /** Column headers, datasheet style: the parameter, then its value. */
  columns: [string, string]
  caption?: string
}>()
</script>

<template>
  <div class="lb-spec">
    <table>
      <caption v-if="caption">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ columns[0] }}
          </th>
          <th
            scope="col"
            class="lb-spec__value"
          >
            {{ columns[1] }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.label"
        >
          <th scope="row">
            {{ row.label }}
          </th>
          <td class="lb-spec__value">
            {{ row.value }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.lb-spec {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 15.5px;
  line-height: 1.4;
}

caption {
  padding-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  caption-side: top;
  color: var(--lb-graphite);
}

thead th {
  padding: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  vertical-align: bottom;
  color: var(--lb-graphite);
  border-bottom: 2px solid var(--lb-ink);
}

tbody th,
tbody td {
  padding: 11px 0;
  vertical-align: baseline;
  border-bottom: 1px solid var(--lb-rule);
}

tbody th {
  padding-right: 16px;
  font-weight: 400;
  text-align: left;
}

.lb-spec__value {
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

/* A short value stays on one line; a long one wraps rather than pushing the table wider than a phone. */
@media (min-width: 640px) {
  .lb-spec__value {
    white-space: nowrap;
  }
}
</style>
