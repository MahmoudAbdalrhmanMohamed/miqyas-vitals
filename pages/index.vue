<script setup lang="ts">
import { computed, ref } from "vue"
import { useI18n } from "resuxjs/i18n"
import { NETWORK_PROFILES, REPO_URL, SITE_URL } from "~/shared/calculator"

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")

const jsKb = ref(120)
const imgKb = ref(240)
const thirdPartyCount = ref(2)
const networkId = ref<"wifi" | "4g" | "3g">("4g")
const resumableEnabled = ref(true)

const activeProfile = computed(
  () => NETWORK_PROFILES.find((n) => n.id === networkId.value) ?? NETWORK_PROFILES[1]
)

const effectiveJsKb = computed(() => (resumableEnabled.value ? 5 : jsKb.value))
const thirdPartyKb = computed(() => thirdPartyCount.value * 45)
const totalKb = computed(() => effectiveJsKb.value + imgKb.value + thirdPartyKb.value)

const transferMs = computed(() => {
  const bits = totalKb.value * 8 * 1024
  const bps = activeProfile.value.mbps * 1_000_000
  const transfer = (bits / bps) * 1000
  return Math.round(transfer + activeProfile.value.rttMs)
})

const cpuMs = computed(() => Math.round((effectiveJsKb.value + thirdPartyKb.value) * 1.4))
const totalEstimatedMs = computed(() => transferMs.value + cpuMs.value)

const healthTier = computed<"good" | "warn" | "heavy">(() => {
  if (totalEstimatedMs.value <= 1400) return "good"
  if (totalEstimatedMs.value <= 2600) return "warn"
  return "heavy"
})

function toggleResumable() {
  resumableEnabled.value = !resumableEnabled.value
}

function adjustValue(target: "js" | "img" | "third", delta: number) {
  if (target === "js") jsKb.value = Math.max(10, Math.min(1200, jsKb.value + delta))
  else if (target === "img") imgKb.value = Math.max(20, Math.min(2000, imgKb.value + delta))
  else thirdPartyCount.value = Math.max(0, Math.min(10, thirdPartyCount.value + delta))
}

useSeoMeta({
  title: isAr.value ? "مقياس | حاسبة أداء الويب وفحص الجاهزية" : "Miqyas | Web Vitals & SEO Budget Calculator",
  description: isAr.value
    ? "أداة تفاعلية ثنائية اللغة لحساب زمن تحميل صفحات الويب ومراجعة السيو التقني ودعم RTL."
    : "Interactive bilingual Core Web Vitals budget estimator and Technical SEO checklist built on Resux.",
  ogUrl: `${SITE_URL}${i18n.localePath("/")}`
})

useHead({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Miqyas Web Vitals Calculator",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        url: SITE_URL,
        codeRepository: REPO_URL
      })
    }
  ]
})
</script>

<template>
  <main class="container page">
    <section class="hero">
      <p class="eyebrow">{{ i18n.t("hero.badge") }}</p>
      <h1>{{ i18n.t("hero.title") }}</h1>
      <p class="lede">{{ i18n.t("hero.lede") }}</p>
      <div class="actions">
        <a class="btn primary" :href="i18n.localePath('/checklist')">{{ i18n.t("hero.toChecklist") }}</a>
      </div>
    </section>

    <section class="calc-shell" aria-labelledby="calc-heading">
      <div class="calc-head">
        <div>
          <h2 id="calc-heading">{{ i18n.t("calc.heading") }}</h2>
          <p class="muted">{{ i18n.t("calc.sub") }}</p>
        </div>
        <button
          class="toggle-pill"
          :class="{ on: resumableEnabled }"
          type="button"
          :aria-pressed="resumableEnabled ? 'true' : 'false'"
          @click="toggleResumable"
        >
          {{ i18n.t("calc.resumableToggle") }}: <strong>{{ resumableEnabled ? "ON" : "OFF" }}</strong>
        </button>
      </div>

      <div class="calc-grid">
        <div class="controls-col">
          <div class="control-card">
            <div class="control-top">
              <label for="js-range">{{ i18n.t("calc.jsLabel") }}</label>
              <span class="num">{{ jsKb }} KB → {{ effectiveJsKb }} KB</span>
            </div>
            <div class="stepper-row">
              <input id="js-range" v-model.number="jsKb" type="range" min="10" max="1000" step="10" />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('js', -40)">-40</button>
                <button type="button" @click="adjustValue('js', 40)">+40</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <div class="control-top">
              <label for="img-range">{{ i18n.t("calc.imgLabel") }}</label>
              <span class="num">{{ imgKb }} KB</span>
            </div>
            <div class="stepper-row">
              <input id="img-range" v-model.number="imgKb" type="range" min="20" max="1600" step="20" />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('img', -80)">-80</button>
                <button type="button" @click="adjustValue('img', 80)">+80</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <div class="control-top">
              <label for="tp-range">{{ i18n.t("calc.thirdPartyLabel") }}</label>
              <span class="num">{{ thirdPartyCount }} ({{ thirdPartyKb }} KB)</span>
            </div>
            <div class="stepper-row">
              <input id="tp-range" v-model.number="thirdPartyCount" type="range" min="0" max="10" step="1" />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('third', -1)">-1</button>
                <button type="button" @click="adjustValue('third', 1)">+1</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <label for="net-select">{{ i18n.t("calc.networkLabel") }}</label>
            <select id="net-select" v-model="networkId" class="net-select">
              <option v-for="prof in NETWORK_PROFILES" :key="prof.id" :value="prof.id">
                {{ isAr ? prof.labelAr : prof.labelEn }}
              </option>
            </select>
          </div>
        </div>

        <div class="results-col">
          <div class="status-banner" :class="healthTier" role="status" aria-live="polite">
            <strong v-if="healthTier === 'good'">{{ i18n.t("calc.statusGood") }}</strong>
            <strong v-else-if="healthTier === 'warn'">{{ i18n.t("calc.statusWarn") }}</strong>
            <strong v-else>{{ i18n.t("calc.statusHeavy") }}</strong>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <span class="muted">{{ i18n.t("calc.totalWeight") }}</span>
              <strong class="num-lg">{{ totalKb }} KB</strong>
            </div>
            <div class="kpi-card">
              <span class="muted">{{ i18n.t("calc.transferTime") }}</span>
              <strong class="num-lg">{{ transferMs }} ms</strong>
            </div>
            <div class="kpi-card">
              <span class="muted">{{ i18n.t("calc.cpuBudget") }}</span>
              <strong class="num-lg">{{ cpuMs }} ms</strong>
            </div>
          </div>

          <p class="muted note">{{ i18n.t("calc.note") }}</p>
        </div>
      </div>
    </section>
  </main>
</template>
