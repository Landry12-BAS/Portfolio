<script setup lang="ts">
// The home page: who this is and what they do, in one line; the featured project on its panel, with its recorded run;
// the Engineering Lab, with three more projects to try and the field that finds one; then who built it all and how to
// get in touch. All ten projects are on a page of their own (projects.vue).
import { LbIcon } from '@lb/icons'

import { GITHUB_PROFILE, OWNER, REPOSITORY, SITE } from '#shared/owner'

const { t } = useI18n()
const locale = useLocaleCode()
const address = computed(() => (locale.value === 'cs' ? `${SITE}/cs` : `${SITE}/`))

useSeoMeta({
  title: () => t('home.title'),
  description: () => t('site.description'),
  ogType: 'website',
  ogTitle: () => `${t('home.title')} · ${OWNER}`,
  ogDescription: () => t('site.description'),
  ogUrl: () => address.value,
  twitterCard: 'summary',
})
useHead(() => ({ link: [{ rel: 'canonical', href: address.value }] }))

const stack = ['front', 'back', 'ai', 'run', 'proof'] as const
</script>

<template>
  <div>
    <section class="opening lb-wrap">
      <p class="role">
        {{ t('home.title') }}
      </p>
      <h1 class="lb-display">
        {{ t('home.heading') }}
      </h1>
      <div class="under">
        <p>{{ t('home.lede') }}</p>
        <NuxtLinkLocale :to="{ path: '/', hash: '#lab' }">
          {{ t('home.toLab') }}
          <LbIcon
            name="arrow-right"
            :size="18"
            tone="mono"
          />
        </NuxtLinkLocale>
      </div>
    </section>

    <div
      id="work"
      class="lb-wrap"
    >
      <HomeFeatured />
    </div>

    <HomeLab />

    <section
      id="about"
      class="about lb-wrap"
      aria-labelledby="about-title"
    >
      <div class="who">
        <h2
          id="about-title"
          class="lb-display"
        >
          {{ t('home.about.title') }}
        </h2>
        <p>{{ t('home.about.text') }}</p>
        <a
          class="lb-button lb-button--plain"
          :href="REPOSITORY"
          rel="noopener"
        >
          {{ t('home.about.github') }}
          <LbIcon
            name="arrow-up-right"
            :size="18"
            tone="mono"
          />
        </a>
      </div>
      <div class="made">
        <h3>{{ t('home.about.stack') }}</h3>
        <dl>
          <div
            v-for="part in stack"
            :key="part"
          >
            <dt>{{ t(`home.about.${part}`) }}</dt>
            <dd>{{ t(`home.about.${part}Value`) }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section
      id="contact"
      class="contact"
      aria-labelledby="contact-title"
    >
      <div class="lb-wrap">
        <h2
          id="contact-title"
          class="lb-display"
        >
          {{ t('home.contact.title') }}
        </h2>
        <p>{{ t('home.contact.text') }}</p>
        <a
          class="lb-button"
          :href="GITHUB_PROFILE"
          rel="noopener me"
        >
          {{ t('home.contact.action') }}
          <LbIcon
            name="arrow-up-right"
            :size="18"
            tone="mono"
          />
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.opening {
  padding-block: clamp(48px, 6.6vw, 104px) clamp(36px, 3.8vw, 60px);
}

.role {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--lb-graphite);
}

h1 {
  margin-top: 14px;
  font-size: clamp(2.7rem, 6.4vw, 5.6rem);
  line-height: 1.02;
  letter-spacing: -0.035em;
}

.under {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 40px;
  align-items: center;
  justify-content: space-between;
  margin-top: clamp(18px, 2.2vw, 32px);
}

.under p {
  max-width: 60ch;
  font-size: clamp(1.1rem, 1.5vw, 1.35rem);
  line-height: 1.45;
  text-wrap: pretty;
}

.under a {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  min-height: 44px;
  font-size: 1.05rem;
  font-weight: 600;
  color: inherit;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

.under a:hover {
  text-decoration-thickness: 2px;
}

.about {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 48px clamp(32px, 6vw, 110px);
  padding-block: clamp(64px, 8vw, 116px);
  border-top: 1px solid var(--lb-rule);
}

.about h2,
.contact h2 {
  font-size: clamp(1.9rem, 3vw, 2.75rem);
}

.who {
  display: grid;
  gap: 16px;
  align-content: start;
  justify-items: start;
}

.who p {
  max-width: 52ch;
  font-size: 1.1rem;
  line-height: 1.55;
}

.made h3 {
  padding-bottom: 14px;
  font-size: 1.1rem;
  font-weight: 650;
}

.made dl > div {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: 4px 20px;
  padding: 16px 0;
  border-top: 1px solid var(--lb-rule);
}

.made dt {
  font-weight: 700;
}

.made dd {
  margin: 0;
}

.contact .lb-wrap {
  display: grid;
  gap: 16px;
  justify-items: start;
  padding-block: clamp(48px, 5vw, 76px) clamp(64px, 8vw, 116px);
  border-top: 1px solid var(--lb-rule);
}

.contact p {
  max-width: 52ch;
  font-size: 1.1rem;
  line-height: 1.55;
}

@media (max-width: 1000px) {
  .about {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .made dl > div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
