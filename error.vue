<script setup lang="ts">
import { computed } from "vue"
import { useI18n } from "resuxjs/i18n"

const props = defineProps<{
  error?: {
    statusCode?: number
  }
}>()

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")

useSeoMeta({
  title: "404 | Miqyas Web Vitals",
  robots: "noindex, nofollow"
})
</script>

<template>
  <main class="container page narrow">
    <p class="eyebrow">{{ props.error?.statusCode || 404 }}</p>
    <h1>{{ isAr ? "الصفحة غير موجودة" : "Page not found" }}</h1>
    <p class="lede">{{ isAr ? "تصفح الأدوات من الصفحة الرئيسية." : "Return to the payload calculator or checklist." }}</p>
    <div class="actions">
      <a class="btn primary" :href="i18n.localePath('/')">{{ i18n.t("nav.home") }}</a>
      <a class="btn ghost" :href="i18n.localePath('/checklist')">{{ i18n.t("nav.checklist") }}</a>
    </div>
  </main>
</template>
