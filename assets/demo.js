/* HunchBox 官网首页三组站内可操作示例（零外部请求、不读剪贴板与磁盘文件、无自动轮播） */
(function () {
  const iconPaths = {
    search: 'M19 10.8a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2.4 5.8 5 5',
    image:
      'M5 3.5h14A2.5 2.5 0 0 1 21.5 6v12a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18V6A2.5 2.5 0 0 1 5 3.5ZM3 17l5-5 4 4 5-6 4 5M9 8a1.3 1.3 0 1 1-2.6 0A1.3 1.3 0 0 1 9 8Z',
    text: 'M4 8V5h16v3m-8-3v14m-4 0h8',
    doc: 'M6 2.5h8l5 5V21H5V2.5ZM14 3v5h5M8 12h8m-8 4h6',
    long: 'M6 7V3h12v4M6 17v4h12v-4M3 10h18M3 14h18M9 6h6m-6 12h6',
    pin: 'm14 3 7 7-2 2-1-1-5 5v3l-1 1-8-8 1-1h3l5-5-1-1 2-2Zm-6 13-6 6',
    ok: 'm4 12 5 5L20 6',
    close: 'M6 6 18 18M18 6 6 18',
    minus: 'M4 12h16',
    filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 2.8q-1 .6-1 2M12 17v.1',
    zoom: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.5 5.5M7 10.5h7M10.5 7v7',
    scan: 'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4M2 12h20',
    clipboard: 'M8 5H5v16h14V5h-3M8 3h8v4H8Zm0 9h8m-8 4h5',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    down: 'm5 9 7 7 7-7',
    up: 'm5 15 7-7 7 7',
  }

  const t = (zh, en) => (window.HBSite ? window.HBSite.t(zh, en) : zh)
  const langParam = () => (window.HBSite ? window.HBSite.getLang() : 'zh')
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[c])

  const ic = (name, size = 18) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`

  const cmd = (act, body, cls = '', label = '') =>
    `<button type="button" class="${cls}" data-act="${act}" ${label ? 'title="' + esc(label) + '" aria-label="' + esc(label) + '"' : ''}>${body}</button>`

  const sampleArt = (idx) => `/assets/lake${idx}.jpg`
  const pic = (idx, cls = '') =>
    `<img class="${cls}" src="${sampleArt(idx)}" alt="${t('西湖风景插画样例', 'West Lake sample illustration')}">`

  function library() {
    return [
      [
        t('西湖日落', 'West Lake') + '.jpg',
        t('相册', 'Photos'),
        '3.8 MB',
        'sunset 西湖 杭州 湖 雷峰塔 游船 日落 杭州西湖 hangzhou lake pagoda 夕阳 boat orange',
      ],
      [
        t('雷峰塔 · 傍晚', 'Pagoda') + '.heic',
        t('相册', 'Photos'),
        '2.1 MB',
        'pagoda 西湖 杭州 雷峰塔 日落 傍晚 杭州西湖 lake hangzhou temple',
      ],
      [
        t('湖上泛舟', 'On the lake') + '.jpg',
        t('下载', 'Downloads'),
        '1.6 MB',
        '湖 西湖 杭州 湖上泛舟 游船 蓝色 船 hangzhou blue boat west lake',
      ],
      [
        t('西湖酒店发票', 'Hotel invoice') + '.png',
        t('报销', 'Expenses'),
        '412 KB',
        '杭州 西湖 酒店 金额 发票 1280.50 杭州西湖酒店 hotel invoice receipt',
      ],
      [
        t('杭州差旅报销', 'Trip expenses') + '.pdf',
        t('报销', 'Expenses'),
        '653 KB',
        '杭州 酒店 差旅 报销 金额 1280.50 hotel invoice expenses hangzhou',
      ],
      [
        t('杭州行程长截图', 'Itinerary') + '.png',
        t('截图', 'Screenshots'),
        '2.6 MB',
        '行程 杭州 长截图 出发 西湖游船 游船 杭州西湖 湖 码头 船票 出发地 boat lake cruise hangzhou ticket dock itinerary',
      ],
    ]
  }

  let state = null
  let tour = null
  let savedHeroState = null
  let toastTimer = null
  let refineTimer = null
  let modal = null

  function createState(mode = 0, scene = '') {
    return {
      mode,
      scene,
      query: ['', t('酒店 1280.50', 'hotel 1280.50'), t('西湖游船', 'Lake cruise'), ''][mode] || '',
      pick: null,
      match: 0,
      zoom: false,
      filtered: false,
      pin: false,
      exclude: null,
      source: 0,
      refining: false,
    }
  }

  function nameOf(j) {
    return library()[j][0]
  }

  function results() {
    const norm = (x) => x.toLowerCase().replaceAll(',', '')
    const words = norm(state.query.trim()).split(/\s+/).filter(Boolean)
    return library()
      .map((_, j) => j)
      .filter((j) => {
        const row = library()[j]
        if (state.filtered && j !== 1) return false
        if (state.exclude === j) return false
        if (state.mode === 0) return j < 3
        if (state.mode === 2) return j === 5
        if (!words.length) return true
        return words.every((w) => norm(row.join(' ')).includes(w))
      })
  }

  function matchType(j) {
    if (state.scene === 'file' && j === state.source) return ['exact', t('文件完全一致', 'Exact File Match')]
    if (state.mode === 3) return ['recent', '']
    return j < 3
      ? ['visual', state.mode === 0 ? t('相似图片', 'Similar Image') : t('画面', 'Visual')]
      : ['ocr', j === 4 ? t('第 2 页', 'Page 2') : t('文字命中', 'Text match')]
  }

  function thumb(j) {
    return j < 3 ? pic(j, 'thumb') : `<span class="thumb mini f${j}">${ic(j === 5 ? 'long' : 'doc', 22)}</span>`
  }

  function receipt(j) {
    return `<div class="receipt"><span>H A N G Z H O U</span><h4>${j === 3 ? t('西湖酒店', 'West Lake Hotel') : t('杭州差旅报销', 'Trip expenses')}</h4>
      <p>${j === 3 ? t('电子普通发票', 'E-invoice') : t('差旅明细 · 第 2 页', 'Expenses · Page 2')}</p>
      <div class="receiptRow"><span>${t('日期', 'Date')}</span> 2026.12.05</div>
      <div class="receiptRow"><span>${t('项目', 'Item')}</span> ${t('酒店住宿', 'Hotel stay')}</div>
      <div class="sum"><span>${t('合计', 'Total')}</span> <mark>¥ 1,280.50</mark></div></div>`
  }

  function itinerary() {
    const hits = [
      ['09:30', t('西湖游船 · 购票', 'Lake cruise · Tickets'), t('提前到湖滨码头取票', 'Collect tickets at Hubin Pier')],
      ['14:00', t('西湖游船 · 出发', 'Lake cruise · Departure'), t('湖滨二公园码头集合', 'Meet at Park Two Pier')],
      ['17:30', t('西湖游船 · 返程', 'Lake cruise · Return'), t('返回码头，步行至酒店', 'Walk back to the hotel')],
    ]
    return `<div class="timeline"><strong>${t('杭州一日游', 'A day in Hangzhou')}</strong><small>SAT &nbsp; · &nbsp; 12 / 05</small>${hits
      .map(
        ([time, title, sub], idx) =>
          `<div class="${idx === state.match ? 'active' : ''}"><b>${time}</b><span><mark>${title}</mark><small>${sub}</small></span></div>`,
      )
      .join('')}</div>`
  }

  function preview(j) {
    const long = j === 5
    return `<div class="preview"><div class="filename"><strong>${nameOf(j)}</strong><span>${j === 5 ? '1290 × 24000' : library()[j][2]}</span></div>
      <div class="viewport ${state.zoom ? 'zoomed' : ''}"><div class="visualContent">${j < 3 ? pic(j, 'largepic') : j < 5 ? receipt(j) : itinerary()}</div></div>
      <div class="bar">
        ${
          long
            ? cmd('prev', ic('up', 16), '', t('上一处 ⇧⌘G', 'Previous ⇧⌘G')) +
              `<b aria-live="polite">${state.match + 1} / 3</b>` +
              cmd('next', ic('down', 16), '', t('下一处 ⌘G', 'Next ⌘G'))
            : j < 3
              ? cmd('similar', ic('image', 15) + t('找相似图', 'Find Similar'))
              : cmd('detail', ic('doc', 15) + t('文件信息', 'Details'))
        }
        <s></s>${cmd('zoom', ic(state.zoom ? 'minus' : 'zoom', 16) + (state.zoom ? t('适应', 'Fit') : '100%'))}
        ${j < 3 ? '<s></s>' + cmd('detail', ic('help', 16), '', t('结果说明', 'About this match')) : ''}
      </div></div>`
  }

  function topbar() {
    const imageMode = state.mode === 0
    const chipName =
      state.scene === 'file' || state.exclude !== null ? nameOf(state.source) : t('剪贴板图片', 'Pasted image')
    return `<div class="searchbar">${ic('search', 20)}${
      imageMode
        ? `<div class="chip">${thumb(state.source)}<strong>${chipName}</strong>${cmd('clear', ic('close', 13), '', t('清除图片', 'Clear image'))}</div>`
        : ''
    }<input aria-label="${t('搜索内置样例', 'Search built-in samples')}" type="text" spellcheck="false" autocomplete="off" placeholder="${
      imageMode ? t('Esc 清除图片', 'Esc to clear') : t('输入关键词，或粘贴、拖入图片', 'Type keywords or paste an image')
    }" value="${esc(state.query)}">
      ${state.query ? cmd('clear', ic('close', 16), 'clear', t('清空搜索', 'Clear search')) : ''}
      ${cmd('filter', ic('filter', 17), state.filtered ? 'selectedTool' : '', t('筛选示例', 'Sample filter'))}
      ${cmd('pin', ic('pin', 17), state.pin ? 'selectedTool' : '', t('固定示例窗口', 'Pin sample window'))}
      ${cmd('quick', ic('help', 17), '', t('快捷键与说明', 'Shortcuts & help'))}</div>`
  }

  function blank(type) {
    const entries = {
      filtered: [
        'filter',
        t('筛选后没有结果', 'No results after filtering'),
        t('时间范围排除了样例文件，可重置筛选恢复。', 'The sample date range excluded matches. Reset filters to restore.'),
        'reset',
        t('重置筛选', 'Reset filters'),
      ],
      none: [
        'search',
        t('样例中没有匹配的文件', 'No sample files found'),
        t('试试「酒店 1280.50」「西湖」或「西湖游船」。', 'Try “hotel 1280.50”, “lake” or “lake cruise”.'),
        'clear',
        t('清空重来', 'Clear and reset'),
      ],
    }
    const entry = entries[type]
    return `<div class="blank">${ic(entry[0], 34)}<strong>${entry[1]}</strong><p>${entry[2]}</p>${cmd(entry[3], entry[4], 'button soft small')}</div>`
  }

  function renderModes() {
    const switcher = document.getElementById('switcher')
    if (!switcher || tour) return
    const items = [
      [t('以图搜图', 'Image search'), 'image'],
      [t('搜截图文字', 'Text search'), 'text'],
      [t('长图定位', 'Long screenshots'), 'long'],
    ]
    switcher.innerHTML = `<div class="modes" role="tablist" aria-label="${t('切换示例任务', 'Switch sample task')}">${items
      .map(
        ([label, iconName], k) =>
          `<button type="button" role="tab" aria-selected="${k === state.mode}" class="${k === state.mode ? 'on' : ''}" data-act="mode:${k}">${ic(iconName, 17)}${label}</button>`,
      )
      .join('')}</div>`
  }

  function draw(keepFocus = false) {
    const board = (modal && modal.open && document.getElementById('tourBoard')) || document.getElementById('demo')
    if (!board) return
    const prevInput = board.querySelector('input')
    const cursor = prevInput ? prevInput.selectionStart : null
    const list = results()
    if (!list.includes(state.pick)) state.pick = list[0] ?? null
    const err = !list.length ? (state.filtered ? 'filtered' : 'none') : null
    const long = !err && state.pick === 5

    board.innerHTML = `<div class="appbox">${
      topbar() +
      (err
        ? blank(err)
        : `<div class="split"><div class="list">${list
            .map((j) => {
              const [kind, tag] = matchType(j)
              return cmd(
                'pick:' + j,
                thumb(j) +
                  `<span><strong>${nameOf(j)}</strong><small>${library()[j][1]} · ${library()[j][2]}</small><em class="${kind}">${ic(kind === 'exact' ? 'ok' : kind === 'visual' ? 'image' : 'scan', 12)}${tag}</em></span>`,
                'row ' + (state.pick === j ? 'active' : ''),
              )
            })
            .join('')}</div>${preview(state.pick)}</div>`) +
      `<div class="status" role="status"><span><b></b>${t('样例演示', 'Sample')} · ${err ? 0 : list.length} ${t('项', 'items')}</span><span>${
        state.filtered
          ? t('近 7 天', 'Last 7 days')
          : long
            ? `⌘G ${t('下一处', 'Next')}　⇧⌘G ${t('上一处', 'Previous')}`
            : state.refining
              ? t('正在补充画面结果…', 'Adding visual results…')
              : state.mode === 0
                ? t('仅使用内置样例', 'Built-in samples only')
                : t('↑↓ 切换　Esc 清空', '↑↓ Select　Esc Clear')
      }</span></div>`
    }</div>`

    board.querySelectorAll('.row').forEach((row) => {
      row.setAttribute('aria-pressed', String(row.classList.contains('active')))
      row.querySelector('img')?.setAttribute('draggable', 'false')
    })
    board.querySelector('[data-act="pin"]')?.setAttribute('aria-pressed', String(state.pin))
    board.querySelector('[data-act="filter"]')?.setAttribute('aria-pressed', String(state.filtered))

    if (keepFocus) {
      const inp = board.querySelector('input')
      if (inp) {
        inp.focus({ preventScroll: true })
        if (cursor != null) inp.setSelectionRange(cursor, cursor)
      }
    }

    renderModes()

    if (state.zoom) {
      const vp = board.querySelector('.viewport')
      if (vp) {
        vp.scrollLeft = (vp.scrollWidth - vp.clientWidth) * 0.5
        vp.scrollTop = (vp.scrollHeight - vp.clientHeight) * (long ? state.match / 2 : 0.5)
        let drag = null
        vp.onpointerdown = (e) => {
          if (e.pointerType === 'touch') return
          e.preventDefault()
          vp.setPointerCapture(e.pointerId)
          drag = [e.clientX + vp.scrollLeft, e.clientY + vp.scrollTop]
        }
        vp.onpointermove = (e) => {
          if (drag) {
            vp.scrollLeft = drag[0] - e.clientX
            vp.scrollTop = drag[1] - e.clientY
          }
        }
        vp.onlostpointercapture = () => {
          drag = null
        }
      }
    }
  }

  function showToast(text) {
    const host = modal && modal.open ? document.getElementById('popToast') : document.getElementById('toast')
    if (!host) return
    clearTimeout(toastTimer)
    host.textContent = text
    host.classList.add('show')
    toastTimer = setTimeout(() => host.classList.remove('show'), 2500)
  }

  function popup(title, html, cls = '') {
    if (!modal) return
    modal.className = cls
    modal.innerHTML = `<div class="dialogTitle"><h2 id="dialogTitle">${title}</h2>${cmd('exit', ic('close', 19), 'iconbutton', t('关闭', 'Close'))}</div>${html}<div id="popToast" role="status"></div>`
    if (!modal.open) modal.showModal()
  }

  function closePop() {
    if (tour) {
      state = savedHeroState || createState(0)
      savedHeroState = null
      tour = null
      draw()
    }
    if (modal && modal.open) modal.close()
  }

  function openTour(k, step = 0) {
    if (!tour) savedHeroState = state
    tour = { k, step }
    const titles = [
      t('西湖示例 · 从聊天图找相似版本', 'West Lake · Find similar versions'),
      t('酒店票据 · 核对一笔金额', 'Hotel receipt · Verify an amount'),
      t('行程长图 · 在长图找下一处', 'Long itinerary · Jump to next match'),
    ]
    const flows = [
      [
        [
          t('从聊天复制一张压缩图', 'Start with a chat image'),
          t(
            '在 Mac 上复制聊天图片后按 ⌘V 粘贴搜索。点下方按钮用内置西湖样例模拟粘贴，不读取你的剪贴板或文件。',
            'On Mac, copy a chat picture and press ⌘V. Click below to simulate a paste with our built-in West Lake sample—no clipboard or disk access.',
          ),
          t('模拟粘贴压缩图', 'Simulate pasting image'),
        ],
        [
          t('看到「相似图片」并对照细节', 'Compare “Similar Image” matches'),
          t(
            '聊天软件压缩过的图片会标为「相似图片」（三张西湖风景图均不获核验标识）。点下方按钮模拟提供同一份本地原文件再试一次。',
            'Compressed chat pictures are labeled “Similar Image”. None of the three gets an exact badge yet. Next, simulate dropping an identical local file.',
          ),
          t('模拟提供同内容本地文件', 'Simulate identical local file'),
        ],
        [
          t('认准绿色「文件完全一致」', 'Spot the green “Exact File Match”'),
          t(
            '只有文件内容逐字节一致的候选才会显示「文件完全一致」；同景不同内容的另外两张仍为「相似图片」。点 100% 可放大核对。',
            'Only the file with identical bytes receives “Exact File Match”; the other two similar lake photos stay “Similar Image”. Click 100% to inspect details.',
          ),
          '',
        ],
      ],
      [
        [
          t('一键填入「酒店 1280.50」', 'Combine merchant and amount'),
          t(
            '只记得在西湖酒店花过 1280.50？点击下方按钮一键填入组合关键词，同时搜索截图和 PDF 报销单。',
            'Remember “hotel” and “1280.50”? Click below to fill in the combined query and search both screenshots and PDFs together.',
          ),
          t('填入「酒店 1280.50」', 'Fill “hotel 1280.50”'),
        ],
        [
          t('截图与 PDF 同时命中且金额高亮', 'Both screenshot and PDF match'),
          t(
            '左侧同时命中 PNG 发票截图与 PDF 差旅报销单，右侧预览自动高亮 ¥ 1,280.50。可点击切换文件，或清空重来。',
            'Both the PNG invoice and PDF expense report appear with ¥ 1,280.50 highlighted. Switch between them, or clear to start over.',
          ),
          '',
        ],
      ],
      [
        [
          t('在长截图里定位第一处命中', 'Find the first match in a long screenshot'),
          t(
            '点下方按钮在行程长截图中搜索「西湖游船」，第一处命中会自动高亮并显示计数 1 / 3。',
            'Click below to search “Lake cruise” in the long itinerary. The first match highlights with counter 1 / 3.',
          ),
          t('搜索「西湖游船」', 'Search “Lake cruise”'),
        ],
        [
          t('用上下箭头在三处命中间切换', 'Step through all three matches'),
          t(
            '点击预览底部的上下箭头（或按 ⌘G / ⇧⌘G），计数与高亮同步跳到 2 / 3、3 / 3。浏览器占用快捷键时按钮同样可用。',
            'Use the up/down arrows (or ⌘G / ⇧⌘G) to move between 1 / 3, 2 / 3, and 3 / 3 with synchronized highlights.',
          ),
          t('跳到下一处并放大', 'Next match & zoom'),
        ],
        [
          t('放大、平移并恢复适应窗口', 'Zoom, pan, and fit to window'),
          t(
            '已切换到 100% 放大视图：按住预览可拖动平移，点「适应」回到整图，仍可随时用上下箭头继续切换命中。',
            'Now zoomed to 100%: drag to pan around, click Fit to restore the full view, and continue stepping through matches anytime.',
          ),
          '',
        ],
      ],
    ]

    const flow = flows[k]
    const [title, desc, nextLabel] = flow[step]

    state = createState(!step ? 3 : k, k === 0 && step === 2 ? 'file' : '')
    if (k === 2 && step === 1) state.match = 0
    if (k === 2 && step === 2) {
      state.match = 1
      state.zoom = true
    }

    const restartBtn =
      step > 0
        ? cmd('step:0', t('重来', 'Restart'), 'button soft small', t('重新开始当前示例', 'Restart this demo'))
        : ''
    const backBtn =
      step > 0 ? cmd('step:' + (step - 1), ic('back', 16) + t('上一步', 'Back'), 'button soft small') : ''
    const primaryBtn = nextLabel
      ? cmd('step:' + (step + 1), nextLabel + ic('arrow', 16), 'button dark small')
      : cmd('exit', t('完成', 'Done') + ic('ok', 15), 'button dark small')

    const stageHtml =
      k === 0 && step === 0
        ? `<div class="mockChat"><small>${t('聊天压缩图 · 站内样例', 'Compressed chat photo · Sample')}</small>${pic(0)}<b>${ic('clipboard', 15)} ${t('准备模拟粘贴', 'Ready to simulate paste')}</b></div>`
        : '<div id="tourBoard" class="frame"></div>'

    popup(
      titles[k],
      `<div class="tourGrid"><div class="tourBg">${stageHtml}</div>
        <section>
          <span class="cap">0${step + 1} / 0${flow.length}</span>
          <h3>${title}</h3>
          <p>${desc}</p>
          <div class="tourActions">${backBtn}${primaryBtn}${restartBtn}</div>
        </section></div>`,
      'tour',
    )
    if (document.getElementById('tourBoard')) draw()
    // 翻页会替换弹窗内的控件，让键盘用户可以连续按回车完成演示。
    modal.querySelector('.tourActions .button.dark')?.focus({ preventScroll: true })
  }

  function showQuickHelp() {
    const l = langParam()
    popup(
      t('快捷键与操作说明', 'Shortcuts & help'),
      `<p>${t('在示例框内也可以体验常用快捷键，所有样例均留在站内。', 'Try common shortcuts inside the sample frame—all samples stay in the browser.')}</p>
      <div class="localkeys">${[
        [t('唤起或隐藏（客户端默认）', 'Toggle panel (app default)'), '⌃⌥ Space'],
        [t('聚焦搜索框', 'Focus search'), '⌘F'],
        [t('切换结果', 'Select result'), '↑ ↓'],
        [t('长图下一处 / 上一处', 'Next / previous match'), '⌘G　⇧⌘G'],
        [t('清空查询', 'Clear search'), 'Esc'],
      ]
        .map(([label, k]) => `<div>${label}<kbd>${k}</kbd></div>`)
        .join('')}</div>
      <div class="dialogActions">
        <a class="read" href="/support/?lang=${l}#keys">${t('查看完整快捷键', 'All shortcuts')}</a>
        <a class="button dark small" href="/support/?lang=${l}#start">${t('阅读使用指南', 'Read full guide')}</a>
      </div>`,
    )
  }

  function showDetail() {
    const j = state.pick
    if (j == null) return
    const l = langParam()
    const [kind, tag] = state.mode === 3 ? ['recent', t('样例文件', 'Sample file')] : matchType(j)
    const explain =
      kind === 'exact'
        ? t('两份样例文件内容逐字节一致，因此显示绿色「文件完全一致」。', 'Both sample files match byte for byte, showing the green “Exact File Match” badge.')
        : kind === 'visual'
          ? t('画面接近。聊天压缩图请结合放大预览核对细节，不能仅凭相似认定为原件。', 'Visually similar. Zoom in to check details before treating a compressed image as the original.')
          : t('右侧预览已自动高亮命中的关键金额或文字。', 'The preview automatically highlights the matched amount or phrase.')
    popup(
      nameOf(j),
      `<p>${library()[j][1]} · ${library()[j][2]}</p><h3 class="tagtitle ${kind}">${tag}</h3><p>${explain}</p>
      <div class="dialogActions"><a class="read" href="/support/?lang=${l}#${j < 3 ? 'image' : 'search'}">${t('在指南中了解更多', 'Learn more in the guide')}</a></div>`,
    )
  }

  function searchText(s) {
    state.scene = ''
    state.query = s
    state.mode = s.trim() ? 4 : 3
    state.exclude = null
    state.match = 0
    state.pick = null
    state.zoom = false
    clearTimeout(refineTimer)
    const snap = state
    state.refining = Boolean(s.trim())
    draw(true)
    if (state.refining) {
      refineTimer = setTimeout(() => {
        if (snap !== state) return
        state.refining = false
        const board = document.getElementById('tourBoard') || document.getElementById('demo')
        const rightStatus = board?.querySelector('.status span:last-child')
        if (rightStatus && !state.filtered && state.pick !== 5) {
          rightStatus.textContent = t('↑↓ 切换　Esc 清空', '↑↓ Select　Esc Clear')
        }
      }, 420)
    }
  }

  function runAction(action) {
    const [a, x] = action.split(':')
    const n = Number(x)

    if (a === 'exit') {
      closePop()
      return
    }
    if (a === 'tour') {
      openTour(n, 0)
      return
    }
    if (a === 'step' && tour) {
      openTour(tour.k, n)
      return
    }
    if (a === 'quick') {
      if (tour) showToast(t('完整快捷键可在使用指南中查看。', 'See the user guide for all shortcuts.'))
      else showQuickHelp()
      return
    }
    if (a === 'detail') {
      if (tour) showToast(t('相似图片请放大核对细节。', 'Zoom in to compare similar images.'))
      else showDetail()
      return
    }
    if (a === 'mode') {
      state = createState(n)
    } else if (a === 'pick') {
      state.pick = n
      state.match = 0
      state.zoom = false
    } else if (a === 'zoom') {
      state.zoom = !state.zoom
    } else if (a === 'clear') {
      const pin = state.pin
      state = createState(3)
      state.pin = pin
    } else if (a === 'pin') {
      state.pin = !state.pin
      showToast(state.pin ? t('示例窗口已固定', 'Sample panel pinned') : t('已恢复自动隐藏', 'Auto-hide restored'))
    } else if (a === 'prev' || a === 'next') {
      state.match = (state.match + (a === 'next' ? 1 : 2)) % 3
    } else if (a === 'reset' || a === 'filter') {
      state.filtered = a === 'filter' ? !state.filtered : false
      state.scene = ''
      state.zoom = false
      if (a === 'filter') {
        showToast(state.filtered ? t('已切换示例筛选：近 7 天', 'Sample filter: Last 7 days') : t('已重置示例筛选', 'Sample filter reset'))
      }
    } else if (a === 'paste' || a === 'file') {
      state = createState(0, a)
      showToast(t('仅使用内置西湖样例（不读取真实文件）', 'Using built-in West Lake sample only'))
    } else if (a === 'similar') {
      const current = state.pick
      state = createState(0)
      state.source = current
      state.exclude = current
      showToast(t('已排除当前图片并查找相似样例', 'Selected image excluded'))
    }

    draw()
    const board = document.getElementById('tourBoard') || document.getElementById('demo')
    if (a === 'clear') board?.querySelector('input')?.focus({ preventScroll: true })
    if (['pick', 'next', 'prev', 'zoom', 'pin', 'filter'].includes(a)) {
      const targetBtn = board?.querySelector(`[data-act="${action}"]`)
      targetBtn?.focus({ preventScroll: true })
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const demoEl = document.getElementById('demo')
    if (!demoEl) return
    modal = document.getElementById('overlay')
    state = createState(0)
    draw()

    if (window.HBSite) {
      window.HBSite.onLangChange(() => {
        if (!tour) {
          const prevMode = state.mode
          const prevScene = state.scene
          if (prevMode === 1 || prevMode === 2) {
            state = createState(prevMode, prevScene)
          }
          draw()
        } else {
          openTour(tour.k, tour.step)
        }
      })
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]')
      if (btn) {
        e.preventDefault()
        runAction(btn.dataset.act)
        return
      }
      if (modal && e.target === modal) {
        const r = modal.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          closePop()
        }
      }
    })

    if (modal) {
      modal.addEventListener('cancel', (e) => {
        e.preventDefault()
        closePop()
      })
    }

    document.addEventListener('input', (e) => {
      if (e.target.matches('.searchbar input') && !e.isComposing) {
        searchText(e.target.value)
      }
    })

    document.addEventListener('compositionend', (e) => {
      if (e.target.matches('.searchbar input')) {
        searchText(e.target.value)
      }
    })

    document.addEventListener('keydown', (e) => {
      if (e.isComposing || e.key === 'Process') return
      const board = (modal && modal.open && document.getElementById('tourBoard')) || document.getElementById('demo')
      if (!board || (modal && modal.open && !document.getElementById('tourBoard'))) return
      if (!board.contains(e.target) && !tour) return

      const keyName = e.key.toLowerCase()
      const mod = e.metaKey || e.ctrlKey
      let action = null

      if (mod && keyName === 'g' && state.pick === 5) action = e.shiftKey ? 'prev' : 'next'
      else if (mod && keyName === 'f') {
        e.preventDefault()
        board.querySelector('.searchbar input')?.focus()
        return
      } else if (keyName === 'escape' && !tour) {
        action = 'clear'
      } else if ((keyName === 'arrowup' || keyName === 'arrowdown') && state.pick != null) {
        const opts = results()
        const pos = opts.indexOf(state.pick) + (keyName === 'arrowup' ? -1 : 1)
        action = 'pick:' + opts[Math.max(0, Math.min(pos, opts.length - 1))]
      }

      if (action) {
        e.preventDefault()
        runAction(action)
      }
    })

    // 粘贴拦截：不读取真实剪贴板，仅触发内置样例演示
    document.addEventListener('paste', (e) => {
      if (!e.target.closest('.searchbar')) return
      e.preventDefault()
      runAction('paste')
    })

    // 拖放拦截：阻止浏览器读取或打开真实文件，仅演示内置样例
    ;['dragover', 'dragleave', 'drop'].forEach((ev) => {
      document.addEventListener(ev, (e) => {
        e.preventDefault()
        const el = e.target.closest('.appbox')
        if (ev !== 'dragover') {
          document.querySelectorAll('.dropping').forEach((node) => node.classList.remove('dropping'))
        }
        if (!el) return
        if (ev === 'dragover') {
          el.classList.add('dropping')
          el.dataset.tip = t('松开以演示搜图 · 仅使用内置样例', 'Release to demo · Built-in sample only')
        }
        if (ev === 'drop') {
          runAction('file')
        }
      })
    })
  })
})()
