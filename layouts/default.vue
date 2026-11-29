<script setup lang="ts">
import { computed } from "vue"
import { useI18n } from "resuxjs/i18n"
import { REPO_URL, STUDIO_URL } from "~/shared/calculator"

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")
</script>

<template>
  <div class="shell">
    <a class="skip" href="#main">{{ isAr ? "تخطَّ إلى المحتوى" : "Skip to content" }}</a>
    <TelemetryHeader />
    <div id="main">
      <slot />
    </div>
    <footer class="site-footer">
      <div class="container footer-row">
        <p>{{ i18n.t("footer.copy") }}</p>
        <div class="footer-links">
          <a :href="REPO_URL" target="_blank" rel="noopener">GitHub</a>
          <a :href="STUDIO_URL" target="_blank" rel="noopener">Ruxio</a>
        </div>
      </div>
    </footer>
  </div>
</template>
