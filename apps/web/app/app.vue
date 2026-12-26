<script setup lang="ts">
// The app shell: the layout around the current page. The head every page shares (the
// language, the favicon, the description) is set in layouts/default.vue, which error
// pages use too.
</script>

<template>
  <NuxtLayout>
    <!-- One page gives way to the next with a view transition: packages/ui, base.css. -->
    <NuxtPage />
  </NuxtLayout>
</template>
