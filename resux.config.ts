export default defineResuxConfig({
  deploy: {
    target: "auto"
  },
  modules: [
    "resux:security",
    "resux:performance",
    "resuxjs/i18n"
  ],
  app: {
    head: {
      meta: [
        { name: "theme-color", content: "#0d9488" }
      ],
      link: [
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        },
        { rel: "stylesheet", href: "/styles.css" }
      ],
      script: [
        {
          innerHTML:
            "(function(){try{var t=localStorage.getItem('miqyas-theme');if(t!=='dark'&&t!=='light'){t='dark';}document.documentElement.dataset.theme=t;}catch(e){}})();"
        }
      ]
    }
  },
  runtimeConfig: {
    public: {
      appName: "Miqyas Web Vitals"
    }
  },
  i18n: {
    defaultLocale: "en",
    fallbackLocale: "en",
    strategy: "prefix_except_default",
    locales: [
      { code: "en", name: "English", dir: "ltr" },
      { code: "ar", name: "العربية", dir: "rtl" }
    ],
    messages: {
      en: () => import("./locales/en.json"),
      ar: () => import("./locales/ar.json")
    },
    seo: {
      hreflang: true
    }
  }
})
