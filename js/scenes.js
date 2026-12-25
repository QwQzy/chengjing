/* 沉浸式自然光影动态壁纸引擎（Canvas 2D，离线零延迟，60fps 舒缓动效） */
(function (global) {
  const SCENES = [
    {
      id: 'twilight-ridge',
      name: '山岚暮色',
      subtitle: '暮蓝天光 · 远山云海',
      accent: '#f1c98a',
      accentSoft: 'rgba(241, 201, 138, 0.18)',
      accentGlow: 'rgba(241, 201, 138, 0.36)',
      preview: 'linear-gradient(155deg, #0b1326 0%, #1d2d50 42%, #7d565e 74%, #dfa579 100%)',
      sky: ['#090f1f', '#172544', '#373e62', '#8e5c62', '#e0a278'],
      sun: { x: 0.68, y: 0.56, r: 0.26, color: 'rgba(255, 210, 152, 0.42)' },
      mountains: [
        { base: 0.64, amp: 0.085, freq: 1.5, phase: 0.4, color: '#2b2f4c', speed: 0.015 },
        { base: 0.72, amp: 0.068, freq: 2.1, phase: 2.2, color: '#1b223b', speed: 0.022 },
        { base: 0.81, amp: 0.052, freq: 2.8, phase: 4.5, color: '#11172a', speed: 0.03 },
        { base: 0.90, amp: 0.036, freq: 3.4, phase: 1.2, color: '#090d19', speed: 0.038 }
      ],
      stars: true,
      aurora: false,
      mist: 'rgba(242, 196, 154, 0.13)'
    },
    {
      id: 'nordic-aurora',
      name: '极地流光',
      subtitle: '北境星夜 · 翡翠极光',
      accent: '#88e7cb',
      accentSoft: 'rgba(136, 231, 203, 0.17)',
      accentGlow: 'rgba(136, 231, 203, 0.36)',
      preview: 'linear-gradient(155deg, #050a14 0%, #0b2434 45%, #1d6f67 78%, #63d7b8 100%)',
      sky: ['#04070f', '#071222', '#0a1f31', '#0f2d3b', '#132833'],
      sun: { x: 0.35, y: 0.34, r: 0.34, color: 'rgba(84, 224, 188, 0.16)' },
      mountains: [
        { base: 0.71, amp: 0.095, freq: 1.8, phase: 1.4, color: '#0c1c2a', speed: 0.012 },
        { base: 0.79, amp: 0.065, freq: 2.6, phase: 3.7, color: '#08131f', speed: 0.02 },
        { base: 0.88, amp: 0.042, freq: 3.5, phase: 0.6, color: '#040a12', speed: 0.028 }
      ],
      stars: true,
      aurora: true,
      mist: 'rgba(110, 236, 198, 0.09)'
    },
    {
      id: 'kyoto-mist',
      name: '雨雾竹庭',
      subtitle: '青灰水墨 · 晨雾林影',
      accent: '#cde0c9',
      accentSoft: 'rgba(205, 224, 201, 0.18)',
      accentGlow: 'rgba(205, 224, 201, 0.32)',
      preview: 'linear-gradient(155deg, #101918 0%, #243934 48%, #526e63 82%, #9eb6a4 100%)',
      sky: ['#0f1716', '#1b2b28', '#2e453f', '#4e6960', '#7c968a'],
      sun: { x: 0.52, y: 0.38, r: 0.36, color: 'rgba(220, 238, 222, 0.24)' },
      mountains: [
        { base: 0.60, amp: 0.075, freq: 1.3, phase: 2.0, color: '#2f453e', speed: 0.014 },
        { base: 0.70, amp: 0.06, freq: 1.9, phase: 4.3, color: '#21332e', speed: 0.02 },
        { base: 0.80, amp: 0.045, freq: 2.5, phase: 0.9, color: '#162420', speed: 0.026 },
        { base: 0.89, amp: 0.03, freq: 3.2, phase: 3.1, color: '#0d1715', speed: 0.032 }
      ],
      stars: false,
      aurora: false,
      mist: 'rgba(218, 234, 224, 0.16)'
    },
    {
      id: 'sahara-amber',
      name: '琥珀沙丘',
      subtitle: '暖金晚风 · 绵延沙脊',
      accent: '#f7c582',
      accentSoft: 'rgba(247, 197, 130, 0.2)',
      accentGlow: 'rgba(247, 197, 130, 0.38)',
      preview: 'linear-gradient(155deg, #1a1118 0%, #502b2a 42%, #a85c3a 74%, #ebb06d 100%)',
      sky: ['#140d15', '#2c1922', '#64322d', '#b5633e', '#eab06e'],
      sun: { x: 0.74, y: 0.50, r: 0.28, color: 'rgba(255, 220, 150, 0.45)' },
      mountains: [
        { base: 0.66, amp: 0.055, freq: 1.1, phase: 0.8, color: '#6b3829', speed: 0.015 },
        { base: 0.75, amp: 0.048, freq: 1.6, phase: 2.9, color: '#45231d', speed: 0.022 },
        { base: 0.84, amp: 0.038, freq: 2.0, phase: 4.8, color: '#281414', speed: 0.028 },
        { base: 0.92, amp: 0.025, freq: 2.5, phase: 1.6, color: '#160b0d', speed: 0.035 }
      ],
      stars: true,
      aurora: false,
      mist: 'rgba(255, 205, 146, 0.14)'
    },
    {
      id: 'deep-abyss',
      name: '静海星潮',
      subtitle: '深蓝海平 · 月光微澜',
      accent: '#9cc8f5',
      accentSoft: 'rgba(156, 200, 245, 0.18)',
      accentGlow: 'rgba(156, 200, 245, 0.36)',
      preview: 'linear-gradient(155deg, #060a14 0%, #10203e 48%, #214473 80%, #5889b8 100%)',
      sky: ['#050811', '#0a1529', '#13274a', '#1e3e6e', '#366194'],
      sun: { x: 0.5, y: 0.46, r: 0.22, color: 'rgba(205, 229, 255, 0.34)' },
      mountains: [
        { base: 0.68, amp: 0.03, freq: 1.7, phase: 0.4, color: '#142a4d', speed: 0.03 },
        { base: 0.75, amp: 0.024, freq: 2.3, phase: 2.1, color: '#0e203d', speed: 0.042 },
        { base: 0.83, amp: 0.02, freq: 3.1, phase: 4.2, color: '#09152b', speed: 0.055 },
        { base: 0.91, amp: 0.016, freq: 3.8, phase: 1.1, color: '#050c1a', speed: 0.068 }
      ],
      stars: true,
      aurora: false,
      mist: 'rgba(162, 205, 250, 0.12)'
    },
    {
      id: 'dawn-blossom',
      name: '拂晓霞光',
      subtitle: '微醺晨曦 · 柔粉天际',
      accent: '#f6c3c6',
      accentSoft: 'rgba(246, 195, 198, 0.18)',
      accentGlow: 'rgba(246, 195, 198, 0.35)',
      preview: 'linear-gradient(155deg, #1b172c 0%, #443154 44%, #9c5b6e 76%, #edb3a4 100%)',
      sky: ['#161326', '#2d2342', '#5b3c58', '#a36070', '#ebb1a2'],
      sun: { x: 0.32, y: 0.54, r: 0.3, color: 'rgba(255, 214, 204, 0.38)' },
      mountains: [
        { base: 0.65, amp: 0.075, freq: 1.4, phase: 1.1, color: '#46314c', speed: 0.015 },
        { base: 0.74, amp: 0.058, freq: 2.0, phase: 3.4, color: '#2e2038', speed: 0.022 },
        { base: 0.84, amp: 0.042, freq: 2.7, phase: 0.5, color: '#1c1528', speed: 0.028 },
        { base: 0.92, amp: 0.028, freq: 3.3, phase: 2.3, color: '#110d1b', speed: 0.034 }
      ],
      stars: true,
      aurora: false,
      mist: 'rgba(255, 206, 202, 0.15)'
    }
  ];

  function createSceneRenderer(canvas) {
    const ctx = canvas.getContext('2d', { alpha: false });
    let width = 0;
    let height = 0;
    let dpr = 1;
    let currentScene = SCENES[0];
    let motionEnabled = true;
    let paused = false;
    let rafId = null;
    let time = 0;
    let lastTs = 0;
    let lastDrawTs = 0;
    let cachedSkyGrad = null;
    const FRAME_INTERVAL = 1000 / 24; // 舒缓自然光影 24fps 即可丝滑且极大降低 GPU 占用

    // 预生成星辰坐标，避免闪烁跳动
    const stars = Array.from({ length: 80 }, (_, i) => ({
      x: ((i * 73.17) % 100) / 100,
      y: ((i * 39.41) % 58) / 100,
      r: 0.5 + (i % 4) * 0.38,
      phase: i * 0.7
    }));

    function rebuildSkyGrad() {
      if (!height) return;
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      const stops = currentScene.sky;
      stops.forEach((color, idx) => {
        grad.addColorStop(idx / (stops.length - 1), color);
      });
      cachedSkyGrad = grad;
    }

    function resize() {
      // 柔和氛围背景无需 2x 超采样，锁定 1x 像素填充量直接减少 75%
      dpr = 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildSkyGrad();
      drawFrame();
    }

    function drawSky() {
      if (!cachedSkyGrad) rebuildSkyGrad();
      ctx.fillStyle = cachedSkyGrad;
      ctx.fillRect(0, 0, width, height);
    }

    function drawStars(scene) {
      if (!scene.stars) return;
      ctx.save();
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.9 + s.phase));
        ctx.fillStyle = `rgba(255, 252, 245, ${(twinkle * 0.58).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawAurora() {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let band = 0; band < 3; band++) {
        const baseY = height * (0.2 + band * 0.09);
        const grad = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 140);
        if (band === 0) {
          grad.addColorStop(0, 'rgba(54, 214, 174, 0)');
          grad.addColorStop(0.5, 'rgba(72, 232, 188, 0.22)');
          grad.addColorStop(1, 'rgba(42, 152, 198, 0)');
        } else if (band === 1) {
          grad.addColorStop(0, 'rgba(98, 194, 242, 0)');
          grad.addColorStop(0.5, 'rgba(116, 224, 214, 0.16)');
          grad.addColorStop(1, 'rgba(90, 118, 224, 0)');
        } else {
          grad.addColorStop(0, 'rgba(140, 240, 200, 0)');
          grad.addColorStop(0.5, 'rgba(104, 236, 172, 0.14)');
          grad.addColorStop(1, 'rgba(40, 120, 160, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, baseY + 140);
        const step = Math.max(24, width / 40);
        for (let x = 0; x <= width + step; x += step) {
          const nx = x / width;
          const wave =
            Math.sin(nx * 4.2 + time * (0.22 + band * 0.05) + band * 1.7) * 44 +
            Math.cos(nx * 7.5 - time * 0.18 + band) * 20;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(width, baseY + 160);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawGlow(scene) {
      const cx = scene.sun.x * width + Math.sin(time * 0.15) * width * 0.015;
      const cy = scene.sun.y * height + Math.cos(time * 0.12) * height * 0.012;
      const radius = Math.max(width, height) * scene.sun.r;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, scene.sun.color);
      grad.addColorStop(0.45, scene.sun.color.replace(/[\d.]+\)$/, '0.12)'));
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    function drawMist(scene, yRatio) {
      const y = height * yRatio;
      const grad = ctx.createLinearGradient(0, y - height * 0.1, 0, y + height * 0.12);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, scene.mist);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - height * 0.1, width, height * 0.22);
    }

    function drawRidge(layer, idx) {
      ctx.beginPath();
      const baseY = height * layer.base;
      const amp = height * layer.amp;
      const drift = time * layer.speed;
      ctx.moveTo(0, height);
      const step = Math.max(14, width / 90);
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / width;
        const h1 = Math.sin(nx * Math.PI * layer.freq + layer.phase + drift) * amp;
        const h2 = Math.sin(nx * Math.PI * (layer.freq * 2.15) + layer.phase * 1.6 - drift * 0.6) * (amp * 0.42);
        const h3 = Math.cos(nx * Math.PI * (layer.freq * 3.8) + idx * 1.4) * (amp * 0.16);
        ctx.lineTo(x, baseY - h1 - h2 - h3);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = layer.color;
      ctx.fill();
    }

    function drawFrame() {
      if (!width || !height) return;
      drawSky(currentScene);
      drawStars(currentScene);
      if (currentScene.aurora) drawAurora();
      drawGlow(currentScene);

      currentScene.mountains.forEach((layer, idx) => {
        if (idx === 1 || idx === 2) {
          drawMist(currentScene, layer.base - 0.02);
        }
        drawRidge(layer, idx);
      });
    }

    function tick(ts) {
      if (!motionEnabled || paused) {
        rafId = null;
        return;
      }

      if (!lastTs) {
        lastTs = ts;
        lastDrawTs = ts;
      }

      if (ts - lastDrawTs >= FRAME_INTERVAL) {
        const dt = Math.min((ts - lastTs) / 1000, 0.15);
        lastTs = ts;
        lastDrawTs = ts;
        time += dt;
        drawFrame();
      }

      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (rafId) return;
      lastTs = 0;
      lastDrawTs = 0;
      if (motionEnabled && !paused) {
        rafId = requestAnimationFrame(tick);
      } else {
        drawFrame();
      }
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function setScene(sceneId) {
      const found = SCENES.find((s) => s.id === sceneId) || SCENES[0];
      currentScene = found;
      document.documentElement.style.setProperty('--accent', found.accent);
      document.documentElement.style.setProperty('--accent-soft', found.accentSoft);
      document.documentElement.style.setProperty('--accent-glow', found.accentGlow);
      rebuildSkyGrad();
      drawFrame();
      return found;
    }

    function setMotion(enabled) {
      motionEnabled = !!enabled;
      if (motionEnabled && !paused) {
        start();
      } else {
        stop();
        drawFrame();
      }
    }

    function setPaused(isPaused) {
      paused = !!isPaused;
      if (paused) {
        stop();
      } else if (motionEnabled) {
        start();
      }
    }

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
      } else if (motionEnabled && !paused) {
        start();
      }
    });

    resize();
    start();

    return {
      setScene,
      setMotion,
      setPaused,
      getScene: () => currentScene
    };
  }

  global.SceneCatalog = {
    SCENES,
    createSceneRenderer
  };
})(window);
