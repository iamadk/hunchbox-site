/* HunchBox 帮助中心本地中英搜索与当前章节导航（不写 URL、不打日志、零网络请求） */
(function () {
  const VALID_ANCHORS = ['start', 'image', 'search', 'preview', 'missing', 'keys', 'pro', 'formats']

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[c])
  }

  document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('lookup')
    const clearBtn = document.getElementById('lookupClear')
    const foundEl = document.getElementById('found')
    const topicsWrap = document.getElementById('topicsWrap')
    const asideLinks = Array.from(document.querySelectorAll('.guide-aside a[data-topic]'))
    const topicSections = Array.from(document.querySelectorAll('.topic-card[id]'))
    const legacyBanner = document.getElementById('new')

    if (!input || !foundEl || !topicsWrap) return

    // 从静态 DOM 构建中英双语索引（标题 + 正文全量覆盖）
    const indexItems = []
    topicSections.forEach((sec) => {
      const id = sec.id
      const titleZh = sec.querySelector('.topic-title [data-i18n="zh"]')?.textContent?.trim() || ''
      const titleEn = sec.querySelector('.topic-title [data-i18n="en"]')?.textContent?.trim() || ''
      sec.querySelectorAll('.guideRow').forEach((row) => {
        const subZh = row.querySelector('h3 [data-i18n="zh"]')?.textContent?.trim() || ''
        const subEn = row.querySelector('h3 [data-i18n="en"]')?.textContent?.trim() || ''
        const bodyZh = row.querySelector('p[data-i18n="zh"]')?.textContent?.trim() || ''
        const bodyEn = row.querySelector('p[data-i18n="en"]')?.textContent?.trim() || ''
        const haystack = [titleZh, titleEn, subZh, subEn, bodyZh, bodyEn].join(' ').toLowerCase()
        indexItems.push({ id, titleZh, titleEn, subZh, subEn, bodyZh, bodyEn, haystack })
      })
    })

    function setActiveNav(topicId) {
      asideLinks.forEach((a) => {
        const isCurrent = a.dataset.topic === topicId
        a.classList.toggle('active', isCurrent)
        if (isCurrent) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
      topicSections.forEach((sec) => {
        sec.classList.toggle('is-target', sec.id === topicId)
      })
    }

    function applyHash(scrollToTarget) {
      const raw = window.location.hash.replace(/^#/, '').trim()
      if (raw === 'new' && legacyBanner) {
        setActiveNav('')
        if (scrollToTarget) legacyBanner.scrollIntoView({ behavior: 'auto', block: 'start' })
        return
      }
      if (VALID_ANCHORS.includes(raw)) {
        setActiveNav(raw)
        const target = document.getElementById(raw)
        if (target && scrollToTarget) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' })
        }
      } else {
        // 未知主题回退帮助首页，默认高亮第一篇
        setActiveNav('start')
      }
    }

    function renderSearch(rawQuery) {
      const q = rawQuery.trim().toLowerCase()
      if (clearBtn) clearBtn.hidden = !q

      if (!q) {
        foundEl.hidden = true
        foundEl.innerHTML = ''
        topicsWrap.hidden = false
        return
      }

      const terms = q.split(/\s+/).filter(Boolean)
      const matches = indexItems.filter((item) => terms.every((term) => item.haystack.includes(term)))
      const isZh = window.HBSite ? window.HBSite.getLang() === 'zh' : true

      topicsWrap.hidden = true
      foundEl.hidden = false

      if (matches.length === 0) {
        foundEl.innerHTML = `
          <div class="empty-search">
            <h3>${isZh ? '没有找到相关内容' : 'No matching guide entries'}</h3>
            <p>${
              isZh
                ? '试试搜索「粘贴」「恢复购买」「快捷键」或「云端文件」，也可以直接查看排障指南或联系我们。'
                : 'Try “paste”, “Restore Purchases”, “shortcut” or “iCloud”, or check troubleshooting below.'
            }</p>
            <div class="ctas">
              <button type="button" class="button dark small" data-clear-search>${isZh ? '清空搜索' : 'Clear search'}</button>
              <a href="#missing" class="button soft small" data-jump-topic="missing">${isZh ? '查看排障指南' : 'Troubleshooting'}</a>
              <a href="mailto:zcy20230101@gmail.com" class="read">${isZh ? '联系支持' : 'Email support'}</a>
            </div>
          </div>
        `
        return
      }

      const listHtml = matches
        .map((m) => {
          const topicTitle = isZh ? m.titleZh : m.titleEn
          const subTitle = isZh ? m.subZh : m.subEn
          const body = isZh ? m.bodyZh : m.bodyEn
          return `<a class="foundResult" href="#${esc(m.id)}" data-jump-topic="${esc(m.id)}">
            <small>${esc(topicTitle)}</small>
            <h3>${esc(subTitle)}</h3>
            <p>${esc(body)}</p>
          </a>`
        })
        .join('')

      foundEl.innerHTML = `
        <div class="found-head">
          <h3>${matches.length} ${isZh ? '条匹配结果' : matches.length === 1 ? 'result' : 'results'}</h3>
          <button type="button" class="read" data-clear-search>${isZh ? '清空搜索' : 'Clear search'}</button>
        </div>
        ${listHtml}
      `
    }

    function clearSearch(focusInput) {
      input.value = ''
      renderSearch('')
      if (focusInput) input.focus()
    }

    input.addEventListener('input', () => {
      renderSearch(input.value)
    })

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && input.value) {
        e.preventDefault()
        clearSearch(true)
      }
    })

    if (clearBtn) {
      clearBtn.addEventListener('click', () => clearSearch(true))
    }

    foundEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-clear-search]')) {
        clearSearch(true)
        return
      }
      const jump = e.target.closest('[data-jump-topic]')
      if (jump) {
        const topicId = jump.getAttribute('data-jump-topic')
        clearSearch(false)
        setActiveNav(topicId)
      }
    })

    asideLinks.forEach((a) => {
      a.addEventListener('click', () => {
        if (input.value) clearSearch(false)
        setActiveNav(a.dataset.topic)
      })
    })

    window.addEventListener('hashchange', () => {
      applyHash(true)
    })

    if (window.HBSite) {
      window.HBSite.onLangChange(() => {
        if (input.value.trim()) renderSearch(input.value)
      })
    }

    // 滚动监听：非搜索状态下同步侧栏高亮
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (input.value.trim()) return
          const visible = entries.filter((en) => en.isIntersecting)
          if (visible.length) {
            visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
            const id = visible[0].target.id
            if (VALID_ANCHORS.includes(id)) {
              asideLinks.forEach((a) => {
                const isCurrent = a.dataset.topic === id
                a.classList.toggle('active', isCurrent)
                if (isCurrent) a.setAttribute('aria-current', 'location')
                else a.removeAttribute('aria-current')
              })
            }
          }
        },
        { rootMargin: '-12% 0px -68% 0px', threshold: 0 },
      )
      topicSections.forEach((sec) => observer.observe(sec))
    }

    applyHash(Boolean(window.location.hash))
  })
})()
