<script setup lang="ts">
// <StagePrivacy>: LB-13 at a glance, and for real: a customer's message as an AI would get it, with the personal data
// the filter found covered, and a button that shows what was there.
import { findPersonalData } from '#shared/labs/privacy'
import { PRIVACY_SAMPLES } from '#shared/labs/privacy-samples'

const { t } = useI18n()
const locale = useLocaleCode()
const text = computed(() => PRIVACY_SAMPLES[locale.value].message)
const finds = computed(() => findPersonalData(text.value))
const revealed = ref(false)
</script>

<template>
  <figure class="privacy">
    <div class="lb-paper letter">
      <p class="lb-label">
        {{ revealed ? t('stage.privacy.real') : t('stage.privacy.masked') }}
      </p>
      <LabMaskedText
        class="text"
        :text="text"
        :finds="finds"
        :revealed="revealed"
      />
    </div>
    <figcaption>
      <button
        type="button"
        class="lb-button lb-button--plain"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        {{ revealed ? t('stage.privacy.hide') : t('stage.privacy.show') }}
      </button>
      <span>{{ t('stage.privacy.found', { count: finds.length }) }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.privacy {
  display: grid;
  gap: 16px;
}

.letter {
  display: grid;
  gap: 10px;
  align-content: start;
  min-height: 15rem;
}

.text {
  font-size: clamp(1.1rem, 1.5vw, 1.35rem);
  font-weight: 500;
  line-height: 1.75;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  align-items: center;
  font-size: 15px;
}
</style>
