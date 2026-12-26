<script setup lang="ts">
// <SiteFooter>: links to the ten projects, and a line that says what the demos run on and where the code is.
import { LbIcon } from '@lb/icons'

import { OWNER, REPOSITORY } from '#shared/owner'

const { t } = useI18n()
const projects = useDatasheets()
</script>

<template>
  <footer class="foot">
    <nav
      class="lb-wrap"
      :aria-label="t('footer.projects')"
    >
      <ul class="projects">
        <li
          v-for="project in projects"
          :key="project.slug"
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
.foot {
  border-top: 1px solid var(--lb-rule);
}

.projects {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 2px 24px;
  padding: 26px 0 0;
  list-style: none;
}

.projects a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  font-size: 15.5px;
  color: var(--lb-ink);
  text-decoration: underline transparent;
  text-underline-offset: 5px;
}

.projects a:hover {
  text-decoration-color: currentColor;
}

.line {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 40px;
  align-items: baseline;
  justify-content: space-between;
  padding-block: 22px 40px;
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
  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
