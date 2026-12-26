<script setup lang="ts">
// <BoardShell>: the frame every live demo with a back end sits in. A line at the top says plainly whether what is
// shown is a live run or the replay of a recording; below it, a main column for the demo and, beside it, the limits
// and the visitor's counters, which stay in view while the main column scrolls; and the Scope across the full width
// underneath. The page around it carries the project's name and colour, so the frame repeats neither: it only names
// itself for screen readers.
import { LbIcon } from '@lb/icons'
import { useI18n } from 'vue-i18n'

defineProps<{
  /** The part number, such as `LB-01`. */
  part: string
  /** The system's name, such as `Support Desk Agent`. */
  name: string
  /** Whether the board is showing a live run or a replay. */
  state: 'live' | 'replay'
}>()

const { t } = useI18n()
</script>

<template>
  <section
    class="board"
    :aria-label="`${part} ${name}, ${t('board.title')}`"
  >
    <p
      class="badge"
      :class="`badge--${state}`"
      data-testid="board-state"
    >
      <LbIcon
        :name="state === 'live' ? 'live' : 'replay'"
        :size="18"
        tone="mono"
      />
      <span>{{ state === 'live' ? t('board.live') : t('board.replay') }}</span>
    </p>
    <div class="frame">
      <div class="main">
        <slot />
      </div>
      <!-- The panel scrolls on its own when it is taller than the window, so the keyboard must be able to reach it. -->
      <aside
        class="side"
        tabindex="0"
        :aria-label="t('board.side')"
      >
        <slot name="aside" />
      </aside>
    </div>
    <div
      v-if="$slots.wide"
      class="wide"
    >
      <slot name="wide" />
    </div>
    <div
      v-if="$slots.scope"
      class="trace"
    >
      <slot name="scope" />
    </div>
  </section>
</template>

<style scoped>
.board {
  padding: clamp(18px, 2.4vw, 34px);
  background: var(--lb-sheet);
}

.badge {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 5px 12px 5px 9px;
  margin-bottom: clamp(18px, 2vw, 28px);
  font-size: 14px;
  font-weight: 700;
  color: var(--lb-sheet);
  background: var(--lb-ink);
  border: 1.5px solid var(--lb-ink);
  border-radius: 3px;
}

/* A replay is drawn as an outline with a broken edge, so it is never taken for a live run. */
.badge--replay {
  color: var(--lb-ink);
  background: transparent;
  border-style: dashed;
}

.frame {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(270px, 1fr);
  gap: clamp(24px, 3.4vw, 56px);
  align-items: start;
}

.main {
  display: grid;
  gap: 26px;
  align-content: start;
  min-width: 0;
}

.side {
  position: sticky;
  top: calc(var(--lb-bar) + 16px);
  display: grid;
  gap: 24px;
  align-content: start;
  min-width: 0;
  max-height: calc(100vh - var(--lb-bar) - 32px);
  padding: 20px;
  overflow-y: auto;
  background: var(--lb-board-tint);
}

/* A board whose work needs more room than the main column (a canvas next to its form) puts it here, under both columns. */
.wide,
.trace {
  min-width: 0;
  padding-top: clamp(22px, 2.6vw, 36px);
  margin-top: clamp(26px, 3vw, 44px);
  border-top: 1px solid var(--lb-rule);
}

.wide {
  display: grid;
  gap: 20px;
  align-content: start;
}

@media (max-width: 900px) {
  .frame {
    grid-template-columns: minmax(0, 1fr);
  }

  .side {
    position: static;
    max-height: none;
  }
}
</style>
