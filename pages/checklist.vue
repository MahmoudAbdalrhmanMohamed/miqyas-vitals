<script setup lang="ts">
import { computed, ref } from "vue"
import { useI18n } from "resuxjs/i18n"
import { copyTextReliable } from "~/shared/clipboard"
import {
  CHECKLIST_ITEMS,
  downloadMarkdownFile,
  formatChecklistMarkdown,
  loadStoredIds,
  saveStoredIds
} from "~/shared/calculator"
import { buildMiqyasSeo } from "~/shared/seo"

const STORAGE_KEY = "miqyas-checklist-v1"
const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")
const checkedIds = ref<string[]>(["server-html", "unique-meta"])
const copied = ref(false)

function hydrateFromStorage() {
  checkedIds.value = loadStoredIds(STORAGE_KEY, ["server-html", "unique-meta"])
}

const percent = computed(() => Math.round((checkedIds.value.length / CHECKLIST_ITEMS.length) * 100))
const scoreLabel = computed(() =>
  i18n.t("checklist.score", {
    percent: percent.value,
    done: checkedIds.value.length,
    total: CHECKLIST_ITEMS.length
  })
)

function toggleItem(id: string) {
  if (checkedIds.value.includes(id)) {
    checkedIds.value = checkedIds.value.filter((entry) => entry !== id)
  } else {
    checkedIds.value = [...checkedIds.value, id]
  }
  copied.value = false
  saveStoredIds(STORAGE_KEY, checkedIds.value)
}

function resetAll() {
  checkedIds.value = []
  copied.value = false
  saveStoredIds(STORAGE_KEY, [])
}

async function copyReport() {
  const markdown = formatChecklistMarkdown(checkedIds.value, isAr.value)
  const ok = await copyTextReliable(markdown)
  if (ok) copied.value = true
}

function downloadChecklist() {
  const markdown = formatChecklistMarkdown(checkedIds.value, isAr.value)
  downloadMarkdownFile("miqyas-seo-rtl-checklist.md", markdown)
}

const seo = buildMiqyasSeo({
  routeKey: "checklist",
  isAr: i18n.locale.value === "ar",
  title: isAr.value ? "قائمة فحص السيو وRTL | مقياس" : "Technical SEO & RTL Checklist | Miqyas",
  description: isAr.value
    ? "قائمة تحقق تفاعلية لمعايير السيو التقني، وبيانات Schema.org، ودعم اللغة العربية RTL."
    : "Interactive Technical SEO, Schema.org, and Arabic RTL launch readiness checklist built on Resux.",
  keywords: "Technical SEO checklist, Arabic RTL checklist, Schema.org audit, launch readiness, Miqyas",
  path: i18n.localePath("/checklist"),
  ogImageAlt: isAr.value ? "قائمة فحص السيو التقني ودعم RTL | مقياس" : "Miqyas Technical SEO & Arabic RTL Launch Checklist"
})

useSeoMeta(seo.seoMeta)
useHead(seo.head)
</script>

<template>
  <main class="container page narrow">
    <button type="button" hidden aria-hidden="true" tabindex="-1" data-rx-hydrate="miqyas-checklist-v1" @click="hydrateFromStorage"></button>
    <p class="eyebrow">{{ i18n.t("brand") }}</p>
    <h1>{{ i18n.t("checklist.title") }}</h1>
    <p class="lede">{{ i18n.t("checklist.lede") }}</p>

    <div class="checklist-bar">
      <strong>{{ scoreLabel }}</strong>
      <div class="mini-btns">
        <button class="btn primary" type="button" @click="copyReport">
          {{ copied ? i18n.t("checklist.copied") : i18n.t("checklist.copyBtn") }}
        </button>
        <button class="btn ghost" type="button" @click="downloadChecklist">
          {{ i18n.t("checklist.downloadBtn") }}
        </button>
        <button class="btn ghost" type="button" @click="resetAll">
          {{ i18n.t("checklist.resetBtn") }}
        </button>
      </div>
    </div>

    <div class="checklist-stack">
      <button
        v-for="item in CHECKLIST_ITEMS"
        :key="item.id"
        type="button"
        class="check-card"
        :class="{ checked: checkedIds.includes(item.id) }"
        :aria-pressed="checkedIds.includes(item.id) ? 'true' : 'false'"
        @click="toggleItem(item.id)"
      >
        <span class="check-box" aria-hidden="true">{{ checkedIds.includes(item.id) ? "✓" : "" }}</span>
        <span class="check-content">
          <small class="cat">{{ isAr ? item.categoryAr : item.categoryEn }}</small>
          <strong>{{ isAr ? item.titleAr : item.titleEn }}</strong>
          <span class="muted">{{ isAr ? item.whyAr : item.whyEn }}</span>
        </span>
      </button>
    </div>
  </main>
</template>
