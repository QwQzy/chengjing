/* AI 聚合入口定义与 Prompt 快捷模板 */
(function (global) {
  const ENGINES = [
    {
      id: 'claude',
      name: 'Claude',
      alias: 'c',
      category: 'ai',
      supportsQuery: true,
      homeUrl: 'https://claude.ai/new',
      buildUrl: (q) => `https://claude.ai/new?q=${encodeURIComponent(q)}`,
      placeholder: '向 Claude 提问、分析代码或打磨文章...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/></svg>`
    },
    {
      id: 'chatgpt',
      name: 'ChatGPT',
      alias: 'g',
      category: 'ai',
      supportsQuery: true,
      homeUrl: 'https://chatgpt.com/',
      buildUrl: (q) => `https://chatgpt.com/?q=${encodeURIComponent(q)}`,
      placeholder: '向 ChatGPT 提问，直接带上提示词进入对话...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 6.9 12M5.1 8A8 8 0 0 1 18.9 8M5.1 16A8 8 0 0 0 18.9 16"/></svg>`
    },
    {
      id: 'perplexity',
      name: 'Perplexity',
      alias: 'p',
      category: 'ai',
      supportsQuery: true,
      homeUrl: 'https://www.perplexity.ai/',
      buildUrl: (q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}`,
      placeholder: '用 Perplexity 联网深度检索与引用溯源...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2v20M4 7l8 5 8-5M4 17l8-5 8 5"/><rect x="6" y="6" width="12" height="12" rx="1"/></svg>`
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      alias: 'd',
      category: 'ai',
      supportsQuery: false,
      homeUrl: 'https://chat.deepseek.com/',
      buildUrl: () => 'https://chat.deepseek.com/',
      placeholder: '输入问题后将自动复制并直达 DeepSeek（粘贴即发）...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13c2.5-5 6.5-7 11-6 3 .7 5.2 2.5 7 5-2.5 4.2-6.2 6.4-11 6-3-.2-5.4-1.8-7-5Z"/><circle cx="15.5" cy="11.5" r="1.2" fill="currentColor"/></svg>`
    },
    {
      id: 'kimi',
      name: 'Kimi',
      alias: 'k',
      category: 'ai',
      supportsQuery: false,
      homeUrl: 'https://kimi.moonshot.cn/',
      buildUrl: () => 'https://kimi.moonshot.cn/',
      placeholder: '输入问题后将自动复制并打开 Kimi（粘贴即发）...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16M18 4l-9 8 9 8"/></svg>`
    },
    {
      id: 'gemini',
      name: 'Gemini',
      alias: 'm',
      category: 'ai',
      supportsQuery: false,
      homeUrl: 'https://gemini.google.com/app',
      buildUrl: () => 'https://gemini.google.com/app',
      placeholder: '输入问题后将自动复制并直达 Gemini（粘贴即发）...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10 5.5-.6 9.4-4.5 10-10Z"/></svg>`
    },
    {
      id: 'grok',
      name: 'Grok',
      alias: 'x',
      category: 'ai',
      supportsQuery: true,
      homeUrl: 'https://grok.com/',
      buildUrl: (q) => `https://grok.com/?q=${encodeURIComponent(q)}`,
      placeholder: '向 Grok 提问，获取实时资讯与观点...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M7 17 17 7"/></svg>`
    },
    {
      id: 'doubao',
      name: '豆包',
      alias: 'db',
      category: 'ai',
      supportsQuery: false,
      homeUrl: 'https://www.doubao.com/chat/',
      buildUrl: () => 'https://www.doubao.com/chat/',
      placeholder: '输入问题后将自动复制并直达豆包（粘贴即发）...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="10.5" r="1" fill="currentColor"/><circle cx="14.5" cy="10.5" r="1" fill="currentColor"/><path d="M9 14.5c1 1.2 2 1.5 3 1.5s2-.3 3-1.5" stroke-linecap="round"/></svg>`
    },
    {
      id: 'google',
      name: 'Google',
      alias: 's',
      category: 'search',
      supportsQuery: true,
      homeUrl: 'https://www.google.com/',
      buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
      placeholder: '使用 Google 精准搜索网页、文档或资讯...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`
    },
    {
      id: 'bing',
      name: 'Bing',
      alias: 'b',
      category: 'search',
      supportsQuery: true,
      homeUrl: 'https://www.bing.com/',
      buildUrl: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
      placeholder: '使用 Bing 检索网页与图片...',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v14l4 4 8-5v-4l-6-2-2 3.5V5.5L6 3Z"/></svg>`
    }
  ];

  // 一键 Prompt 视角胶囊
  const PROMPT_LENSES = [
    {
      id: 'deep',
      label: '深度解析',
      prefix: '请从第一性原理出发，结构化深度解析以下问题，并给出关键结论与潜在盲区：\n\n'
    },
    {
      id: 'translate',
      label: '信达雅翻译',
      prefix: '请将以下内容自然准确地互译为中/英文，保持专业语境与地道表达，如有歧义请附简短注释：\n\n'
    },
    {
      id: 'code',
      label: '代码与架构',
      prefix: '请以资深工程师视角回答以下编程/技术问题，给出清晰可运行的代码示例、边界情况与最佳实践：\n\n'
    },
    {
      id: 'polish',
      label: '文字润色',
      prefix: '请帮我润色下面这段文字，使其更克制、清晰、有说服力，并保留原意：\n\n'
    },
    {
      id: 'summarize',
      label: '提炼要点',
      prefix: '请用简洁的分点结构提炼以下内容的核心观点、关键事实与可执行建议：\n\n'
    }
  ];

  function getEngineById(id) {
    return ENGINES.find((e) => e.id === id) || ENGINES[0];
  }

  function findEngineByAlias(alias) {
    const clean = alias.trim().toLowerCase();
    return ENGINES.find((e) => e.alias === clean || e.id === clean) || null;
  }

  function getLensById(id) {
    return PROMPT_LENSES.find((l) => l.id === id) || null;
  }

  global.EngineCatalog = {
    ENGINES,
    PROMPT_LENSES,
    getEngineById,
    findEngineByAlias,
    getLensById
  };
})(window);
