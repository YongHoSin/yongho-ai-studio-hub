/* ============================================================================
 * 먼 곳의 친구 — 전 캐릭터 공식 Live2D Cubism 4 & 표정 연동 원화 통합 렌더 엔진
 * - 6명 전원 각각에 매칭된 공식 Live2D Cubism 4 모델(Haru/Hiyori/Natori/Mao/Wanko·Rice) 지원
 * - 원화 모드(무왜곡 + 표정 차분 + 세계관 파티클) ↔ 공식 Live2D 모드 원클릭 실시간 전환
 * - 대화 감정(upset/sad/neutral/happy/shy/love) & 친밀도 레벨(Lv.1~5) 실시간 표정 파라미터 제어 + 립싱크
 * ============================================================================ */

(function () {
  // 캐릭터별 공식 Live2D Cubism 4 모델 매핑 (다중 브랜치/미러 자동 폴백 포함)
  const CHAR_LIVE2D_MODELS = {
    keri: {
      label: 'Hiyori·Wanko 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Hiyori/Hiyori.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Wanko/Wanko.model3.json'
      ],
      cardFit: { scaleMul: 1.38, anchorY: 0.04, yFrac: 0.08 },
      roomFit: { scaleMul: 1.35, anchorY: 0.05, yFrac: 0.04 }
    },
    seoyun: {
      label: 'Haru 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/haru/haru_greeter_t03.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Haru/Haru.model3.json'
      ],
      cardFit: { scaleMul: 1.32, anchorY: 0.02, yFrac: 0.10 },
      roomFit: { scaleMul: 1.26, anchorY: 0.04, yFrac: 0.05 }
    },
    harin: {
      label: 'Hiyori 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Hiyori/Hiyori.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@master/Samples/Resources/Hiyori/Hiyori.model3.json',
        'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/haru/haru_greeter_t03.model3.json'
      ],
      cardFit: { scaleMul: 1.38, anchorY: 0.04, yFrac: 0.08 },
      roomFit: { scaleMul: 1.35, anchorY: 0.05, yFrac: 0.04 }
    },
    kaen: {
      label: 'Natori 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Natori/Natori.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@master/Samples/Resources/Natori/Natori.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Mark/Mark.model3.json'
      ],
      cardFit: { scaleMul: 1.36, anchorY: 0.03, yFrac: 0.09 },
      roomFit: { scaleMul: 1.30, anchorY: 0.04, yFrac: 0.04 }
    },
    rea: {
      label: 'Mao 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Mao/Mao.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@master/Samples/Resources/Mao/Mao.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Hiyori/Hiyori.model3.json'
      ],
      cardFit: { scaleMul: 1.24, anchorY: 0.04, yFrac: 0.11 },
      roomFit: { scaleMul: 1.22, anchorY: 0.05, yFrac: 0.04 }
    },
    lui: {
      label: 'Wanko·Rice 베이스',
      urls: [
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Wanko/Wanko.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Rice/Rice.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@master/Samples/Resources/Rice/Rice.model3.json'
      ],
      cardFit: { scaleMul: 0.92, anchorY: 0.12, yFrac: 0.16 },
      roomFit: { scaleMul: 0.88, anchorY: 0.18, yFrac: 0.12 }
    },
    haru_l2d: {
      label: 'Haru 공식',
      urls: [
        'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/haru/haru_greeter_t03.model3.json',
        'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Haru/Haru.model3.json'
      ],
      cardFit: { scaleMul: 1.32, anchorY: 0.02, yFrac: 0.10 },
      roomFit: { scaleMul: 1.26, anchorY: 0.04, yFrac: 0.05 }
    }
  };

  const AMBIENT_THEMES = {
    keri: { theme: 'meadow_spark', steam: [0.50, 0.68] },
    seoyun: { theme: 'warm_cafe', steam: [0.505, 0.655] },
    harin: { theme: 'tokyo_sunset', steam: null },
    kaen: { theme: 'snow_campfire', steam: [0.365, 0.680] },
    rea: { theme: 'meadow_spark', steam: null },
    lui: { theme: 'starlight_tavern', steam: null },
    haru_l2d: { theme: 'live2d_studio', steam: null }
  };

  const EMOTION_PROFILES = {
    upset: {
      expCandidates: ['F03', 'F07', 'exp_03', 'f03'],
      params: {
        ParamBrowLY: -0.95, ParamBrowRY: -0.95,
        ParamBrowLAngle: -0.85, ParamBrowRAngle: -0.85,
        ParamEyeLSmile: 0.0, ParamEyeRSmile: 0.0,
        ParamEyeLOpen: 0.80, ParamEyeROpen: 0.80,
        ParamMouthForm: -1.0, ParamCheek: 0.0,
        ParamAngleX: -12.0, ParamAngleY: -7.0, ParamAngleZ: -7.0
      }
    },
    sad: {
      expCandidates: ['F04', 'F08', 'exp_04', 'f04'],
      params: {
        ParamBrowLY: -0.75, ParamBrowRY: -0.75,
        ParamBrowLAngle: 0.85, ParamBrowRAngle: 0.85,
        ParamEyeLSmile: 0.0, ParamEyeRSmile: 0.0,
        ParamEyeLOpen: 0.76, ParamEyeROpen: 0.76,
        ParamMouthForm: -0.72, ParamCheek: 0.0,
        ParamAngleX: 0.0, ParamAngleY: -12.0, ParamAngleZ: 7.5
      }
    },
    neutral: {
      expCandidates: ['F01', 'exp_01', 'f01'],
      params: {
        ParamBrowLY: 0.0, ParamBrowRY: 0.0,
        ParamBrowLAngle: 0.0, ParamBrowRAngle: 0.0,
        ParamEyeLSmile: 0.15, ParamEyeRSmile: 0.15,
        ParamEyeLOpen: 1.0, ParamEyeROpen: 1.0,
        ParamMouthForm: 0.18, ParamCheek: 0.0,
        ParamAngleX: 0.0, ParamAngleY: 0.0, ParamAngleZ: 0.0
      }
    },
    happy: {
      expCandidates: ['F05', 'F06', 'exp_05', 'f05'],
      params: {
        ParamBrowLY: 0.35, ParamBrowRY: 0.35,
        ParamBrowLAngle: 0.18, ParamBrowRAngle: 0.18,
        ParamEyeLSmile: 0.75, ParamEyeRSmile: 0.75,
        ParamEyeLOpen: 1.0, ParamEyeROpen: 1.0,
        ParamMouthForm: 0.88, ParamCheek: 0.42,
        ParamAngleX: 3.5, ParamAngleY: 4.5, ParamAngleZ: 5.0
      }
    },
    shy: {
      expCandidates: ['F02', 'F06', 'exp_02', 'f02'],
      params: {
        ParamBrowLY: 0.22, ParamBrowRY: 0.22,
        ParamBrowLAngle: 0.25, ParamBrowRAngle: 0.25,
        ParamEyeLSmile: 0.68, ParamEyeRSmile: 0.68,
        ParamEyeLOpen: 0.90, ParamEyeROpen: 0.90,
        ParamMouthForm: 0.78, ParamCheek: 1.0,
        ParamAngleX: 9.0, ParamAngleY: -3.5, ParamAngleZ: -8.0
      }
    },
    love: {
      expCandidates: ['F06', 'F05', 'exp_06', 'f06'],
      params: {
        ParamBrowLY: 0.48, ParamBrowRY: 0.48,
        ParamBrowLAngle: 0.22, ParamBrowRAngle: 0.22,
        ParamEyeLSmile: 1.0, ParamEyeRSmile: 1.0,
        ParamEyeLOpen: 1.0, ParamEyeROpen: 1.0,
        ParamMouthForm: 1.0, ParamCheek: 1.0,
        ParamAngleX: 0.0, ParamAngleY: 6.0, ParamAngleZ: 7.0
      }
    }
  };

  /* -------------------- 1. 원화용 무왜곡 2D 앰비언트 + 감정 분위기 -------------------- */
  class CleanAmbientStage {
    constructor(container, charId, options = {}) {
      this.container = container;
      this.charId = charId || 'seoyun';
      this.options = options;
      this.emotion = 'neutral';
      this.affinityLevel = 1;
      this.destroyed = false;
      this.rafId = null;
      this.startTime = performance.now();
      this.particles = [];
      this.burstHearts = [];

      this.container.innerHTML = '';
      this.moodTint = document.createElement('div');
      this.moodTint.className = 'mood-tint-layer mood-neutral';
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'l2d-fx-canvas';
      this.container.appendChild(this.moodTint);
      this.container.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');

      this.initParticles();
      this.bindEvents();
      this.loop();
    }

    findTargetImg() {
      const parent = this.container.parentElement;
      return parent ? parent.querySelector('img.l2d-fallback-img, img.stage-face-img, img') : null;
    }

    setSpeaking(active) {
      this.speaking = !!active;
    }

    setCharacter(charId) {
      if (this.charId === charId) return;
      this.charId = charId || 'seoyun';
      this.initParticles();
    }

    setEmotion(emotion, affinityLevel = 1) {
      const next = EMOTION_PROFILES[emotion] ? emotion : 'neutral';
      const changed = this.emotion !== next || this.affinityLevel !== affinityLevel;
      this.emotion = next;
      this.affinityLevel = affinityLevel || 1;
      if (this.moodTint) this.moodTint.className = `mood-tint-layer mood-${next}`;
      if (changed) {
        this.initParticles();
        if (next === 'happy' || next === 'shy' || next === 'love') {
          this.triggerPoke(0.5, 0.42, next === 'love' ? ['💖', '🥰', '✨'] : ['✨', '😊', '💕']);
        }
      }
    }

    initParticles() {
      this.particles = [];
      const cfg = AMBIENT_THEMES[this.charId] || AMBIENT_THEMES.seoyun;
      const count = this.options.compact ? 14 : 24;

      if (this.emotion === 'upset' || this.emotion === 'sad') {
        for (let i = 0; i < count; i++) {
          this.particles.push({
            kind: 'rain', x: Math.random(), y: Math.random(),
            r: 8 + Math.random() * 10, vx: -0.02, vy: 0.16 + Math.random() * 0.12,
            alpha: 0.18 + Math.random() * 0.22, phase: Math.random() * Math.PI * 2
          });
        }
        return;
      }

      for (let i = 0; i < count; i++) {
        if (cfg.theme === 'snow_campfire') {
          const isEmber = i < Math.floor(count * 0.42);
          this.particles.push({
            kind: isEmber ? 'ember' : 'snow',
            x: isEmber ? Math.random() * 0.45 : Math.random(),
            y: isEmber ? 0.65 + Math.random() * 0.35 : Math.random(),
            r: isEmber ? (1.4 + Math.random() * 2.2) : (1.5 + Math.random() * 2.4),
            vx: isEmber ? (0.015 + Math.random() * 0.03) : ((Math.random() - 0.5) * 0.02),
            vy: isEmber ? -(0.045 + Math.random() * 0.05) : (0.025 + Math.random() * 0.035),
            alpha: isEmber ? (0.45 + Math.random() * 0.45) : (0.35 + Math.random() * 0.45),
            phase: Math.random() * Math.PI * 2
          });
        } else {
          this.particles.push({
            kind: (this.emotion === 'love' || this.emotion === 'shy') && i % 4 === 0 ? 'heart_float' : 'bokeh',
            x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3.2,
            vx: (Math.random() - 0.5) * 0.012, vy: -(0.008 + Math.random() * 0.022),
            alpha: 0.18 + Math.random() * 0.40, phase: Math.random() * Math.PI * 2
          });
        }
      }

      if (cfg.steam && !this.options.compact) {
        for (let i = 0; i < 7; i++) {
          this.particles.push({
            kind: 'steam', originX: cfg.steam[0], originY: cfg.steam[1],
            x: cfg.steam[0] + (Math.random() - 0.5) * 0.06, y: cfg.steam[1] - Math.random() * 0.14,
            r: 9 + Math.random() * 12, vx: (Math.random() - 0.5) * 0.008, vy: -(0.022 + Math.random() * 0.018),
            alpha: 0.12 + Math.random() * 0.10, phase: Math.random() * Math.PI * 2
          });
        }
      }
    }

    bindEvents() {
      this.pointerX = 0;
      this.pointerY = 0;
      this.smoothX = 0;
      this.smoothY = 0;
      this.speaking = false;
      this._onPointerMove = (e) => {
        const rect = this.container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        this.pointerX = Math.max(-1, Math.min(1, ((cx - rect.left) / rect.width - 0.5) * 2));
        this.pointerY = Math.max(-1, Math.min(1, ((cy - rect.top) / rect.height - 0.5) * 2));
      };
      this._onPointerLeave = () => { this.pointerX = 0; this.pointerY = 0; };
      this._onClick = (e) => {
        const rect = this.container.getBoundingClientRect();
        this.triggerPoke((e.clientX - rect.left) / Math.max(rect.width, 1), (e.clientY - rect.top) / Math.max(rect.height, 1));
      };
      this.container.addEventListener('mousemove', this._onPointerMove);
      this.container.addEventListener('mouseleave', this._onPointerLeave);
      this.container.addEventListener('touchmove', this._onPointerMove, { passive: true });
      this.container.addEventListener('click', this._onClick);
    }

    triggerPoke(nx = 0.5, ny = 0.42, customSyms = null) {
      const syms = customSyms || (this.emotion === 'upset' ? ['💢', '💦']
        : this.emotion === 'sad' ? ['💧', '💙']
        : this.charId === 'lui' ? ['🎵', '✨', '💛']
        : this.charId === 'kaen' ? ['❄️', '✨', '🔥']
        : this.charId === 'rea' ? ['⭐', '✨', '💚']
        : ['💖', '✨', '💕']);
      for (let i = 0; i < 5; i++) {
        this.burstHearts.push({
          x: nx + (Math.random() - 0.5) * 0.14, y: ny + (Math.random() - 0.5) * 0.10,
          vx: (Math.random() - 0.5) * 0.18, vy: -(0.18 + Math.random() * 0.16),
          life: 1.0, sym: syms[i % syms.length], size: 14 + Math.random() * 7
        });
      }
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(10, Math.floor(rect.width * dpr));
      const h = Math.max(10, Math.floor(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w; this.canvas.height = h;
      }
    }

    loop() {
      if (this.destroyed) return;
      this.resize();
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = (performance.now() - this.startTime) / 1000;
      // 무왜곡 GPU 부드러운 호흡 + 미세 시선 패럴랙스 + 발화 바운스 (단일 이미지 워핑 없이 자연스러운 생동감!)
      const img = this.findTargetImg();
      if (img && img.style.display !== 'none') {
        this.smoothX += (this.pointerX - this.smoothX) * 0.08;
        this.smoothY += (this.pointerY - this.smoothY) * 0.08;
        const breathY = Math.sin(t * 1.65) * 2.0;
        const breathScale = 1.028 + Math.sin(t * 1.65) * 0.008 + (this.speaking ? Math.abs(Math.sin(t * 11)) * 0.007 : 0);
        const talkY = this.speaking ? -Math.abs(Math.sin(t * 11)) * 1.8 : 0;
        const px = -this.smoothX * 4.5;
        const py = -this.smoothY * 3.0 + breathY + talkY;
        const rot = this.smoothX * 0.55;
        img.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${breathScale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }
      ctx.clearRect(0, 0, w, h);

      const cfg = AMBIENT_THEMES[this.charId] || AMBIENT_THEMES.seoyun;
      const rgbMap = {
        warm_cafe: '255, 244, 214', tokyo_sunset: '255, 206, 178',
        snow_campfire: '235, 245, 255', meadow_spark: '255, 246, 185',
        starlight_tavern: '255, 232, 175', live2d_studio: '215, 224, 255'
      };
      const rgb = (this.emotion === 'love' || this.emotion === 'shy') ? '255, 185, 215' : (rgbMap[cfg.theme] || '255, 245, 220');

      for (const p of this.particles) {
        p.x += p.vx * 0.016 + (p.kind === 'rain' ? 0 : Math.sin(t * 1.1 + p.phase) * 0.0003);
        p.y += p.vy * 0.016;
        if (p.kind === 'rain') {
          if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); }
          if (p.x < -0.05) p.x = 1.05;
          ctx.strokeStyle = `rgba(186, 210, 245, ${p.alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, w / 360);
          ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(p.x * w - 2, p.y * h + p.r * (h / 320)); ctx.stroke();
        } else if (p.kind === 'heart_float') {
          if (p.y < -0.08) { p.y = 1.06; p.x = Math.random(); }
          ctx.save(); ctx.globalAlpha = p.alpha * 0.85; ctx.font = `${Math.round(12 * (w / 360))}px sans-serif`; ctx.fillText('💕', p.x * w, p.y * h); ctx.restore();
        } else if (p.kind === 'steam') {
          const rise = p.originY - p.y;
          if (rise > 0.16 || p.y < 0.15) { p.x = p.originX + (Math.random() - 0.5) * 0.05; p.y = p.originY; }
          const fade = Math.sin(Math.max(0, Math.min(1, rise / 0.16)) * Math.PI);
          const gx = p.x * w; const gy = p.y * h; const rad = p.r * (w / 380) * (1 + rise * 3.0);
          const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, rad);
          grad.addColorStop(0, `rgba(255,255,255,${(p.alpha * fade).toFixed(3)})`); grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'ember') {
          if (p.y < 0.15 || p.x > 0.95) { p.x = Math.random() * 0.38; p.y = 0.85 + Math.random() * 0.15; }
          const px = p.x * w; const py = p.y * h; const pr = p.r * (w / 360);
          const grad = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.5);
          grad.addColorStop(0, `rgba(255, 165, 65, ${p.alpha.toFixed(3)})`); grad.addColorStop(1, 'rgba(255, 110, 30, 0)');
          ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(px, py, pr * 2.5, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'snow') {
          if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
          if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
          ctx.fillStyle = `rgba(240, 248, 255, ${p.alpha.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * (w / 420), 0, Math.PI * 2); ctx.fill();
        } else {
          if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
          if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
          const twinkle = 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase);
          const px = p.x * w; const py = p.y * h; const pr = p.r * (w / 360);
          const grad = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.4);
          grad.addColorStop(0, `rgba(${rgb}, ${(p.alpha * twinkle).toFixed(3)})`); grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(px, py, pr * 2.4, 0, Math.PI * 2); ctx.fill();
        }
      }

      for (let i = this.burstHearts.length - 1; i >= 0; i--) {
        const b = this.burstHearts[i];
        b.x += b.vx * 0.016; b.y += b.vy * 0.016; b.life -= 0.022;
        if (b.life <= 0) { this.burstHearts.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.max(0, b.life);
        ctx.font = `${Math.round(b.size * (w / 360))}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText(b.sym, b.x * w, b.y * h); ctx.restore();
      }
      this.rafId = requestAnimationFrame(() => this.loop());
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const img = this.findTargetImg();
      if (img) img.style.transform = '';
      if (this._onPointerMove) {
        this.container.removeEventListener('mousemove', this._onPointerMove);
        this.container.removeEventListener('touchmove', this._onPointerMove);
      }
      if (this._onPointerLeave) this.container.removeEventListener('mouseleave', this._onPointerLeave);
      this.container.removeEventListener('click', this._onClick);
    }
  }

  /* -------------------- 2. 공식 Live2D Cubism 4 스테이지 (캐릭터별 모델 매핑 + 감정 제어) -------------------- */
  class RealCubismLive2DStage {
    constructor(container, charId, options = {}) {
      this.container = container;
      this.charId = charId || 'haru_l2d';
      this.modelCfg = CHAR_LIVE2D_MODELS[this.charId] || CHAR_LIVE2D_MODELS.haru_l2d;
      this.options = options;
      this.destroyed = false;
      this.app = null;
      this.model = null;
      this.speaking = false;
      this.lipEndAt = 0;

      this.emotion = options.emotion || 'neutral';
      this.affinityLevel = options.affinityLevel || 1;
      this.currentParams = {};
      this.targetParams = { ...(EMOTION_PROFILES[this.emotion] || EMOTION_PROFILES.neutral).params };

      this.container.innerHTML = `
        <div class="real-l2d-bg char-bg-${this.charId} mood-${this.emotion}">
          <div class="real-l2d-loading">
            <span class="l2d-spinner"></span>
            <span>공식 Live2D (${this.modelCfg.label}) 불러오는 중...</span>
          </div>
          <canvas class="real-l2d-canvas"></canvas>
          <canvas class="l2d-fx-canvas"></canvas>
        </div>
      `;
      this.bgEl = this.container.querySelector('.real-l2d-bg');
      this.canvas = this.container.querySelector('.real-l2d-canvas');
      this.fxCanvas = this.container.querySelector('.l2d-fx-canvas');
      this.fxCtx = this.fxCanvas.getContext('2d');
      this.loadMsg = this.container.querySelector('.real-l2d-loading');
      this.fxParticles = [];
      this.fxRaf = null;
      this.initFxLoop();
      this.initPixi();
    }

    initFxLoop() {
      const spawn = () => {
        this.fxParticles = [];
        const isDark = this.emotion === 'upset' || this.emotion === 'sad';
        const isJoy = this.emotion === 'happy' || this.emotion === 'shy' || this.emotion === 'love';
        const cnt = isDark ? 18 : isJoy ? 16 : 8;
        for (let i = 0; i < cnt; i++) {
          this.fxParticles.push({
            x: Math.random(), y: Math.random(),
            vy: isDark ? (0.18 + Math.random() * 0.12) : -(0.02 + Math.random() * 0.03),
            vx: isDark ? -0.02 : (Math.random() - 0.5) * 0.015,
            size: isDark ? (8 + Math.random() * 9) : (10 + Math.random() * 6),
            alpha: 0.25 + Math.random() * 0.45,
            sym: this.emotion === 'love' ? '💖' : this.emotion === 'shy' ? '💕' : '✨'
          });
        }
      };
      this._respawnFx = spawn;
      spawn();

      const tick = () => {
        if (this.destroyed) return;
        const rect = this.container.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(10, Math.floor(rect.width * dpr));
        const h = Math.max(10, Math.floor(rect.height * dpr));
        if (this.fxCanvas.width !== w || this.fxCanvas.height !== h) {
          this.fxCanvas.width = w; this.fxCanvas.height = h;
        }
        const ctx = this.fxCtx;
        ctx.clearRect(0, 0, w, h);
        const isDark = this.emotion === 'upset' || this.emotion === 'sad';
        const isJoy = this.emotion === 'happy' || this.emotion === 'shy' || this.emotion === 'love';

        for (const p of this.fxParticles) {
          p.x += p.vx * 0.016; p.y += p.vy * 0.016;
          if (isDark) {
            if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); }
            ctx.strokeStyle = `rgba(148, 175, 220, ${p.alpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(1, w / 340);
            ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(p.x * w - 2, p.y * h + p.size * (h / 320)); ctx.stroke();
          } else if (isJoy) {
            if (p.y < -0.08) { p.y = 1.08; p.x = Math.random(); }
            ctx.save(); ctx.globalAlpha = p.alpha * 0.72;
            ctx.font = `${Math.round(p.size * (w / 360))}px sans-serif`;
            ctx.fillText(p.sym, p.x * w, p.y * h); ctx.restore();
          }
        }
        this.fxRaf = requestAnimationFrame(tick);
      };
      tick();
    }

    async initPixi() {
      for (let i = 0; i < 25; i++) {
        if (window.PIXI && window.PIXI.live2d && window.Live2DCubismCore) break;
        await new Promise(r => setTimeout(r, 150));
      }
      if (this.destroyed) return;
      if (!window.PIXI || !window.PIXI.live2d || !window.Live2DCubismCore) {
        if (this.loadMsg) this.loadMsg.innerHTML = '<span>Live2D SDK 로딩 대기 초과</span>';
        return;
      }

      const rect = this.container.getBoundingClientRect();
      const width = Math.max(200, Math.floor(rect.width || 344));
      const height = Math.max(180, Math.floor(rect.height || 495));

      this.app = new window.PIXI.Application({
        view: this.canvas, width, height, backgroundAlpha: 0,
        antialias: true, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true
      });

      let loadedModel = null;
      for (const url of this.modelCfg.urls) {
        try {
          loadedModel = await window.PIXI.live2d.Live2DModel.from(url, { autoInteract: false });
          if (loadedModel) break;
        } catch (err) {
          console.warn('Live2D 모델 폴백 시도:', url, err);
        }
      }

      if (this.destroyed) {
        if (loadedModel) loadedModel.destroy();
        if (this.app) this.app.destroy(false);
        return;
      }
      if (!loadedModel) {
        if (this.loadMsg) this.loadMsg.innerHTML = '<span>공식 Live2D 모델을 불러오지 못했습니다.</span>';
        return;
      }

      this.model = loadedModel;
      this.app.stage.addChild(loadedModel);
      this.fitModel(width, height);
      if (this.loadMsg) this.loadMsg.style.display = 'none';

      if (this.model.internalModel && typeof this.model.internalModel.on === 'function') {
        this.model.internalModel.on('beforeModelUpdate', () => this.applyEmotionParams());
      }

      this._onPointerMove = (e) => {
        if (!this.model || this.destroyed) return;
        const r = this.canvas.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        this.model.focus(cx - r.left, cy - r.top);
      };
      this._onClick = () => {
        if (!this.model || this.destroyed) return;
        this.triggerPoke();
      };

      window.addEventListener('mousemove', this._onPointerMove);
      this.container.addEventListener('touchmove', this._onPointerMove, { passive: true });
      this.container.addEventListener('click', this._onClick);
      this.applyExpressionByEmotion(this.emotion);
    }

    fitModel(w, h) {
      if (!this.model) return;
      const mw = this.model.internalModel ? this.model.internalModel.width : (this.model.width || 2000);
      const mh = this.model.internalModel ? this.model.internalModel.height : (this.model.height || 3000);
      const fit = this.options.compact ? this.modelCfg.roomFit : this.modelCfg.cardFit;
      const baseScale = this.options.compact ? (w / mw) : Math.max(w / mw, h / mh);
      this.model.scale.set(baseScale * fit.scaleMul);
      this.model.anchor.set(0.5, fit.anchorY);
      this.model.x = w * 0.5;
      this.model.y = h * fit.yFrac;
    }

    setEmotion(emotion, affinityLevel = 1) {
      const next = EMOTION_PROFILES[emotion] ? emotion : 'neutral';
      const changed = this.emotion !== next || this.affinityLevel !== affinityLevel;
      this.emotion = next;
      this.affinityLevel = affinityLevel || 1;
      this.targetParams = { ...EMOTION_PROFILES[next].params };
      if (this.bgEl) this.bgEl.className = `real-l2d-bg char-bg-${this.charId} mood-${next}`;
      if (changed && this._respawnFx) this._respawnFx();
      if (changed && this.model) {
        this.applyExpressionByEmotion(next);
        this.pulseLipSync(1300);
      }
    }

    applyExpressionByEmotion(emotion) {
      if (!this.model) return;
      const prof = EMOTION_PROFILES[emotion] || EMOTION_PROFILES.neutral;
      for (const expName of prof.expCandidates) {
        try { if (this.model.expression(expName)) break; } catch (e) {}
      }
    }

    applyEmotionParams() {
      if (!this.model || !this.model.internalModel || !this.model.internalModel.coreModel) return;
      const core = this.model.internalModel.coreModel;
      const isNeutral = this.emotion === 'neutral';

      for (const [paramId, targetVal] of Object.entries(this.targetParams)) {
        const curr = typeof this.currentParams[paramId] === 'number' ? this.currentParams[paramId] : targetVal;
        const nextVal = curr + (targetVal - curr) * 0.12;
        this.currentParams[paramId] = nextVal;
        if (isNeutral && (paramId === 'ParamAngleX' || paramId === 'ParamAngleY' || paramId === 'ParamAngleZ' || paramId === 'ParamEyeLOpen' || paramId === 'ParamEyeROpen')) {
          continue;
        }
        try {
          if (paramId === 'ParamEyeLOpen' || paramId === 'ParamEyeROpen') {
            const orig = core.getParameterValueById(paramId);
            core.setParameterValueById(paramId, Math.min(orig, nextVal));
          } else if (paramId === 'ParamAngleX' || paramId === 'ParamAngleY' || paramId === 'ParamAngleZ') {
            const orig = core.getParameterValueById(paramId);
            core.setParameterValueById(paramId, orig * 0.45 + nextVal * 0.55);
          } else {
            core.setParameterValueById(paramId, nextVal);
          }
        } catch (e) {}
      }

      const now = performance.now();
      // 자연스러운 호흡 파라미터(ParamBreath) 상시 구동
      try { core.setParameterValueById('ParamBreath', 0.5 + 0.5 * Math.sin(now * 0.0022)); } catch (e) {}
      // live2d-rigging-prompt-pipeline 스킬 기준 AIUEO 모음 변조 립싱크 (OpenY + MouthForm 이중 파형)
      if (this.speaking || now < this.lipEndAt) {
        const mouthOpen = 0.24 + 0.64 * Math.abs(Math.sin(now * 0.017) * Math.cos(now * 0.007));
        const vowelForm = Math.sin(now * 0.011) * 0.65;
        try {
          core.setParameterValueById('ParamMouthOpenY', mouthOpen);
          core.setParameterValueById('ParamMouthForm', vowelForm);
        } catch (e) {}
      }
    }

    triggerPoke() {
      if (!this.model) return;
      try {
        for (const g of ['TapBody', 'TapHead', 'Tap', 'Idle', '']) {
          if (this.model.motion(g)) break;
        }
      } catch (e) {}
      this.pulseLipSync(1500);
    }

    setSpeaking(active) {
      this.speaking = active;
      if (active) this.lipEndAt = performance.now() + 3000;
    }

    pulseLipSync(durationMs = 1800) {
      this.lipEndAt = Math.max(this.lipEndAt, performance.now() + durationMs);
    }

    destroy() {
      this.destroyed = true;
      if (this.fxRaf) cancelAnimationFrame(this.fxRaf);
      if (this._onPointerMove) {
        window.removeEventListener('mousemove', this._onPointerMove);
        this.container.removeEventListener('touchmove', this._onPointerMove);
      }
      if (this._onClick) this.container.removeEventListener('click', this._onClick);
      try {
        if (this.model) this.model.destroy();
        if (this.app) this.app.destroy(false, { children: true });
      } catch (e) {}
    }
  }

  /* -------------------- 3. 통합 마운트 컨트롤러 -------------------- */
  const registry = new Map();

  function cleanupDetached() {
    for (const [node, entry] of registry.entries()) {
      if (!document.body.contains(node)) {
        entry.inst.destroy();
        registry.delete(node);
      }
    }
  }

  window.Live2DEngine = {
    getModelLabel(charId) {
      return (CHAR_LIVE2D_MODELS[charId] && CHAR_LIVE2D_MODELS[charId].label) || 'Live2D';
    },
    mount(containerId, charId, imgSrc, options = {}) {
      cleanupDetached();
      const el = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
      if (!el) return null;

      const useRealLive2D = charId === 'haru_l2d' || !!options.forceLive2D;
      const existing = registry.get(el);
      if (existing && !existing.inst.destroyed) {
        if (existing.useRealLive2D === useRealLive2D && (!useRealLive2D || existing.charId === charId)) {
          if (!useRealLive2D) existing.inst.setCharacter(charId);
          if (options.emotion && existing.inst.setEmotion) {
            existing.inst.setEmotion(options.emotion, options.affinityLevel || 1);
          }
          return existing.inst;
        }
        existing.inst.destroy();
        registry.delete(el);
      }

      const inst = useRealLive2D
        ? new RealCubismLive2DStage(el, charId, options)
        : new CleanAmbientStage(el, charId, options);
      if (options.emotion && inst.setEmotion) {
        inst.setEmotion(options.emotion, options.affinityLevel || 1);
      }
      registry.set(el, { useRealLive2D, charId, inst });
      return inst;
    },
    setEmotion(containerId, emotion, affinityLevel = 1) {
      const el = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
      if (!el) return;
      const entry = registry.get(el);
      if (entry && entry.inst && entry.inst.setEmotion) {
        entry.inst.setEmotion(emotion, affinityLevel);
      }
    },
    poke(containerId) {
      const el = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
      if (!el) return;
      const entry = registry.get(el);
      if (entry && entry.inst && entry.inst.triggerPoke) {
        entry.inst.triggerPoke();
      }
    },
    setSpeaking(active) {
      for (const entry of registry.values()) {
        if (entry.inst && entry.inst.setSpeaking) {
          entry.inst.setSpeaking(active);
        }
      }
    }
  };
})();
