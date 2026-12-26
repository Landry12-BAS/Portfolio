<script setup lang="ts">
// <SiteFooter>: the ten projects as one strip of their colours, each a link to its page, and a line that says what
// the demos run on and where the code is.
import { LbIcon } from '@lb/icons'

import { OWNER, REPOSITORY } from '#shared/owner'

const { t } = useI18n()
const projects = useDatasheets()
</script>

<template>
  <footer class="foot">
    <nav :aria-label="t('footer.projects')">
      <ul class="strip">
        <li
          v-for="project in projects"
          :key="project.slug"
          class="lb-stock"
          :data-project="project.slug"
        >
          <NuxtLinkLocale :to="`/systems/${project.slug}`">
            {{ project.name }}
          </NuxtLinkLocale>
        </li>
      </ul>
    </nav>
    <div class="line lb-wrap">
      <p>
        <strong>{{ OWNER }}</strong>
        {{ t('footer.note') }}
      </p>
      <a
        :href="REPOSITORY"
        rel="noopener"
      >
        {{ t('footer.github') }}
        <LbIcon
          name="arrow-up-right"
          :size="16"
        />
      </a>
    </div>
  </footer>
</template>

<style scoped>
.strip {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  padding: 0;
  list-style: none;
}

.strip a {
  display: flex;
  align-items: flex-end;
  height: 100%;
  min-height: 76px;
  padding: 12px;
  font-size: 15px;
  font-weight: 700;
  font-stretch: 75%;
  line-height: 1.1;
  color: inherit;
  text-decoration: none;
  hyphens: auto;
}

.strip a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
}

.strip a:focus-visible {
  outline-offset: -4px;
}

.line {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 40px;
  align-items: baseline;
  justify-content: space-between;
  padding-block: 26px 40px;
  font-size: 14.5px;
  color: var(--lb-graphite);
}

.line p {
  max-width: 68ch;
}

.line strong {
  color: var(--lb-ink);
}

.line a {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  min-height: 40px;
  font-weight: 600;
}

@media (max-width: 1080px) {
  .strip {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .strip a {
    min-height: 60px;
  }
}
</style>
