<script setup lang="ts">
import { computed, ref } from "vue"
import { useI18n } from "resuxjs/i18n"
import { copyTextReliable } from "~/shared/clipboard"
import {
  NETWORK_PROFILES,
  PRESET_AUDIT_URLS,
  clampNumber,
  createInitialAuditResult,
  downloadMarkdownFile,
  formatLiveAuditMarkdown,
  readEventNumber,
  readFormInputValue,
  runLiveAuditRequest,
  setFormInputValue
} from "~/shared/calculator"
import { MIQYAS_FAQS, buildMiqyasSeo } from "~/shared/seo"

const i18n = useI18n()
const isAr = computed(() => i18n.locale.value === "ar")

// Payload & latency budget simulator state
const jsKb = ref(120)
const imgKb = ref(240)
const thirdPartyCount = ref(2)
const networkId = ref<"wifi" | "4g" | "3g">("4g")
const resumableEnabled = ref(true)

// Live server URL audit state
const auditing = ref(false)
const auditError = ref("")
const auditResult = ref(createInitialAuditResult())
const auditCopied = ref(false)

const activeProfile = computed(
  () => NETWORK_PROFILES.find((n) => n.id === networkId.value) ?? NETWORK_PROFILES[1]
)

const safeJsInputKb = computed(() => clampNumber(jsKb.value, 10, 1200, 120))
const safeImgKb = computed(() => clampNumber(imgKb.value, 20, 2000, 240))
const safeThirdPartyCount = computed(() => clampNumber(thirdPartyCount.value, 0, 10, 2))

const effectiveJsKb = computed(() => (resumableEnabled.value ? 5 : safeJsInputKb.value))
const thirdPartyKb = computed(() => safeThirdPartyCount.value * 45)
const totalKb = computed(() => effectiveJsKb.value + safeImgKb.value + thirdPartyKb.value)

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

function setNetwork(id: "wifi" | "4g" | "3g") {
  networkId.value = id
}

function adjustValue(target: "js" | "img" | "third", delta: number) {
  if (target === "js") jsKb.value = clampNumber(safeJsInputKb.value + delta, 10, 1200, 120)
  else if (target === "img") imgKb.value = clampNumber(safeImgKb.value + delta, 20, 2000, 240)
  else thirdPartyCount.value = clampNumber(safeThirdPartyCount.value + delta, 0, 10, 2)
}

function onSliderInput(target: "js" | "img" | "third", ev: unknown) {
  if (target === "js") jsKb.value = readEventNumber(ev, 10, 1200, 120)
  else if (target === "img") imgKb.value = readEventNumber(ev, 20, 2000, 240)
  else thirdPartyCount.value = readEventNumber(ev, 0, 10, 2)
}

async function runAuditForUrl(rawUrl: string) {
  const target = rawUrl.trim()
  if (!target) {
    auditError.value = "invalid_url"
    return
  }

  auditing.value = true
  auditError.value = ""
  auditCopied.value = false

  try {
    const data = await runLiveAuditRequest(target)
    if (!data.ok) {
      auditError.value = data.code || "fetch_failed"
      return
    }
    auditResult.value = data
  } catch {
    auditError.value = "fetch_failed"
  } finally {
    auditing.value = false
  }
}

async function submitAudit() {
  const raw = readFormInputValue("audit-form", "url")
  await runAuditForUrl(raw)
}

function auditPreset(presetUrl: string) {
  setFormInputValue("audit-form", "audit-url-input", presetUrl)
  const form = globalThis.document?.getElementById("audit-form")
  if (form && "requestSubmit" in form && typeof form.requestSubmit === "function") {
    form.requestSubmit()
  }
}

async function copyAuditReport() {
  if (!auditResult.value) return
  const md = formatLiveAuditMarkdown(auditResult.value, isAr.value)
  const ok = await copyTextReliable(md)
  if (ok) auditCopied.value = true
}

function downloadAuditReport() {
  if (!auditResult.value) return
  const md = formatLiveAuditMarkdown(auditResult.value, isAr.value)
  downloadMarkdownFile("miqyas-live-audit.md", md)
}

const seo = buildMiqyasSeo({
  routeKey: "home",
  isAr: i18n.locale.value === "ar",
  title: isAr.value ? "مقياس | فحص المواقع المباشر وحاسبة الأداء" : "Miqyas | Live Website SEO Auditor & Speed Budget Calculator",
  description: isAr.value
    ? "أداة تفاعلية ثنائية اللغة لفحص الروابط الحية من الخادم، وحساب ميزانية الأداء والسيو التقني ودعم RTL."
    : "Real-time server-side Technical SEO, HTML, Schema.org & RTL auditor plus 4G/3G payload budget estimator built on Resux.",
  keywords:
    "Miqyas Web Vitals, live SEO auditor, Core Web Vitals calculator, RTL checker, Technical SEO tool, Resux",
  path: i18n.localePath("/"),
  ogImageAlt: isAr.value ? "مقياس - أداة فحص السيو وميزانية الأداء" : "Miqyas Web Vitals — Live SEO Auditor & Speed Budget Calculator"
})

useSeoMeta(seo.seoMeta)
useHead(seo.head)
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

    <!-- Real-World Live Server URL Auditor -->
    <section class="audit-shell" aria-labelledby="audit-heading">
      <div class="calc-head">
        <div>
          <h2 id="audit-heading">{{ i18n.t("audit.heading") }}</h2>
          <p class="muted">{{ i18n.t("audit.sub") }}</p>
        </div>
      </div>

      <form id="audit-form" class="audit-form" novalidate @submit.prevent="submitAudit">
        <label class="sr-only" for="audit-url-input">{{ i18n.t("audit.heading") }}</label>
        <input
          id="audit-url-input"
          name="url"
          type="url"
          class="audit-input"
          dir="ltr"
          :placeholder="i18n.t('audit.placeholder')"
          value="https://ruxio-site.vercel.app"
          required
        />
        <button class="btn primary" type="submit" :disabled="auditing">
          {{ auditing ? i18n.t("audit.running") : i18n.t("audit.runBtn") }}
        </button>
      </form>

      <div class="preset-row">
        <span class="muted">{{ i18n.t("audit.presetsLabel") }}</span>
        <button
          v-for="preset in PRESET_AUDIT_URLS"
          :key="preset"
          type="button"
          class="preset-chip"
          dir="ltr"
          :disabled="auditing"
          @click="auditPreset(preset)"
        >
          {{ preset.replace("https://", "") }}
        </button>
      </div>

      <p v-if="auditError === 'invalid_url'" class="audit-error" role="alert">
        {{ i18n.t("audit.errorInvalid") }}
      </p>
      <p v-else-if="auditError === 'fetch_failed'" class="audit-error" role="alert">
        {{ i18n.t("audit.errorFetch") }}
      </p>

      <div v-if="auditResult" class="audit-results" role="region" aria-live="polite">
        <div class="audit-summary-row">
          <div class="kpi-card">
            <span class="muted">{{ i18n.t("audit.scoreLabel") }}</span>
            <strong class="num-lg">{{ auditResult.score }}/100</strong>
          </div>
          <div class="kpi-card">
            <span class="muted">{{ i18n.t("audit.ttfb") }}</span>
            <strong class="num-lg">{{ auditResult.ttfbMs }} ms</strong>
          </div>
          <div class="kpi-card">
            <span class="muted">{{ i18n.t("audit.htmlWeight") }}</span>
            <strong class="num-lg">{{ auditResult.htmlKb }} KB</strong>
          </div>
          <div class="kpi-card">
            <span class="muted">{{ i18n.t("audit.scripts") }}</span>
            <strong class="num-lg">{{ auditResult.externalScripts }}</strong>
          </div>
        </div>

        <div class="audit-actions-bar">
          <span class="muted" dir="ltr">{{ auditResult.targetUrl }}</span>
          <div class="mini-btns">
            <button type="button" @click="copyAuditReport">
              {{ auditCopied ? i18n.t("audit.copied") : i18n.t("audit.copyReport") }}
            </button>
            <button type="button" @click="downloadAuditReport">
              {{ i18n.t("audit.downloadReport") }}
            </button>
          </div>
        </div>

        <div class="audit-checks-grid">
          <article
            v-for="chk in (auditResult.checks || [])"
            :key="chk.id"
            class="audit-check-card"
            :class="chk.status"
          >
            <div class="check-head">
              <span class="status-badge" :class="chk.status">{{ chk.status.toUpperCase() }}</span>
              <strong>{{ isAr ? chk.labelAr : chk.labelEn }}</strong>
            </div>
            <p class="muted">{{ isAr ? chk.detailAr : chk.detailEn }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Payload & Speed Budget Estimator -->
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
              <span class="num">{{ safeJsInputKb }} KB → {{ effectiveJsKb }} KB</span>
            </div>
            <div class="stepper-row">
              <input
                id="js-range"
                type="range"
                min="10"
                max="1000"
                step="10"
                :value="safeJsInputKb"
                @input="onSliderInput('js', $event)"
              />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('js', -40)">-40</button>
                <button type="button" @click="adjustValue('js', 40)">+40</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <div class="control-top">
              <label for="img-range">{{ i18n.t("calc.imgLabel") }}</label>
              <span class="num">{{ safeImgKb }} KB</span>
            </div>
            <div class="stepper-row">
              <input
                id="img-range"
                type="range"
                min="20"
                max="1600"
                step="20"
                :value="safeImgKb"
                @input="onSliderInput('img', $event)"
              />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('img', -80)">-80</button>
                <button type="button" @click="adjustValue('img', 80)">+80</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <div class="control-top">
              <label for="tp-range">{{ i18n.t("calc.thirdPartyLabel") }}</label>
              <span class="num">{{ safeThirdPartyCount }} ({{ thirdPartyKb }} KB)</span>
            </div>
            <div class="stepper-row">
              <input
                id="tp-range"
                type="range"
                min="0"
                max="10"
                step="1"
                :value="safeThirdPartyCount"
                @input="onSliderInput('third', $event)"
              />
              <div class="mini-btns">
                <button type="button" @click="adjustValue('third', -1)">-1</button>
                <button type="button" @click="adjustValue('third', 1)">+1</button>
              </div>
            </div>
          </div>

          <div class="control-card">
            <span id="network-profile-label" class="control-label">{{ i18n.t("calc.networkLabel") }}</span>
            <div class="profile-pills" role="group" aria-labelledby="network-profile-label">
              <button
                v-for="prof in NETWORK_PROFILES"
                :key="prof.id"
                type="button"
                class="preset-chip"
                :class="{ active: networkId === prof.id }"
                :aria-pressed="networkId === prof.id ? 'true' : 'false'"
                @click="setNetwork(prof.id)"
              >
                {{ isAr ? prof.labelAr : prof.labelEn }}
              </button>
            </div>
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

    <section class="calc-shell" aria-labelledby="miqyas-faq-heading">
      <div class="calc-head">
        <div>
          <h2 id="miqyas-faq-heading">{{ isAr ? "أسئلة شائعة حول فحص السيو وميزانية الأداء" : "Direct Answers on SEO Auditing & Budgets" }}</h2>
          <p class="muted">{{ isAr ? "ملخص تقني واضح لكيفية عمل مقياس في الخادم ونماذج الشبكات." : "Clear technical answers on Miqyas server auditing, RTT math, and RTL readiness." }}</p>
        </div>
      </div>
      <div class="faq-grid">
        <article v-for="faq in MIQYAS_FAQS" :key="faq.id" class="faq-card">
          <h3>{{ isAr ? faq.qAr : faq.qEn }}</h3>
          <p>{{ isAr ? faq.aAr : faq.aEn }}</p>
        </article>
      </div>
    </section>
  </main>
</template>
