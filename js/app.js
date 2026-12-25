/* 澄境 · AI 时代起始页主交互逻辑 */
(function () {
  const { AppStore, SceneCatalog, EngineCatalog } = window;
  let state = AppStore.loadState();
  let activeLensId = null;
  let localWallpaperObjectUrl = null;
  let popoverItems = [];
  let popoverSelectedIndex = -1;
  let isZenMode = false;

  // DOM 引用
  const el = {
    canvas: document.getElementById('scene-canvas'),
    photoLayer: document.getElementById('photo-layer'),
    grainLayer: document.getElementById('grain-layer'),
    dateDisplay: document.getElementById('date-display'),
    clockTime: document.getElementById('clock-time'),
    greetingLine: document.getElementById('greeting-line'),
    sceneLabel: document.getElementById('current-scene-label'),
    sceneCredit: document.getElementById('scene-credit'),

    engineRail: document.getElementById('engine-rail'),
    commandForm: document.getElementById('command-form'),
    commandInput: document.getElementById('command-input'),
    activeEngineBadge: document.getElementById('active-engine-badge'),
    activeEngineIcon: document.getElementById('active-engine-icon'),
    activeEngineName: document.getElementById('active-engine-name'),
    activeLensTag: document.getElementById('active-lens-tag'),
    activeLensLabel: document.getElementById('active-lens-label'),
    clearLensBtn: document.getElementById('clear-lens-btn'),
    lensRail: document.getElementById('lens-rail'),
    commandPopover: document.getElementById('command-popover'),
    btnMultiLaunch: document.getElementById('btn-multi-launch'),

    shortcutDock: document.getElementById('shortcut-dock'),
    shortcutModal: document.getElementById('shortcut-modal'),
    shortcutModalTitle: document.getElementById('shortcut-modal-title'),
    shortcutForm: document.getElementById('shortcut-form'),
    shortcutId: document.getElementById('shortcut-id'),
    shortcutTitle: document.getElementById('shortcut-title'),
    shortcutUrl: document.getElementById('shortcut-url'),
    shortcutTag: document.getElementById('shortcut-tag'),
    btnShortcutDelete: document.getElementById('btn-shortcut-delete'),
    btnShortcutCancel: document.getElementById('btn-shortcut-cancel'),
    btnShortcutCancel2: document.getElementById('btn-shortcut-cancel-2'),

    btnLeaderboard: document.getElementById('btn-leaderboard'),
    btnSceneNext: document.getElementById('btn-scene-next'),
    btnZen: document.getElementById('btn-zen'),
    zenExitPill: document.getElementById('zen-exit-pill'),
    btnWallpaper: document.getElementById('btn-wallpaper'),
    btnSettings: document.getElementById('btn-settings'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    wallpaperDrawer: document.getElementById('wallpaper-drawer'),
    settingsDrawer: document.getElementById('settings-drawer'),
    leaderboardDrawer: document.getElementById('leaderboard-drawer'),

    sceneGrid: document.getElementById('scene-grid'),
    wallpaperFileInput: document.getElementById('wallpaper-file-input'),
    wallpaperUrlInput: document.getElementById('wallpaper-url-input'),
    btnApplyUrl: document.getElementById('btn-apply-url'),
    rangeDim: document.getElementById('range-dim'),
    valDim: document.getElementById('val-dim'),
    rangeBlur: document.getElementById('range-blur'),
    valBlur: document.getElementById('val-blur'),
    toggleGrain: document.getElementById('toggle-grain'),
    toggleMotion: document.getElementById('toggle-motion'),
    clockStyleGroup: document.getElementById('clock-style-group'),
    toggleSeconds: document.getElementById('toggle-seconds'),

    inputUserName: document.getElementById('input-user-name'),
    inputMotto: document.getElementById('input-motto'),
    toggleNewtab: document.getElementById('toggle-newtab'),
    multiEngineList: document.getElementById('multi-engine-list'),
    engineToggleList: document.getElementById('engine-toggle-list'),
    btnExportConfig: document.getElementById('btn-export-config'),
    importConfigInput: document.getElementById('import-config-input'),
    btnResetConfig: document.getElementById('btn-reset-config'),

    btnMemo: document.getElementById('btn-memo'),
    memoDot: document.getElementById('memo-dot'),
    memoPanel: document.getElementById('memo-panel'),
    memoTextarea: document.getElementById('memo-textarea'),
    memoCount: document.getElementById('memo-count'),
    btnMemoClose: document.getElementById('btn-memo-close'),
    btnMemoSend: document.getElementById('btn-memo-send'),
    btnMemoClear: document.getElementById('btn-memo-clear'),

    toastContainer: document.getElementById('toast-container')
  };

  const sceneRenderer = SceneCatalog.createSceneRenderer(el.canvas);
  const leaderboard = window.LeaderboardModule
    ? window.LeaderboardModule.initLeaderboard({
        onSelectEngine: (engineId) => {
          if (!state.enabledEngines.includes(engineId)) {
            state.enabledEngines.push(engineId);
            persist();
          }
          setActiveEngine(engineId, true);
          closeAllDrawers();
          el.commandInput.focus();
        },
        onToast: showToast,
        getOpenInNewTab: () => state.openInNewTab
      })
    : null;

  /* ==================== 工具函数 ==================== */
  function showToast(message, duration = 2600) {
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    el.toastContainer.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(-6px)';
      node.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => node.remove(), 230);
    }, duration);
  }

  function persist() {
    AppStore.saveState(state);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function isLikelyUrl(text) {
    const trimmed = text.trim();
    if (/\s/.test(trimmed)) return false;
    if (/^https?:\/\/[^\s]+$/i.test(trimmed)) return true;
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?$/i.test(trimmed);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {
      // 回退到临时 textarea
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  function openTargetUrl(url) {
    if (state.openInNewTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
  }

  /* ==================== 时钟与问候语 ==================== */
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function getTimeGreeting(hour) {
    const namePart = state.userName.trim() ? `，${state.userName.trim()}` : '';
    if (hour >= 5 && hour < 9) return `早安${namePart} · 晨光清朗，从容起念`;
    if (hour >= 9 && hour < 12) return `上午好${namePart} · 专注当下，静水深流`;
    if (hour >= 12 && hour < 14) return `午安${namePart} · 稍作舒展，蓄满灵感`;
    if (hour >= 14 && hour < 18) return `下午好${namePart} · 思绪澄明，步履轻盈`;
    if (hour >= 18 && hour < 22) return `晚上好${namePart} · 暮色温柔，万物归静`;
    return `夜深了${namePart} · 万籁俱寂，独守星光`;
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    el.clockTime.textContent = state.showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;

    const month = now.getMonth() + 1;
    const day = now.getDate();
    const week = WEEKDAYS[now.getDay()];
    el.dateDisplay.textContent = `${month}月${day}日 · ${week}`;

    el.greetingLine.textContent = state.motto.trim() || getTimeGreeting(now.getHours());
  }

  /* ==================== 壁纸与氛围渲染 ==================== */
  function applyAtmosphere() {
    document.documentElement.style.setProperty('--scrim-opacity', (state.dim / 100).toFixed(2));
    document.documentElement.style.setProperty('--wallpaper-blur', `${state.blur}px`);
    el.grainLayer.classList.toggle('off', !state.grain);
    document.body.dataset.clockStyle = state.clockStyle || 'modern';

    el.rangeDim.value = state.dim;
    el.valDim.textContent = `${state.dim}%`;
    el.rangeBlur.value = state.blur;
    el.valBlur.textContent = `${state.blur}px`;
    el.toggleGrain.checked = state.grain;
    el.toggleMotion.checked = state.motion;
    el.toggleSeconds.checked = state.showSeconds;

    Array.from(el.clockStyleGroup.querySelectorAll('.seg-btn')).forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.clockStyle === state.clockStyle);
    });
  }

  async function applyWallpaper() {
    const scene = sceneRenderer.setScene(state.sceneId);
    sceneRenderer.setMotion(state.motion);

    if (state.wallpaperMode === 'local') {
      const blob = await AppStore.loadLocalWallpaper();
      if (blob) {
        if (localWallpaperObjectUrl) URL.revokeObjectURL(localWallpaperObjectUrl);
        localWallpaperObjectUrl = URL.createObjectURL(blob);
        el.photoLayer.style.backgroundImage = `url("${localWallpaperObjectUrl}")`;
        el.photoLayer.classList.add('visible');
        sceneRenderer.setPaused(true);
        el.sceneLabel.textContent = '自定义壁纸';
        el.sceneCredit.textContent = '本地自定义高清壁纸 · 仅存储于本机';
        renderSceneGrid();
        return;
      } else {
        state.wallpaperMode = 'scene';
        persist();
      }
    }

    if (state.wallpaperMode === 'url' && state.wallpaperUrl) {
      el.photoLayer.style.backgroundImage = `url("${state.wallpaperUrl}")`;
      el.photoLayer.classList.add('visible');
      sceneRenderer.setPaused(true);
      el.sceneLabel.textContent = '网络壁纸';
      el.sceneCredit.textContent = '自定义网络高清壁纸';
      el.wallpaperUrlInput.value = state.wallpaperUrl;
      renderSceneGrid();
      return;
    }

    // 默认动态光影场景
    el.photoLayer.classList.remove('visible');
    syncScenePause();
    el.sceneLabel.textContent = scene.name;
    el.sceneCredit.textContent = `${scene.name} · ${scene.subtitle}`;
    renderSceneGrid();
  }

  function renderSceneGrid() {
    el.sceneGrid.innerHTML = SceneCatalog.SCENES.map((scene) => {
      const isActive = state.wallpaperMode === 'scene' && state.sceneId === scene.id;
      return `
        <button type="button" class="scene-card ${isActive ? 'active' : ''}" data-scene-id="${scene.id}" style="background: ${scene.preview}">
          <span class="scene-card-name">${escapeHtml(scene.name)}</span>
          <span class="scene-card-sub">${escapeHtml(scene.subtitle)}</span>
        </button>
      `;
    }).join('');
  }

  function cycleNextScene() {
    const list = SceneCatalog.SCENES;
    const idx = list.findIndex((s) => s.id === state.sceneId);
    const next = list[(idx + 1) % list.length];
    state.sceneId = next.id;
    state.wallpaperMode = 'scene';
    persist();
    applyWallpaper();
    showToast(`已切换光影场景：${next.name}`);
  }

  /* ==================== AI 引擎与指令栏 ==================== */
  function getEnabledEngines() {
    const list = EngineCatalog.ENGINES.filter((e) => state.enabledEngines.includes(e.id));
    return list.length ? list : [EngineCatalog.ENGINES[0]];
  }

  function getActiveEngine() {
    const enabled = getEnabledEngines();
    return enabled.find((e) => e.id === state.activeEngineId) || enabled[0];
  }

  function setActiveEngine(engineId, silent = false) {
    const engine = EngineCatalog.getEngineById(engineId);
    state.activeEngineId = engine.id;
    persist();
    renderEngineRail();
    updateActiveEngineUI();
    if (!silent) {
      el.commandInput.focus();
    }
  }

  function cycleEngine(step = 1) {
    const enabled = getEnabledEngines();
    const idx = enabled.findIndex((e) => e.id === state.activeEngineId);
    const next = enabled[(idx + step + enabled.length) % enabled.length];
    setActiveEngine(next.id, true);
  }

  function renderEngineRail() {
    const enabled = getEnabledEngines();
    if (!enabled.some((e) => e.id === state.activeEngineId)) {
      state.activeEngineId = enabled[0].id;
    }

    el.engineRail.innerHTML = enabled
      .map((eng) => {
        const active = eng.id === state.activeEngineId;
        return `
          <button type="button" role="tab" aria-selected="${active}" class="engine-chip ${active ? 'active' : ''}" data-engine-id="${eng.id}" title="切换至 ${eng.name}（或输入 /${eng.alias}）">
            <span class="engine-svg">${eng.icon}</span>
            <span>${escapeHtml(eng.name)}</span>
            <span class="engine-key">/${eng.alias}</span>
          </button>
        `;
      })
      .join('');
  }

  function updateActiveEngineUI() {
    const engine = getActiveEngine();
    el.activeEngineIcon.innerHTML = engine.icon;
    el.activeEngineName.textContent = engine.name;
    el.commandInput.placeholder = engine.placeholder;
  }

  function renderLensRail() {
    el.lensRail.innerHTML = EngineCatalog.PROMPT_LENSES.map((lens) => {
      const active = activeLensId === lens.id;
      return `
        <button type="button" class="lens-chip ${active ? 'active' : ''}" data-lens-id="${lens.id}">
          ${escapeHtml(lens.label)}
        </button>
      `;
    }).join('');

    const activeLens = EngineCatalog.getLensById(activeLensId);
    if (activeLens) {
      el.activeLensLabel.textContent = activeLens.label;
      el.activeLensTag.classList.remove('hidden');
    } else {
      el.activeLensTag.classList.add('hidden');
    }
  }

  function parsePromptInput(raw) {
    let text = raw.trim();
    let targetEngine = getActiveEngine();

    // 支持斜杠快捷指定引擎，如 "/p 量子计算最新进展"
    const slashMatch = text.match(/^\/([a-zA-Z]{1,10})(?:\s+(.*))?$/);
    if (slashMatch) {
      const matchedEngine = EngineCatalog.findEngineByAlias(slashMatch[1]);
      if (matchedEngine) {
        targetEngine = matchedEngine;
        text = (slashMatch[2] || '').trim();
      }
    }

    const lens = EngineCatalog.getLensById(activeLensId);
    const fullPrompt = lens && text ? `${lens.prefix}${text}` : text;

    return {
      engine: targetEngine,
      rawQuery: text,
      fullPrompt
    };
  }

  function pushHistory(query, engineId) {
    const clean = query.trim();
    if (!clean) return;
    state.history = [
      { query: clean, engineId, ts: Date.now() },
      ...state.history.filter((h) => h.query !== clean)
    ].slice(0, 12);
    persist();
  }

  async function launchSingle(rawText) {
    const trimmed = rawText.trim();

    // 直接输入网址时优雅直达
    if (trimmed && !activeLensId && isLikelyUrl(trimmed)) {
      openTargetUrl(normalizeUrl(trimmed));
      el.commandInput.value = '';
      hidePopover();
      return;
    }

    const { engine, rawQuery, fullPrompt } = parsePromptInput(trimmed);

    // 仅切换引擎（如只输入 "/c" 回车）
    if (trimmed.startsWith('/') && !rawQuery) {
      setActiveEngine(engine.id);
      el.commandInput.value = '';
      hidePopover();
      showToast(`已切换至 ${engine.name}`);
      return;
    }

    // 空输入：直接打开当前 AI 首页
    if (!fullPrompt) {
      openTargetUrl(engine.homeUrl);
      hidePopover();
      return;
    }

    pushHistory(rawQuery, engine.id);

    if (engine.supportsQuery) {
      openTargetUrl(engine.buildUrl(fullPrompt));
    } else {
      const copied = await copyToClipboard(fullPrompt);
      openTargetUrl(engine.buildUrl(fullPrompt));
      if (copied) {
        showToast(`已复制问题并打开 ${engine.name}，粘贴即可发送`, 3400);
      } else {
        showToast(`已打开 ${engine.name}`, 2400);
      }
    }

    el.commandInput.value = '';
    activeLensId = null;
    renderLensRail();
    hidePopover();
  }

  async function launchMulti(rawText) {
    const { rawQuery, fullPrompt } = parsePromptInput(rawText);
    const targets = state.multiEngines
      .map((id) => EngineCatalog.getEngineById(id))
      .filter(Boolean);

    if (!targets.length) {
      showToast('请先在设置中至少勾选一个多模型入口');
      return;
    }

    if (!fullPrompt) {
      targets.forEach((eng) => window.open(eng.homeUrl, '_blank', 'noopener,noreferrer'));
      showToast(`已同时打开 ${targets.map((t) => t.name).join(' · ')}`);
      return;
    }

    pushHistory(rawQuery, targets[0].id);
    const needsClipboard = targets.some((t) => !t.supportsQuery);
    if (needsClipboard) {
      await copyToClipboard(fullPrompt);
    }

    let blocked = 0;
    targets.forEach((eng) => {
      const win = window.open(eng.buildUrl(fullPrompt), '_blank', 'noopener,noreferrer');
      if (!win) blocked++;
    });

    if (blocked > 0) {
      showToast(`有 ${blocked} 个标签页被浏览器拦截，请在地址栏允许弹窗后重试`, 4000);
    } else if (needsClipboard) {
      showToast(`已同时发起 ${targets.length} 个 AI 提问（不支持直带参数的模型已为你复制问题）`, 3600);
    } else {
      showToast(`已同时向 ${targets.map((t) => t.name).join('、')} 发起提问`);
    }

    el.commandInput.value = '';
    activeLensId = null;
    renderLensRail();
    hidePopover();
  }

  /* ==================== 指令栏智能下拉（斜杠菜单 + 历史） ==================== */
  function hidePopover() {
    el.commandPopover.classList.add('hidden');
    popoverItems = [];
    popoverSelectedIndex = -1;
  }

  function renderPopover() {
    const value = el.commandInput.value;

    // 1. 斜杠指令联想
    if (value.startsWith('/') && !value.includes(' ')) {
      const kw = value.slice(1).toLowerCase();
      const matched = EngineCatalog.ENGINES.filter(
        (e) => e.alias.startsWith(kw) || e.name.toLowerCase().includes(kw) || e.id.includes(kw)
      );
      if (!matched.length) {
        hidePopover();
        return;
      }

      popoverItems = matched.map((eng) => ({ type: 'engine', engine: eng }));
      popoverSelectedIndex = 0;

      el.commandPopover.innerHTML = `
        <div class="popover-heading"><span>快速切换 AI / 搜索引擎</span><span>↵ 选择</span></div>
        ${matched
          .map(
            (eng, i) => `
          <button type="button" class="popover-item ${i === 0 ? 'selected' : ''}" data-pop-index="${i}">
            <span class="popover-item-left">
              <span class="engine-svg" style="width:15px;height:15px;display:inline-flex;">${eng.icon}</span>
              <span class="popover-item-text">${escapeHtml(eng.name)}</span>
            </span>
            <span class="popover-badge">/${eng.alias}</span>
          </button>
        `
          )
          .join('')}
      `;
      el.commandPopover.classList.remove('hidden');
      return;
    }

    // 2. 输入框为空聚焦时展示最近提问历史
    if (!value.trim() && state.history.length > 0 && document.activeElement === el.commandInput) {
      const items = state.history.slice(0, 6);
      popoverItems = items.map((h) => ({ type: 'history', item: h }));
      popoverSelectedIndex = -1;

      el.commandPopover.innerHTML = `
        <div class="popover-heading">
          <span>最近提问</span>
          <button type="button" class="popover-clear-btn" data-clear-history>清空</button>
        </div>
        ${items
          .map((h, i) => {
            const eng = EngineCatalog.getEngineById(h.engineId);
            return `
              <button type="button" class="popover-item" data-pop-index="${i}">
                <span class="popover-item-left">
                  <span class="popover-item-text">${escapeHtml(h.query)}</span>
                </span>
                <span class="popover-meta">${escapeHtml(eng.name)}</span>
              </button>
            `;
          })
          .join('')}
      `;
      el.commandPopover.classList.remove('hidden');
      return;
    }

    hidePopover();
  }

  function highlightPopoverSelection() {
    Array.from(el.commandPopover.querySelectorAll('.popover-item')).forEach((node, idx) => {
      node.classList.toggle('selected', idx === popoverSelectedIndex);
    });
  }

  function applyPopoverItem(idx) {
    const entry = popoverItems[idx];
    if (!entry) return;
    if (entry.type === 'engine') {
      setActiveEngine(entry.engine.id);
      el.commandInput.value = '';
      hidePopover();
    } else if (entry.type === 'history') {
      setActiveEngine(entry.item.engineId, true);
      el.commandInput.value = entry.item.query;
      el.commandInput.focus();
      hidePopover();
    }
  }

  /* ==================== 底部快捷坞 ==================== */
  function getFaviconUrl(url) {
    try {
      const host = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
    } catch (e) {
      return '';
    }
  }

  function renderDock() {
    const itemsHtml = state.shortcuts
      .map((sc) => {
        const tag = (sc.tag || sc.title.slice(0, 2)).toUpperCase();
        const favicon = getFaviconUrl(sc.url);
        const targetAttr = state.openInNewTab ? 'target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a class="dock-item" href="${escapeHtml(sc.url)}" ${targetAttr} title="${escapeHtml(sc.title)} · ${escapeHtml(sc.url)}">
            <span class="dock-icon" data-fallback="${escapeHtml(tag)}">
              ${favicon ? `<img src="${favicon}" alt="" loading="lazy" onerror="this.remove();this.parentNode.textContent=this.parentNode.dataset.fallback;" />` : escapeHtml(tag)}
            </span>
            <span class="dock-label">${escapeHtml(sc.title)}</span>
            <button type="button" class="dock-edit-btn" data-edit-shortcut="${sc.id}" title="编辑快捷入口" aria-label="编辑 ${escapeHtml(sc.title)}">✎</button>
          </a>
        `;
      })
      .join('');

    const addHtml = `
      <button type="button" class="dock-item dock-add-btn" id="btn-add-shortcut" title="添加新的无广告快捷入口">
        <span class="dock-icon">+</span>
        <span class="dock-label">添加</span>
      </button>
    `;

    el.shortcutDock.innerHTML = itemsHtml + addHtml;
  }

  function openShortcutModal(shortcut = null) {
    if (shortcut) {
      el.shortcutModalTitle.textContent = '编辑快捷入口';
      el.shortcutId.value = shortcut.id;
      el.shortcutTitle.value = shortcut.title;
      el.shortcutUrl.value = shortcut.url;
      el.shortcutTag.value = shortcut.tag || '';
      el.btnShortcutDelete.classList.remove('hidden');
    } else {
      el.shortcutModalTitle.textContent = '添加快捷入口';
      el.shortcutId.value = '';
      el.shortcutTitle.value = '';
      el.shortcutUrl.value = '';
      el.shortcutTag.value = '';
      el.btnShortcutDelete.classList.add('hidden');
    }
    el.shortcutModal.classList.remove('hidden');
    syncScenePause();
    setTimeout(() => el.shortcutTitle.focus(), 40);
  }

  function closeShortcutModal() {
    el.shortcutModal.classList.add('hidden');
    syncScenePause();
  }

  /* ==================== 抽屉与设置面板 ==================== */
  function syncScenePause() {
    const isPhotoWallpaper = state.wallpaperMode !== 'scene';
    const isOverlayOpen =
      !el.drawerBackdrop.classList.contains('hidden') ||
      !el.shortcutModal.classList.contains('hidden');
    // 在壁纸抽屉中时保留背景动效方便实时预览，其余抽屉/弹窗自动暂停动态 Canvas 以释放 GPU
    const isPreviewingWallpaper = !el.wallpaperDrawer.classList.contains('hidden');
    sceneRenderer.setPaused(isPhotoWallpaper || (isOverlayOpen && !isPreviewingWallpaper));
  }

  function openDrawer(drawerEl) {
    el.wallpaperDrawer.classList.add('hidden');
    el.settingsDrawer.classList.add('hidden');
    el.leaderboardDrawer.classList.add('hidden');
    drawerEl.classList.remove('hidden');
    el.drawerBackdrop.classList.remove('hidden');
    syncScenePause();
  }

  function closeAllDrawers() {
    el.wallpaperDrawer.classList.add('hidden');
    el.settingsDrawer.classList.add('hidden');
    el.leaderboardDrawer.classList.add('hidden');
    el.drawerBackdrop.classList.add('hidden');
    syncScenePause();
  }

  function renderSettingsLists() {
    el.inputUserName.value = state.userName || '';
    el.inputMotto.value = state.motto || '';
    el.toggleNewtab.checked = !!state.openInNewTab;

    // 多模型同问列表（仅 AI 类）
    el.multiEngineList.innerHTML = EngineCatalog.ENGINES.filter((e) => e.category === 'ai')
      .map((eng) => {
        const checked = state.multiEngines.includes(eng.id);
        return `
          <label class="check-pill">
            <input type="checkbox" data-multi-engine="${eng.id}" ${checked ? 'checked' : ''} />
            <span>${escapeHtml(eng.name)}</span>
          </label>
        `;
      })
      .join('');

    // 引擎显示开关
    el.engineToggleList.innerHTML = EngineCatalog.ENGINES.map((eng) => {
      const checked = state.enabledEngines.includes(eng.id);
      return `
        <label class="check-pill">
          <input type="checkbox" data-toggle-engine="${eng.id}" ${checked ? 'checked' : ''} />
          <span>${escapeHtml(eng.name)} <small style="opacity:0.45">/${eng.alias}</small></span>
        </label>
      `;
    }).join('');
  }

  /* ==================== 灵感便签 ==================== */
  function updateMemoUI() {
    const val = state.memo || '';
    el.memoTextarea.value = val;
    el.memoCount.textContent = `${val.length} 字`;
    el.memoDot.classList.toggle('hidden', val.trim().length === 0);
  }

  function toggleMemo(forceState) {
    const shouldOpen = typeof forceState === 'boolean' ? forceState : el.memoPanel.classList.contains('hidden');
    el.memoPanel.classList.toggle('hidden', !shouldOpen);
    if (shouldOpen) {
      setTimeout(() => el.memoTextarea.focus(), 40);
    }
  }

  /* ==================== 禅意纯享模式 ==================== */
  function setZenMode(active) {
    isZenMode = !!active;
    document.body.classList.toggle('zen-mode', isZenMode);
    el.zenExitPill.classList.toggle('hidden', !isZenMode);
    if (isZenMode) {
      closeAllDrawers();
      toggleMemo(false);
      hidePopover();
    }
  }

  /* ==================== 事件绑定 ==================== */
  function bindEvents() {
    // 引擎切换带
    el.engineRail.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-engine-id]');
      if (!chip) return;
      setActiveEngine(chip.dataset.engineId);
    });

    el.activeEngineBadge.addEventListener('click', () => cycleEngine(1));

    // 提示词模板胶囊
    el.lensRail.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lens-id]');
      if (!btn) return;
      const id = btn.dataset.lensId;
      activeLensId = activeLensId === id ? null : id;
      renderLensRail();
      el.commandInput.focus();
    });

    el.clearLensBtn.addEventListener('click', () => {
      activeLensId = null;
      renderLensRail();
      el.commandInput.focus();
    });

    // 指令提交
    el.commandForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!el.commandPopover.classList.contains('hidden') && popoverSelectedIndex >= 0) {
        applyPopoverItem(popoverSelectedIndex);
        return;
      }
      launchSingle(el.commandInput.value);
    });

    el.btnMultiLaunch.addEventListener('click', () => {
      launchMulti(el.commandInput.value);
    });

    // 输入框键盘体验
    el.commandInput.addEventListener('focus', () => renderPopover());
    el.commandInput.addEventListener('input', () => renderPopover());
    el.commandInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        cycleEngine(e.shiftKey ? -1 : 1);
        return;
      }

      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        launchMulti(el.commandInput.value);
        return;
      }

      if (!el.commandPopover.classList.contains('hidden') && popoverItems.length) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          popoverSelectedIndex = (popoverSelectedIndex + 1) % popoverItems.length;
          highlightPopoverSelection();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          popoverSelectedIndex = (popoverSelectedIndex - 1 + popoverItems.length) % popoverItems.length;
          highlightPopoverSelection();
          return;
        }
        if (e.key === 'Escape') {
          hidePopover();
          return;
        }
      }

      if (e.key === 'Backspace' && !el.commandInput.value && activeLensId) {
        activeLensId = null;
        renderLensRail();
      }
    });

    el.commandPopover.addEventListener('mousedown', (e) => {
      e.preventDefault();
      if (e.target.closest('[data-clear-history]')) {
        state.history = [];
        persist();
        hidePopover();
        showToast('已清空最近提问记录');
        return;
      }
      const item = e.target.closest('[data-pop-index]');
      if (item) {
        applyPopoverItem(Number(item.dataset.popIndex));
      }
    });

    document.addEventListener('click', (e) => {
      if (!el.commandForm.contains(e.target)) {
        hidePopover();
      }
    });

    // 底部 Dock 点击与编辑
    el.shortcutDock.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-shortcut]');
      if (editBtn) {
        e.preventDefault();
        e.stopPropagation();
        const found = state.shortcuts.find((s) => s.id === editBtn.dataset.editShortcut);
        if (found) openShortcutModal(found);
        return;
      }
      if (e.target.closest('#btn-add-shortcut')) {
        openShortcutModal(null);
      }
    });

    el.shortcutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = el.shortcutId.value;
      const title = el.shortcutTitle.value.trim();
      const url = normalizeUrl(el.shortcutUrl.value);
      const tag = el.shortcutTag.value.trim();
      if (!title || !url) return;

      if (id) {
        state.shortcuts = state.shortcuts.map((s) => (s.id === id ? { ...s, title, url, tag } : s));
        showToast(`已更新「${title}」`);
      } else {
        state.shortcuts.push({
          id: 'sc-' + Date.now().toString(36),
          title,
          url,
          tag
        });
        showToast(`已添加「${title}」`);
      }
      persist();
      renderDock();
      closeShortcutModal();
    });

    el.btnShortcutDelete.addEventListener('click', () => {
      const id = el.shortcutId.value;
      if (!id) return;
      state.shortcuts = state.shortcuts.filter((s) => s.id !== id);
      persist();
      renderDock();
      closeShortcutModal();
      showToast('已移除该快捷入口');
    });

    el.btnShortcutCancel.addEventListener('click', closeShortcutModal);
    el.btnShortcutCancel2.addEventListener('click', closeShortcutModal);
    el.shortcutModal.addEventListener('click', (e) => {
      if (e.target === el.shortcutModal) closeShortcutModal();
    });

    // 顶栏按钮与抽屉
    el.btnLeaderboard.addEventListener('click', () => {
      openDrawer(el.leaderboardDrawer);
      if (leaderboard) leaderboard.onOpen();
    });
    el.btnSceneNext.addEventListener('click', cycleNextScene);
    el.btnZen.addEventListener('click', () => setZenMode(true));
    el.zenExitPill.addEventListener('click', () => setZenMode(false));
    el.btnWallpaper.addEventListener('click', () => openDrawer(el.wallpaperDrawer));
    el.btnSettings.addEventListener('click', () => {
      renderSettingsLists();
      openDrawer(el.settingsDrawer);
    });
    el.drawerBackdrop.addEventListener('click', closeAllDrawers);
    document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
      btn.addEventListener('click', closeAllDrawers);
    });

    // 壁纸抽屉交互
    el.sceneGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-scene-id]');
      if (!card) return;
      state.sceneId = card.dataset.sceneId;
      state.wallpaperMode = 'scene';
      persist();
      applyWallpaper();
    });

    el.wallpaperFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片格式文件');
        return;
      }
      try {
        await AppStore.saveLocalWallpaper(file);
        state.wallpaperMode = 'local';
        persist();
        await applyWallpaper();
        showToast('已设为本地高清壁纸');
      } catch (err) {
        showToast('壁纸保存失败，请尝试更小的图片');
      }
      e.target.value = '';
    });

    el.btnApplyUrl.addEventListener('click', () => {
      const url = el.wallpaperUrlInput.value.trim();
      if (!url) {
        state.wallpaperMode = 'scene';
        state.wallpaperUrl = '';
        persist();
        applyWallpaper();
        showToast('已切回动态光影场景');
        return;
      }
      state.wallpaperUrl = normalizeUrl(url);
      state.wallpaperMode = 'url';
      persist();
      applyWallpaper();
      showToast('已应用网络壁纸');
    });

    el.rangeDim.addEventListener('input', (e) => {
      state.dim = Number(e.target.value);
      applyAtmosphere();
      persist();
    });

    el.rangeBlur.addEventListener('input', (e) => {
      state.blur = Number(e.target.value);
      applyAtmosphere();
      persist();
    });

    el.toggleGrain.addEventListener('change', (e) => {
      state.grain = e.target.checked;
      applyAtmosphere();
      persist();
    });

    el.toggleMotion.addEventListener('change', (e) => {
      state.motion = e.target.checked;
      sceneRenderer.setMotion(state.motion);
      persist();
    });

    el.clockStyleGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clock-style]');
      if (!btn) return;
      state.clockStyle = btn.dataset.clockStyle;
      applyAtmosphere();
      persist();
    });

    el.toggleSeconds.addEventListener('change', (e) => {
      state.showSeconds = e.target.checked;
      updateClock();
      persist();
    });

    // 偏好抽屉交互
    el.inputUserName.addEventListener('input', (e) => {
      state.userName = e.target.value;
      updateClock();
      persist();
    });

    el.inputMotto.addEventListener('input', (e) => {
      state.motto = e.target.value;
      updateClock();
      persist();
    });

    el.toggleNewtab.addEventListener('change', (e) => {
      state.openInNewTab = e.target.checked;
      renderDock();
      if (leaderboard) leaderboard.refreshExternalLinks();
      persist();
    });

    el.multiEngineList.addEventListener('change', (e) => {
      const input = e.target.closest('[data-multi-engine]');
      if (!input) return;
      const id = input.dataset.multiEngine;
      if (input.checked) {
        if (!state.multiEngines.includes(id)) state.multiEngines.push(id);
      } else {
        state.multiEngines = state.multiEngines.filter((x) => x !== id);
      }
      persist();
    });

    el.engineToggleList.addEventListener('change', (e) => {
      const input = e.target.closest('[data-toggle-engine]');
      if (!input) return;
      const id = input.dataset.toggleEngine;
      if (input.checked) {
        if (!state.enabledEngines.includes(id)) state.enabledEngines.push(id);
      } else {
        if (state.enabledEngines.length <= 1) {
          input.checked = true;
          showToast('至少保留一个入口');
          return;
        }
        state.enabledEngines = state.enabledEngines.filter((x) => x !== id);
      }
      persist();
      renderEngineRail();
      updateActiveEngineUI();
    });

    // 导出 / 导入 / 重置配置
    el.btnExportConfig.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chengjing-startpage-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出配置文件');
    });

    el.importConfigInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = Object.assign(AppStore.deepClone(AppStore.DEFAULT_STATE), parsed);
          persist();
          hydrateAll();
          showToast('配置已导入并生效');
        } catch (err) {
          showToast('配置文件格式无效');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    el.btnResetConfig.addEventListener('click', async () => {
      state = AppStore.deepClone(AppStore.DEFAULT_STATE);
      await AppStore.clearLocalWallpaper();
      persist();
      hydrateAll();
      closeAllDrawers();
      showToast('已恢复默认设置');
    });

    // 灵感便签
    el.btnMemo.addEventListener('click', () => toggleMemo());
    el.btnMemoClose.addEventListener('click', () => toggleMemo(false));
    el.memoTextarea.addEventListener('input', (e) => {
      state.memo = e.target.value;
      updateMemoUI();
      persist();
    });

    el.btnMemoSend.addEventListener('click', () => {
      const text = state.memo.trim();
      if (!text) {
        showToast('便签当前为空');
        return;
      }
      el.commandInput.value = text.replace(/\s+/g, ' ');
      toggleMemo(false);
      el.commandInput.focus();
      showToast('已填入 AI 指令栏，按 Enter 发起提问');
    });

    el.btnMemoClear.addEventListener('click', () => {
      state.memo = '';
      updateMemoUI();
      persist();
    });

    // 全局键盘流快捷键
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (isZenMode) {
          setZenMode(false);
          return;
        }
        if (!el.shortcutModal.classList.contains('hidden')) {
          closeShortcutModal();
          return;
        }
        if (!el.drawerBackdrop.classList.contains('hidden')) {
          closeAllDrawers();
          return;
        }
        if (!el.memoPanel.classList.contains('hidden')) {
          toggleMemo(false);
          return;
        }
        if (document.activeElement === el.commandInput) {
          el.commandInput.blur();
          hidePopover();
        }
        return;
      }

      if (e.altKey && (e.key === 'w' || e.key === 'W')) {
        e.preventDefault();
        cycleNextScene();
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        if (isZenMode) setZenMode(false);
        el.commandInput.focus();
        return;
      }

      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        setZenMode(!isZenMode);
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        if (isZenMode) setZenMode(false);
        toggleMemo();
        return;
      }

      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        if (isZenMode) setZenMode(false);
        const isOpen = !el.leaderboardDrawer.classList.contains('hidden');
        if (isOpen) {
          closeAllDrawers();
        } else {
          openDrawer(el.leaderboardDrawer);
          if (leaderboard) leaderboard.onOpen();
        }
      }
    });
  }

  function hydrateAll() {
    applyAtmosphere();
    applyWallpaper();
    renderEngineRail();
    updateActiveEngineUI();
    renderLensRail();
    renderDock();
    renderSettingsLists();
    updateMemoUI();
    updateClock();
  }

  // 初始化
  hydrateAll();
  bindEvents();
  setInterval(updateClock, 1000);
})();
