/* HunchBox 官网与帮助中心公共脚本：语言路由、导航折叠、防真实文件误拖放导航 */
(function () {
  const STORAGE_KEY = 'hb_lang'
  const listeners = []

  function normalizeLang(raw) {
    if (!raw) return null
    const lower = String(raw).trim().toLowerCase()
    if (lower === 'zh' || lower.startsWith('zh-')) return 'zh'
    if (lower === 'en' || lower.startsWith('en-')) return 'en'
    return null
  }

  function resolveLang() {
    // 1. 优先 URL ?lang=zh / ?lang=en
    const params = new URLSearchParams(window.location.search)
    const fromUrl = normalizeLang(params.get('lang'))
    if (fromUrl) return fromUrl

    // 2. 其次站内手动切换（localStorage）
    try {
      const saved = normalizeLang(window.localStorage.getItem(STORAGE_KEY))
      if (saved) return saved
    } catch (_) {}

    // 3. 再浏览器语言
    const navLangs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || '']
    for (const item of navLangs) {
      if (String(item).toLowerCase().startsWith('zh')) return 'zh'
    }

    // 4. 最后回退英文
    return 'en'
  }

  let currentLang = resolveLang()

  function syncInternalLinks(lang) {
    const anchors = document.querySelectorAll('a[data-keep-lang]')
    anchors.forEach((a) => {
      const rawHref = a.getAttribute('data-base-href') || a.getAttribute('href') || ''
      if (!rawHref || rawHref.startsWith('http') || rawHref.startsWith('mailto:') || rawHref.startsWith('#')) {
        return
      }
      if (!a.getAttribute('data-base-href')) {
        a.setAttribute('data-base-href', rawHref)
      }
      const [pathPart, hashPart] = rawHref.split('#')
      const [cleanPath, queryPart] = pathPart.split('?')
      const sp = new URLSearchParams(queryPart || '')
      sp.set('lang', lang)
      const nextHref = `${cleanPath}?${sp.toString()}${hashPart ? '#' + hashPart : ''}`
      a.setAttribute('href', nextHref)
    })
  }

  function applyLang(lang, options = {}) {
    if (options.pushUrl) {
      // 初次进入的地址可能没有 lang 参数。切换前记住本条历史的显示语言。
      try {
        window.history.replaceState({ ...window.history.state, lang: currentLang }, '')
      } catch (_) {}
    }
    currentLang = lang === 'zh' ? 'zh' : 'en'
    const html = document.documentElement
    html.classList.remove('no-js')
    html.dataset.lang = currentLang
    html.lang = currentLang === 'zh' ? 'zh-Hans' : 'en'

    // 更新标题与描述
    const titleZh = html.dataset.titleZh
    const titleEn = html.dataset.titleEn
    if (titleZh && titleEn) {
      document.title = currentLang === 'zh' ? titleZh : titleEn
    }
    const descMeta = document.querySelector('meta[name="description"]')
    const descZh = html.dataset.descZh
    const descEn = html.dataset.descEn
    if (descMeta && descZh && descEn) {
      descMeta.setAttribute('content', currentLang === 'zh' ? descZh : descEn)
    }

    // 更新语言切换按钮的无障碍标签
    const langBtn = document.querySelector('[data-lang-toggle]')
    if (langBtn) {
      langBtn.setAttribute('aria-label', currentLang === 'zh' ? 'Switch to English' : '切换为简体中文')
      langBtn.setAttribute('title', currentLang === 'zh' ? 'Switch to English' : '切换为简体中文')
    }

    // 更新带双语 placeholder / aria-label 的输入控件
    document.querySelectorAll('[data-ph-zh][data-ph-en]').forEach((el) => {
      el.setAttribute('placeholder', currentLang === 'zh' ? el.dataset.phZh : el.dataset.phEn)
    })
    document.querySelectorAll('[data-aria-zh][data-aria-en]').forEach((el) => {
      el.setAttribute('aria-label', currentLang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn)
    })

    syncInternalLinks(currentLang)

    if (options.persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, currentLang)
      } catch (_) {}
    }

    if (options.pushUrl) {
      try {
        const url = new URL(window.location.href)
        url.searchParams.set('lang', currentLang)
        window.history.pushState({ lang: currentLang }, '', url.pathname + url.search + url.hash)
      } catch (_) {}
    }

    listeners.forEach((fn) => {
      try {
        fn(currentLang)
      } catch (_) {}
    })
  }

  function setupNavigation() {
    const burger = document.querySelector('[data-nav-toggle]')
    const nav = document.getElementById('site-nav')
    if (!burger || !nav) return

    burger.addEventListener('click', (e) => {
      e.stopPropagation()
      const open = nav.classList.toggle('open')
      burger.setAttribute('aria-expanded', String(open))
    })

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#site-nav') && !e.target.closest('[data-nav-toggle]')) {
        if (nav.classList.contains('open')) {
          nav.classList.remove('open')
          burger.setAttribute('aria-expanded', 'false')
        }
      }
    })

    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        nav.classList.remove('open')
        burger.setAttribute('aria-expanded', 'false')
      }
    })

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open')
        burger.setAttribute('aria-expanded', 'false')
        burger.focus()
      }
    })
  }

  function setupLangToggle() {
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = currentLang === 'zh' ? 'en' : 'zh'
        applyLang(next, { persist: true, pushUrl: true })
      })
    })

    window.addEventListener('popstate', (event) => {
      applyLang(normalizeLang(event.state?.lang) || resolveLang(), { persist: false, pushUrl: false })
    })
  }

  // 全局防止用户把真实文件拖入页面时浏览器直接打开或读取
  function setupSafeDropGuard() {
    window.addEventListener('dragover', (e) => {
      e.preventDefault()
    })
    window.addEventListener('drop', (e) => {
      e.preventDefault()
    })
  }

  window.HBSite = {
    getLang: () => currentLang,
    t: (zh, en) => (currentLang === 'zh' ? zh : en),
    onLangChange: (fn) => {
      listeners.push(fn)
    },
    setLang: (lang) => applyLang(lang, { persist: true, pushUrl: true }),
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLang(currentLang, { persist: false, pushUrl: false })
    setupNavigation()
    setupLangToggle()
    setupSafeDropGuard()
  })
})()
