/* 模型排行榜抽屉：UC Berkeley LMArena 实时内嵌展示 + 其他权威榜单快捷跳转 */
(function (global) {
  const EXTERNAL_BOARDS = [
    {
      name: 'Artificial Analysis',
      tag: '速度 · 成本 · 智商',
      desc: '独立测试各模型综合智能指数、首字延迟、吞吐速度与 API 价格对比。',
      url: 'https://artificialanalysis.ai/leaderboards/models'
    },
    {
      name: 'SWE-bench',
      tag: '真实代码工程',
      desc: '普林斯顿大学团队推出，用真实 GitHub Issue 评测 AI 解决软件工程问题的能力。',
      url: 'https://www.swebench.com/'
    },
    {
      name: 'LiveBench',
      tag: '防污染动态题库',
      desc: '每月更新全新客观题目，涵盖推理、数学、代码与数据分析，避免训练集泄漏。',
      url: 'https://livebench.ai/'
    },
    {
      name: 'OpenRouter Rankings',
      tag: '真实调用热度',
      desc: '基于海量开发者真实 API Token 消耗量统计的市场热度与热门模型趋势。',
      url: 'https://openrouter.ai/rankings'
    },
    {
      name: 'HuggingFace Open LLM',
      tag: '开源权重评测',
      desc: '全球最权威的开源大模型标准化多维度基准测评榜单。',
      url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard'
    },
    {
      name: 'SuperCLUE 中文榜',
      tag: '中文场景基准',
      desc: '专注中文语言理解、推理与本土化应用能力的大模型综合性评测基准。',
      url: 'https://www.superclueai.com/'
    },
    {
      name: 'Scale SEAL',
      tag: '私有专家评测',
      desc: 'Scale AI 维护的闭源高难度多学科与前沿安全/推理评测榜单。',
      url: 'https://scale.com/leaderboard'
    },
    {
      name: 'Aider Polyglot',
      tag: '多语言编程',
      desc: '考察模型在 C++、Go、Java、JS、Python、Rust 多语言代码编辑与重构中的实测通过率。',
      url: 'https://aider.chat/docs/leaderboards/'
    }
  ];

  // 根据组织名映射到对应的内置 AI 入口（点击模型可直接切到对应厂商体验）
  const ORG_TO_ENGINE = {
    OpenAI: 'chatgpt',
    Anthropic: 'claude',
    Google: 'gemini',
    xAI: 'grok',
    DeepSeek: 'deepseek',
    Moonshot: 'kimi',
    ByteDance: 'doubao'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatVotes(n) {
    if (!n) return '';
    if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
  }

  function initLeaderboard(options) {
    const {
      onSelectEngine,
      onToast,
      getOpenInNewTab
    } = options;

    const tabsEl = document.getElementById('lb-tabs');
    const listEl = document.getElementById('lb-list');
    const metaEl = document.getElementById('lb-meta');
    const externalGridEl = document.getElementById('lb-external-grid');
    const filterOpenEl = document.getElementById('lb-filter-open');
    const searchInputEl = document.getElementById('lb-search-input');

    let data = global.__LMARENA_SNAPSHOT__ || null;
    let activeCategory = 'text';
    let onlyOpenWeights = false;
    let searchKeyword = '';
    let hasFetchedRemote = false;

    function getCategoryOrder() {
      if (!data || !data.categories) return [];
      return Object.keys(data.categories);
    }

    function renderTabs() {
      const keys = getCategoryOrder();
      if (!keys.length) return;
      if (!data.categories[activeCategory]) activeCategory = keys[0];

      tabsEl.innerHTML = keys
        .map((key) => {
          const cat = data.categories[key];
          const active = key === activeCategory;
          return `
            <button type="button" class="lb-tab ${active ? 'active' : ''}" data-lb-cat="${key}">
              ${escapeHtml(cat.label)}
            </button>
          `;
        })
        .join('');
    }

    function renderRows() {
      if (!data || !data.categories || !data.categories[activeCategory]) {
        listEl.innerHTML = `<div class="lb-empty">暂无榜单数据，可点击右上角前往 LMArena 官网查看实时排名。</div>`;
        return;
      }

      const cat = data.categories[activeCategory];
      const allModels = cat.models || [];
      const kw = searchKeyword.trim().toLowerCase();

      const filtered = allModels.filter((m) => {
        if (onlyOpenWeights && !m.open) return false;
        if (kw && !m.name.toLowerCase().includes(kw) && !m.org.toLowerCase().includes(kw)) {
          return false;
        }
        return true;
      });

      const dateStr = cat.publish_date || data.publish_date || '';
      metaEl.innerHTML = `
        <span>数据来源：UC Berkeley · LMArena</span>
        <span>${dateStr ? `发布日期 ${escapeHtml(dateStr)}` : ''}</span>
      `;

      if (!filtered.length) {
        listEl.innerHTML = `<div class="lb-empty">当前筛选条件下没有匹配的模型。</div>`;
        return;
      }

      const maxScore = Math.max(...allModels.map((m) => Number(m.score) || 0), 1);
      const minScore = Math.min(...allModels.map((m) => Number(m.score) || 0));
      const span = Math.max(maxScore - minScore, 1);

      listEl.innerHTML = filtered
        .map((m) => {
          const rankClass = m.rank <= 3 ? `rank-top rank-${m.rank}` : '';
          const scoreText = cat.metric_type === 'percent' ? `${Number(m.score).toFixed(1)}%` : `${m.score}`;
          const ciText = m.ci != null ? `±${m.ci}` : '';
          const ratio = Math.max(14, Math.round(((Number(m.score) - minScore) / span) * 86 + 14));
          const engineId = ORG_TO_ENGINE[m.org];
          const openTag = m.open ? `<span class="lb-open-badge">开源</span>` : '';
          const votesText = m.votes
            ? `${formatVotes(m.votes)} ${cat.metric_type === 'percent' ? '次任务' : '票'}`
            : '';

          return `
            <div class="lb-row ${engineId ? 'clickable' : ''}" ${engineId ? `data-try-engine="${engineId}" data-model-name="${escapeHtml(m.name)}" title="点击切换顶部指令栏至 ${escapeHtml(m.org)} 入口"` : ''}>
              <div class="lb-rank ${rankClass}">${m.rank}</div>
              <div class="lb-main">
                <div class="lb-name-line">
                  <span class="lb-model-name">${escapeHtml(m.name)}</span>
                  ${openTag}
                </div>
                <div class="lb-sub-line">
                  <span class="lb-org">${escapeHtml(m.org)}</span>
                  ${votesText ? `<span class="lb-votes">· ${votesText}</span>` : ''}
                </div>
                <div class="lb-bar-track">
                  <div class="lb-bar-fill" style="width: ${ratio}%"></div>
                </div>
              </div>
              <div class="lb-score-col">
                <span class="lb-score">${scoreText}</span>
                ${ciText ? `<span class="lb-ci">${ciText}</span>` : ''}
              </div>
            </div>
          `;
        })
        .join('');
    }

    function renderExternalBoards() {
      const targetAttr = getOpenInNewTab() ? 'target="_blank" rel="noopener noreferrer"' : '';
      externalGridEl.innerHTML = EXTERNAL_BOARDS.map((b) => `
        <a class="lb-ext-card" href="${escapeHtml(b.url)}" ${targetAttr}>
          <div class="lb-ext-top">
            <span class="lb-ext-name">${escapeHtml(b.name)}</span>
            <span class="lb-ext-arrow" aria-hidden="true">↗</span>
          </div>
          <span class="lb-ext-tag">${escapeHtml(b.tag)}</span>
          <p class="lb-ext-desc">${escapeHtml(b.desc)}</p>
        </a>
      `).join('');
    }

    async function refreshFromJson() {
      if (hasFetchedRemote) return;
      hasFetchedRemote = true;
      // 在 http/https（如 GitHub Pages）下优先拉取最新 data/leaderboard.json，确保无缓存延迟
      if (window.location.protocol === 'file:') return;
      try {
        const res = await fetch(`data/leaderboard.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const fresh = await res.json();
        if (fresh && fresh.categories) {
          data = fresh;
          renderTabs();
          renderRows();
        }
      } catch (e) {
        // 静默回退到内嵌快照 window.__LMARENA_SNAPSHOT__
      }
    }

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.lbCat;
      renderTabs();
      renderRows();
    });

    filterOpenEl.addEventListener('change', (e) => {
      onlyOpenWeights = e.target.checked;
      renderRows();
    });

    searchInputEl.addEventListener('input', (e) => {
      searchKeyword = e.target.value;
      renderRows();
    });

    listEl.addEventListener('click', (e) => {
      const row = e.target.closest('[data-try-engine]');
      if (!row) return;
      const engId = row.dataset.tryEngine;
      const modelName = row.dataset.modelName;
      if (onSelectEngine) {
        onSelectEngine(engId);
      }
      if (onToast) {
        onToast(`已为你切换至 ${modelName} 所属入口，可直接提问`);
      }
    });

    renderTabs();
    renderRows();
    renderExternalBoards();

    return {
      onOpen() {
        renderExternalBoards();
        refreshFromJson();
      },
      refreshExternalLinks() {
        renderExternalBoards();
      }
    };
  }

  global.LeaderboardModule = {
    EXTERNAL_BOARDS,
    initLeaderboard
  };
})(window);
