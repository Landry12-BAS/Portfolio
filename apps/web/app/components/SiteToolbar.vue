<script setup lang="ts">
// <SiteToolbar>: the bar that sticks to the top of every page. On a wide screen it holds the name, three sections of
// the home page, the language, the theme and the way to get in touch. On a narrow one everything but the name moves
// into a panel that opens under the bar and closes on Escape, on a press outside it, on a page change and when the page
// is scrolled.
import type { ColorPreference } from '@lb/ui/types'
import { LbIcon } from '@lb/icons'

import { NAME_IN_BAR } from '#shared/owner'

const { t } = useI18n()
const route = useRoute()
const colorMode = useColorMode()
const open = ref(false)
const bar = ref<HTMLElement | null>(null)

/** How far the page may move, in pixels, before the panel closes: a finger on a button always moves it a little. */
const SCROLL_SLACK = 8
let openedAt = 0

const preference = computed<ColorPreference>({
  get: () => (['light', 'dark'].includes(colorMode.preference) ? colorMode.preference : 'system') as ColorPreference,
  set: (value) => {
    colorMode.preference = value
  },
})

const themeLabels = computed(() => ({
  group: t('toolbar.theme.group'),
  light: t('toolbar.theme.light'),
  dark: t('toolbar.theme.dark'),
  system: t('toolbar.theme.system'),
}))

// The sections of the home page, which every page links to. The last one, Contact, stands by itself at the end.
const CONTACT = { path: '/', hash: '#contact' }
const sections = computed(() => [
  { hash: '#work', name: t('toolbar.work') },
  { hash: '#lab', name: t('toolbar.lab') },
  { hash: '#about', name: t('toolbar.about') },
])

/** Closes the panel. */
function close() {
  open.value = false
}

/** Opens or closes the panel, and remembers where the page was when it opened. */
function toggle() {
  openedAt = window.scrollY
  open.value = !open.value
}

/** Closes the panel once the page under it has been scrolled. */
function closeOnScroll() {
  if (open.value && Math.abs(window.scrollY - openedAt) > SCROLL_SLACK) close()
}

/** Closes the panel on a press outside the bar. */
function closeOnPressOutside(event: PointerEvent) {
  if (open.value && event.target instanceof Node && !bar.value?.contains(event.target)) close()
}

/** Closes the panel on Escape, wherever the focus is. */
function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(() => route.fullPath, close)

onMounted(() => {
  document.addEventListener('pointerdown', closeOnPressOutside)
  document.addEventListener('keydown', closeOnEscape)
  window.addEventListener('scroll', closeOnScroll, { passive: true })
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', closeOnPressOutside)
  document.removeEventListener('keydown', closeOnEscape)
  window.removeEventListener('scroll', closeOnScroll)
})
</script>

<template>
  <header
    ref="bar"
    class="toolbar"
  >
    <div class="row lb-wrap">
      <NuxtLinkLocale
        to="/"
        class="brand"
        @click="close"
      >
        <LbLogo
          :height="22"
          label=""
        />
        <span class="name">{{ NAME_IN_BAR }}</span>
      </NuxtLinkLocale>

      <nav
        class="sections"
        :aria-label="t('toolbar.sections')"
      >
        <NuxtLinkLocale
          v-for="section in sections"
          :key="section.hash"
          :to="{ path: '/', hash: section.hash }"
        >
          {{ section.name }}
        </NuxtLinkLocale>
      </nav>

      <div class="settings">
        <LanguageSwitch />
        <!-- The visitor's theme is known only in the browser. -->
        <ClientOnly>
          <LbThemeToggle
            v-model="preference"
            :labels="themeLabels"
          />
          <template #fallback>
            <span
              class="toggle-slot"
              aria-hidden="true"
            />
          </template>
        </ClientOnly>
        <NuxtLinkLocale
          class="contact"
          :to="CONTACT"
        >
          {{ t('toolbar.contact') }}
        </NuxtLinkLocale>
      </div>

      <button
        type="button"
        class="trigger"
        :aria-label="open ? t('toolbar.closeMenu') : t('toolbar.menu')"
        :aria-expanded="open"
        aria-controls="mobile-navigation-panel"
        @click="toggle"
      >
        <LbIcon
          :name="open ? 'close' : 'menu'"
          :size="24"
          tone="mono"
        />
      </button>
    </div>

    <div
      v-show="open"
      id="mobile-navigation-panel"
      class="panel"
    >
      <nav
        class="panel-sections"
        :aria-label="t('toolbar.sections')"
      >
        <NuxtLinkLocale
          v-for="section in sections"
          :key="section.hash"
          class="lb-display"
          :to="{ path: '/', hash: section.hash }"
          @click="close"
        >
          {{ section.name }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          class="lb-display"
          :to="CONTACT"
          @click="close"
        >
          {{ t('toolbar.contact') }}
        </NuxtLinkLocale>
      </nav>
      <div class="panel-settings">
        <LanguageSwitch show-full-labels />
        <ClientOnly>
          <LbThemeToggle
            v-model="preference"
            :labels="themeLabels"
          />
        </ClientOnly>
      </div>
    </div>
  </header>
</template>

<style scoped>
.toolbar {
  position: sticky;
  top: 0;
  z-index: 30;
  padding-top: env(safe-area-inset-top, 0px);
  background: var(--lb-desk);
  border-bottom: 1px solid var(--lb-rule);
  /* A picture of its own while a page changes, so that a growing sheet passes under it. */
  view-transition-name: toolbar;
}

.row {
  display: flex;
  gap: 16px 28px;
  align-items: center;
  height: var(--lb-bar);
}

.brand {
  display: inline-flex;
  flex: none;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  margin-right: auto;
  color: var(--lb-ink);
  text-decoration: none;
}

.name {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.sections {
  display: flex;
  gap: 4px;
}

.sections a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  font-size: 15.5px;
  font-weight: 550;
  color: var(--lb-ink);
  text-decoration: underline transparent;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
  transition: text-decoration-color var(--lb-motion-fast) var(--lb-ease);
}

.sections a:hover {
  text-decoration-color: currentColor;
}

.settings {
  display: flex;
  flex: none;
  gap: 10px;
  align-items: center;
}

.contact {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 650;
  color: var(--lb-sheet);
  text-decoration: none;
  background: var(--lb-ink);
  border: 1px solid var(--lb-ink);
  border-radius: 3px;
}

.contact:hover {
  color: var(--lb-ink);
  background: transparent;
}

/* The same quiet frame as the language switch beside it; in the demos the switch stays solid. */
.settings :deep(.lb-seg),
.panel-settings :deep(.lb-seg) {
  border: 1px solid var(--lb-rule);
}

:is(.settings, .panel-settings) :deep(.lb-seg__btn + .lb-seg__btn) {
  border-left: 1px solid var(--lb-rule);
}

:is(.settings, .panel-settings) :deep(.lb-seg__btn[aria-pressed="true"]) {
  color: var(--lb-ink);
  background: var(--lb-shade);
  box-shadow: inset 0 -2px var(--lb-ink);
}

.toggle-slot {
  display: inline-block;
  width: 138px;
  height: 38px;
}

.trigger,
.panel {
  display: none;
}

@media (max-width: 900px) {
  .sections,
  .settings {
    display: none;
  }

  .trigger {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 46px;
    height: 46px;
    margin-right: -11px;
    padding: 0;
    color: var(--lb-ink);
    background: transparent;
    border: 0;
    border-radius: 3px;
    cursor: pointer;
  }

  .panel {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    display: grid;
    gap: 28px;
    max-height: calc(100dvh - var(--lb-bar));
    padding: 20px var(--lb-gutter) 28px;
    overflow-y: auto;
    background: var(--lb-desk);
    border-bottom: 1px solid var(--lb-rule);
  }

  .panel-sections {
    display: grid;
  }

  .panel-sections a {
    display: flex;
    align-items: center;
    min-height: 52px;
    font-size: 1.5rem;
    color: var(--lb-ink);
    text-decoration: none;
  }

  .panel-sections a:hover {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-underline-offset: 6px;
  }

  .panel-settings {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
}

@media (max-width: 400px) {
  .name {
    font-size: 16px;
  }
}
</style>
