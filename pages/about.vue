<script setup lang="ts">
import { computed } from "vue"
import { useI18n } from "resuxjs/i18n"
import { REPO_URL, SITE_URL, STUDIO_URL } from "~/shared/calculator"
import { buildMiqyasSeo } from "~/shared/seo"

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")

const seo = buildMiqyasSeo({
  routeKey: "about",
  isAr: i18n.locale.value === "ar",
  title: isAr.value ? "المنهجية والمصدر المفتوح | مقياس" : "Methodology | Miqyas Web Vitals",
  description: isAr.value
    ? "منهجية حاسبة مقياس والمستودع المفتوح المصدر بإطار Resux."
    : "Methodology and open-source Resux architecture details for Miqyas Web Vitals Calculator.",
  keywords: "Miqyas methodology, performance budget modeling, open source Resux tool, Core Web Vitals",
  path: i18n.localePath("/about"),
  ogImageAlt: isAr.value ? "منهجية مقياس الأداء" : "Miqyas Web Vitals Methodology & Open Source Architecture"
})

useSeoMeta(seo.seoMeta)
useHead(seo.head)
</script>

<template>
  <main class="container page narrow">
    <p class="eyebrow">{{ i18n.t("brand") }}</p>
    <h1>{{ i18n.t("about.title") }}</h1>
    <p class="lede">{{ i18n.t("about.lede") }}</p>

    <div class="calc-shell">
      <p>{{ i18n.t("about.p1") }}</p>
      <p class="muted">{{ i18n.t("about.p2") }}</p>
      <div class="actions">
        <a class="btn primary" :href="REPO_URL" target="_blank" rel="noopener">{{ i18n.t("about.repo") }}</a>
        <a class="btn ghost" :href="STUDIO_URL" target="_blank" rel="noopener">{{ i18n.t("about.studio") }}</a>
      </div>
    </div>
  </main>
</template>
