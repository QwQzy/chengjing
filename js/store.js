/* 本地配置存储与 IndexedDB 壁纸持久化 */
(function (global) {
  const STORAGE_KEY = 'chengjing_startpage_v1';
  const DB_NAME = 'chengjing_media_db';
  const DB_STORE = 'wallpapers';
  const WALLPAPER_RECORD_KEY = 'custom_wallpaper_blob';

  const DEFAULT_SHORTCUTS = [
    { id: 'sc-gh', title: 'GitHub', url: 'https://github.com', tag: 'GH' },
    { id: 'sc-kimi', title: 'Kimi', url: 'https://kimi.moonshot.cn', tag: 'KM' },
    { id: 'sc-deepseek', title: 'DeepSeek', url: 'https://chat.deepseek.com', tag: 'DS' },
    { id: 'sc-doubao', title: '豆包', url: 'https://www.doubao.com/chat/', tag: '豆' },
    { id: 'sc-perplexity', title: 'Perplexity', url: 'https://www.perplexity.ai', tag: 'PX' },
    { id: 'sc-bilibili', title: 'B站', url: 'https://www.bilibili.com', tag: 'B' },
    { id: 'sc-zhihu', title: '知乎', url: 'https://www.zhihu.com', tag: '知' }
  ];

  const DEFAULT_STATE = {
    activeEngineId: 'claude',
    enabledEngines: ['claude', 'chatgpt', 'perplexity', 'deepseek', 'kimi', 'gemini', 'grok', 'google', 'bing'],
    multiEngines: ['claude', 'chatgpt', 'perplexity'],
    sceneId: 'twilight-ridge',
    wallpaperMode: 'scene', // 'scene' | 'url' | 'local'
    wallpaperUrl: '',
    dim: 28,
    blur: 0,
    grain: true,
    motion: true,
    clockStyle: 'modern', // 'modern' | 'editorial' | 'minimal'
    showSeconds: false,
    openInNewTab: true,
    userName: '',
    motto: '',
    memo: '',
    history: [],
    shortcuts: DEFAULT_SHORTCUTS
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(deepClone(DEFAULT_STATE), parsed, {
        shortcuts: Array.isArray(parsed.shortcuts) && parsed.shortcuts.length ? parsed.shortcuts : deepClone(DEFAULT_SHORTCUTS),
        enabledEngines: Array.isArray(parsed.enabledEngines) && parsed.enabledEngines.length ? parsed.enabledEngines : deepClone(DEFAULT_STATE.enabledEngines),
        multiEngines: Array.isArray(parsed.multiEngines) && parsed.multiEngines.length ? parsed.multiEngines : deepClone(DEFAULT_STATE.multiEngines),
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 16) : []
      });
    } catch (e) {
      return deepClone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('配置写入 localStorage 失败:', e);
    }
  }

  function openMediaDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in global)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveLocalWallpaper(blob) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(blob, WALLPAPER_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadLocalWallpaper() {
    try {
      const db = await openMediaDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(WALLPAPER_RECORD_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return null;
    }
  }

  async function clearLocalWallpaper() {
    try {
      const db = await openMediaDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(WALLPAPER_RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (e) {
      return null;
    }
  }

  global.AppStore = {
    DEFAULT_STATE,
    deepClone,
    loadState,
    saveState,
    saveLocalWallpaper,
    loadLocalWallpaper,
    clearLocalWallpaper
  };
})(window);
