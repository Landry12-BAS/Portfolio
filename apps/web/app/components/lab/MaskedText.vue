<script setup lang="ts">
// <LabMaskedText>: a text with its personal data covered: each find is a solid bar that carries its label, or, when the
// original is shown, the real words under a mark. It is built from the filter's finds as plain text, never as markup.
import { computed } from 'vue'
import { plainTag, tagsOf } from '#shared/labs/privacy'
import type { Find } from '#shared/labs/privacy'

const props = defineProps<{
  text: string
  finds: readonly Find[]
  /** Whether the real words show. */
  revealed?: boolean
}>()

/** The text cut at its finds: plain pieces, and covered ones with their label. */
const pieces = computed(() => {
  const tags = tagsOf(props.finds)
  const cut: { text: string, label?: string }[] = []
  let read = 0
  for (const [at, find] of props.finds.entries()) {
    cut.push({ text: props.text.slice(read, find.start) })
    cut.push({ text: find.value, label: plainTag(tags[at]!) })
    read = find.end
  }
  cut.push({ text: props.text.slice(read) })
  return cut
})
</script>

<template>
  <p class="masked">
    <template
      v-for="(piece, at) in pieces"
      :key="at"
    >
      <span
        v-if="piece.label"
        :class="revealed ? 'shown' : 'covered'"
      >{{ revealed ? piece.text : piece.label }}</span>
      <span v-else>{{ piece.text }}</span>
    </template>
  </p>
</template>

<style scoped>
.masked {
  white-space: pre-wrap;
}

.covered,
.shown {
  padding: 0.1em 0.4em;
  box-decoration-break: clone;
}

.covered {
  white-space: nowrap;
  color: var(--lb-sheet);
  background: var(--lb-ink);
}

.shown {
  color: #0d1220;
  background: var(--p-mark, var(--lb-marker));
}
</style>
