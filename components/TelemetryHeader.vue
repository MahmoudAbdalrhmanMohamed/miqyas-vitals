<script setup lang="ts">
import { computed } from "vue"
import { useI18n } from "resuxjs/i18n"

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")

function toggleTheme() {
  const root = globalThis.document?.documentElement
  if (!root) return
  const next = root.dataset.theme === "dark" ? "light" : "dark"
  root.dataset.theme = next
  try {
    globalThis.localStorage.setItem("miqyas-theme", next)
  } catch {}
}
</script>

<template>
  <header class="top-bar">
    <div class="container nav-row">
      <a class="brand" :href="i18n.localePath('/')">
        <span class="brand-badge" aria-hidden="true">M</span>
        <span>{{ i18n.t("brand") }}</span>
      </a>

      <nav class="main-nav" aria-label="Main">
        <a :href="i18n.localePath('/')">{{ i18n.t("nav.home") }}</a>
        <a :href="i18n.localePath('/checklist')">{{ i18n.t("nav.checklist") }}</a>
        <a :href="i18n.localePath('/about')">{{ i18n.t("nav.about") }}</a>
      </nav>

      <div class="nav-controls">
        <a class="ctrl-btn" :href="i18n.switchLocalePath(isAr ? 'en' : 'ar')">
          {{ isAr ? "English" : "العربية" }}
        </a>
        <button class="ctrl-btn" type="button" @click="toggleTheme">
          {{ isAr ? "المظهر" : "Theme" }}
        </button>
      </div>
    </div>
  </header>
</template>
