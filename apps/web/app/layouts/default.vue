<script setup lang="ts">
// The default layout, used by every page and by the error page: the head every page
// shares, a skip link for keyboard users, the bar at the top, the page, and the
// footer. A page sets its own width: most sections sit in the page's column (.lb-wrap),
// and a project's sheet of colour runs from edge to edge. The head lives here, not in
// app.vue, because Nuxt renders error pages without app.vue, and a 404 still needs its
// language and favicon.
import favicon from '#brand/lb-favicon.svg?url'

const { t } = useI18n()

// `lang` on <html> (screen readers pick their voice from it), plus hreflang alternates
// and og:locale so search engines pair the English and Czech versions of each page.
const localeHead = useLocaleHead({ dir: false, lang: true, seo: true })

useHead(() => ({
  htmlAttrs: { lang: localeHead.value.htmlAttrs.lang },
  link: [{ rel: 'icon', type: 'image/svg+xml', href: favicon }, ...localeHead.value.link],
  meta: [...localeHead.value.meta],
}))
// The browser draws its own bar in the page's ground: the two values of --lb-desk (packages/ui, tokens.css).
const DESK = { light: '#f6f6f3', dark: '#0a0b0d' } as const
const colorMode = useColorMode()
useSeoMeta({
  description: () => t('site.description'),
  themeColor: () => (colorMode.value === 'light' ? DESK.light : DESK.dark),
})
</script>

<template>
  <div class="site">
    <a
      class="skip"
      href="#main"
    >{{ t('site.skip') }}</a>
    <SiteToolbar />
    <main
      id="main"
      class="page"
      tabindex="-1"
    >
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
/* `clip` and not `hidden`: a hidden overflow would make the site a scroll container and the bar would stop sticking. */
.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100svh;
  overflow-x: clip;
}

.page {
  flex: 1 0 auto;
}

.page:focus {
  outline: none;
}

.skip {
  position: absolute;
  top: -60px;
  left: 12px;
  z-index: 40;
  padding: 12px 16px;
  font-weight: 700;
  color: var(--lb-sheet);
  background: var(--lb-ink);
  border-radius: 3px;
}

.skip:focus {
  top: 12px;
}
</style>
