/* global petAPI */
(() => {
  const petRoot = document.getElementById('pet-root');
  const bubbleWrap = document.getElementById('bubble-wrap');
  const taskStatusBar = document.getElementById('task-status-bar');
  const triRingCanvas = document.getElementById('tri-ring-canvas');
  const triCtx = triRingCanvas ? triRingCanvas.getContext('2d') : null;
  const unreadBang = document.getElementById('unread-bang');
  const statusTicker = document.getElementById('status-ticker');
  const activeCountPill = document.getElementById('active-count-pill');
  const peekQuotaWrap = document.getElementById('peek-quota-wrap');
  const peekQuotaCanvas = document.getElementById('peek-quota-canvas');
  const peekQuotaCtx = peekQuotaCanvas ? peekQuotaCanvas.getContext('2d') : null;
  const peekAlertBadge = document.getElementById('peek-alert-badge');
  const thoughtBubble = document.getElementById('thought-bubble');
  const petSprite = document.getElementById('pet-sprite');
  const petMeshCanvas = document.getElementById('pet-mesh-canvas');
  const spriteMover = document.getElementById('sprite-mover');
  const groundShadow = document.getElementById('ground-shadow');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const particleLayer = document.getElementById('particle-layer');
  const btnRefresh = document.getElementById('btn-refresh');
  const btnSettings = document.getElementById('btn-settings');

  const cards = [
    document.getElementById('card-main'),
    document.getElementById('card-turn'),
    document.getElementById('card-bars'),
    document.getElementById('card-quote'),
  ];

  const mainLabel = document.getElementById('main-label');
  const mainReset = document.getElementById('main-reset');
  const mainHero = document.getElementById('main-hero');
  const mainPill = document.getElementById('main-pill');
  const turnHero = document.getElementById('turn-hero');
  const turnPill = document.getElementById('turn-pill');
  const bar5h = document.getElementById('bar-5h');
  const bar5hVal = document.getElementById('bar-5h-val');
  const barWeek = document.getElementById('bar-week');
  const barWeekVal = document.getElementById('bar-week-val');
  const barsFooter = document.getElementById('bars-footer');
  const quoteText = document.getElementById('quote-text');

  const state = {
    settings: {
      scale: 1.0,
      opacity: 1.0,
      soundEnabled: true,
      volume: 0.65,
      showTurnBubble: true,
      turnBubbleSeconds: 10,
      primaryMetric: 'fiveHour',
      bubbleAlwaysVisible: true,
      lockedPosition: false,
      flipped: false,
      edgePeekEnabled: true,
      dockedEdge: null,
      taskSyncEnabled: true,
    },
    sprites: {
      idle: '../../assets/sprites/gemini-idle.png',
    },
    snapshot: null,
    activeCardIdx: 0,
    displayedMainPct: null,
    expressionLock: null,
    turnRevertTimer: null,
    hoveringPetOrBubble: false,
    peekExpanded: false,
    peekRetractTimer: null,
    lastTickerText: '',
    fullscreenYielding: false,
    pendingCelebrationAt: 0,
    nextWorkSyncAt: 0,
    bodyActionCycleIdx: 0,
    recentClicks: [],
    headRubState: { lastX: null, reversals: 0, dir: 0, lastTs: 0 },
  };

  // Preload all available sprite images so pose transitions have 0ms flicker
  const preloadedImages = new Map();
  function preloadSprites(spriteMap) {
    for (const [k, url] of Object.entries(spriteMap || {})) {
      if (!preloadedImages.has(url)) {
        const img = new Image();
        img.src = url;
        if (k === 'pat') {
          img.addEventListener('load', () => initHeadMeshTexture(img));
        }
        preloadedImages.set(url, img);
      } else if (k === 'pat') {
        const existing = preloadedImages.get(url);
        if (existing.complete && existing.naturalWidth) initHeadMeshTexture(existing);
      }
    }
  }

  // =========================================================================
  // Live2D-style WebGL1 Deformable Mesh for Head-Only Gentle Sway ('pat' mode)
  // Keeps body, hands, skirt & shoes 100% still while gently rocking ONLY head!
  // =========================================================================
  const MESH_COLS = 16;
  const MESH_ROWS = 24;
  let gl = null;
  let glProgram = null;
  let glPosBuf = null;
  let glUvBuf = null;
  let glIdxBuf = null;
  let glTex = null;
  let glReady = false;
  let glIndexCount = 0;
  const meshPositions = new Float32Array((MESH_COLS + 1) * (MESH_ROWS + 1) * 2);

  function setupHeadWebGL() {
    if (gl) return;
    gl = petMeshCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 a_pos;
      attribute vec2 a_uv;
      varying vec2 v_uv;
      void main() {
        gl_Position = vec4(a_pos.x * 2.0 - 1.0, 1.0 - a_pos.y * 2.0, 0.0, 1.0);
        v_uv = a_uv;
      }
    `;
    const fsSrc = `
      precision mediump float;
      varying vec2 v_uv;
      uniform sampler2D u_tex;
      void main() {
        gl_FragColor = texture2D(u_tex, v_uv);
      }
    `;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    glProgram = gl.createProgram();
    gl.attachShader(glProgram, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(glProgram, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(glProgram);
    gl.useProgram(glProgram);

    const uvs = new Float32Array((MESH_COLS + 1) * (MESH_ROWS + 1) * 2);
    let ptr = 0;
    for (let r = 0; r <= MESH_ROWS; r++) {
      for (let c = 0; c <= MESH_COLS; c++) {
        uvs[ptr++] = c / MESH_COLS;
        uvs[ptr++] = r / MESH_ROWS;
      }
    }

    const indices = [];
    for (let r = 0; r < MESH_ROWS; r++) {
      for (let c = 0; c < MESH_COLS; c++) {
        const i0 = r * (MESH_COLS + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (MESH_COLS + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    glIndexCount = indices.length;

    glPosBuf = gl.createBuffer();
    glUvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, glUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);

    const aUv = gl.getAttribLocation(glProgram, 'a_uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    glIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  function initHeadMeshTexture(img) {
    setupHeadWebGL();
    if (!gl || !img.naturalWidth) return;
    petMeshCanvas.width = img.naturalWidth;
    petMeshCanvas.height = img.naturalHeight;
    gl.viewport(0, 0, img.naturalWidth, img.naturalHeight);

    if (!glTex) glTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, glTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLIED_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    glReady = true;
  }

  function headWeightAt(u, v) {
    // Entire head, ears, ahoge & face (v <= 0.42) moves rigidly (weight = 1.0).
    // Center chest & hands (|u - 0.5| <= 0.17) transition quickly to 0 by v = 0.485 so hands stay still.
    // Side hair curls (|u - 0.5| > 0.17) blend smoothly down to v = 0.58 so hair flows naturally!
    if (v <= 0.415) return 1.0;
    const distCenter = Math.abs(u - 0.5);
    const sideFactor = Math.min(1, Math.max(0, (distCenter - 0.14) / 0.16));
    const endV = 0.485 + sideFactor * 0.105;
    if (v >= endV) return 0.0;
    const t = (v - 0.415) / (endV - 0.415);
    return 1.0 - (3 * t * t - 2 * t * t * t);
  }

  function renderHeadOnlySway(angleRad, dipNormY) {
    if (!glReady || !gl) return false;
    const aspect = petMeshCanvas.width / petMeshCanvas.height;
    const pivU = 0.5;
    const pivV = 0.465; // Neck pivot

    let ptr = 0;
    for (let r = 0; r <= MESH_ROWS; r++) {
      const v = r / MESH_ROWS;
      for (let c = 0; c <= MESH_COLS; c++) {
        const u = c / MESH_COLS;
        const w = headWeightAt(u, v);
        if (w <= 0.0001) {
          meshPositions[ptr++] = u;
          meshPositions[ptr++] = v;
        } else {
          const a = angleRad * w;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          // Aspect-corrected rigid 2D rotation around neck pivot
          const dx = (u - pivU) * aspect;
          const dy = v - pivV;
          const rx = dx * cosA - dy * sinA;
          const ry = dx * sinA + dy * cosA;
          meshPositions[ptr++] = pivU + rx / aspect;
          meshPositions[ptr++] = pivV + ry + dipNormY * w;
        }
      }
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, glPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, meshPositions, gl.DYNAMIC_DRAW);
    const aPos = gl.getAttribLocation(glProgram, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, glTex);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glIdxBuf);
    gl.drawElements(gl.TRIANGLES, glIndexCount, gl.UNSIGNED_SHORT, 0);
    return true;
  }

  // Offscreen canvas for pixel-accurate alpha hit-testing on the transparent sprite
  const hitCanvas = document.createElement('canvas');
  const hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true });
  let hitCanvasReady = false;

  function syncHitCanvas() {
    if (!petSprite.complete || !petSprite.naturalWidth) return;
    hitCanvas.width = petSprite.naturalWidth;
    hitCanvas.height = petSprite.naturalHeight;
    hitCtx.clearRect(0, 0, hitCanvas.width, hitCanvas.height);
    hitCtx.drawImage(petSprite, 0, 0);
    hitCanvasReady = true;
  }
  petSprite.addEventListener('load', syncHitCanvas);

  // =========================================================================
  // Web Audio Synthesizer — tailored distinct sound effects per action!
  // =========================================================================
  let audioCtx = null;
  function playActionSound(type = 'jump') {
    if (!state.settings.soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const vol = Math.max(0.05, Math.min(1, Number(state.settings.volume) || 0.65)) * 0.17;

      const tone = (freqStart, freqEnd, delay, dur, wave = 'sine', gainMult = 1) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freqStart, now + delay);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + delay + dur);
        }
        g.gain.setValueAtTime(0.0008, now + delay);
        g.gain.exponentialRampToValueAtTime(vol * gainMult, now + delay + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.01);
      };

      if (type === 'pat') {
        // Warm cozy purr-chime
        tone(523.25, 587.33, 0, 0.16, 'sine', 0.85);
        tone(659.25, 783.99, 0.11, 0.22, 'sine', 0.9);
      } else if (type === 'jump') {
        // Boing jump + sparkle
        tone(380, 760, 0.05, 0.16, 'sine', 0.95);
        tone(880, 1174.66, 0.16, 0.18, 'triangle', 0.7);
      } else if (type === 'wink') {
        // Crisp idol wink arpeggio
        [659.25, 880, 1318.5].forEach((f, i) => tone(f, f * 1.02, i * 0.05, 0.15, 'sine', 0.85));
      } else if (type === 'magic') {
        // Dreamy celestial Gemini starlight chord
        [587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) =>
          tone(f, f, i * 0.065, 0.34, 'sine', 0.65)
        );
      } else if (type === 'tantrum') {
        // Cute rapid protest wobble
        [620, 520, 660, 500].forEach((f, i) => tone(f, f * 0.92, i * 0.065, 0.09, 'triangle', 0.8));
      } else if (type === 'tail') {
        // Surprised cute squeak when tail is touched!
        tone(560, 1060, 0, 0.11, 'sine', 0.9);
        tone(920, 1360, 0.09, 0.14, 'triangle', 0.75);
      } else if (type === 'pickup') {
        tone(440, 680, 0, 0.11, 'sine', 0.7);
      } else if (type === 'land') {
        tone(320, 210, 0, 0.09, 'sine', 0.65);
        tone(587.33, 783.99, 0.06, 0.14, 'sine', 0.65);
      } else if (type === 'complete') {
        // Gentle pleasant 3-note completion notification chime
        tone(587.33, 587.33, 0, 0.14, 'sine', 0.72);
        tone(783.99, 783.99, 0.11, 0.16, 'sine', 0.78);
        tone(1174.66, 1174.66, 0.22, 0.28, 'sine', 0.82);
      } else if (type === 'bubble') {
        tone(520, 780, 0, 0.1, 'triangle', 0.75);
      }
    } catch (_) {}
  }

  // =========================================================================
  // 60fps Choreographed Action & Pendulum Physics Engine
  // =========================================================================
  const anim = {
    mode: 'idle', // 'idle' | 'pat' | 'jump' | 'wink' | 'magic' | 'tantrum' | 'drag' | 'land'
    startedAt: performance.now(),
    duration: 0,
    poseOverride: null,
    // Spring / pendulum state for drag & smooth recovery
    tx: 0,
    ty: 0,
    rot: 0,
    sx: 1,
    sy: 1,
    pivotY: '94%',
    dragAngle: 0,
    dragAngVel: 0,
    nextIdleQuirkAt: performance.now() + 18000 + Math.random() * 14000,
    ripples: [], // Floor shockwave rings on jump/land
  };

  function addFloorRipple(color = 'rgba(139, 92, 246, 0.55)') {
    anim.ripples.push({ born: performance.now(), dur: 560, color });
  }

  function startAction(mode, opts = {}) {
    const now = performance.now();
    anim.mode = mode;
    anim.startedAt = now;

    if (mode === 'pat') {
      anim.duration = 1950;
      anim.pivotY = '94%';
      if (!opts.silent) playActionSound('pat');
      spawnParticles(['♡', '✦', '♪', '♡'], ['#f472b6', '#c084fc', '#fbbf24', '#fb7185'], 6, 38);
    } else if (mode === 'jump') {
      anim.duration = 1480;
      anim.pivotY = '94%';
      if (!opts.silent) playActionSound('jump');
      setTimeout(() => {
        if (anim.mode === 'jump') {
          addFloorRipple('rgba(99, 102, 241, 0.55)');
          spawnParticles(['✦', '★', '✧'], ['#818cf8', '#f472b6', '#fbbf24'], 7, 50);
        }
      }, 130);
    } else if (mode === 'wink') {
      anim.duration = 1650;
      anim.pivotY = '94%';
      if (!opts.silent) playActionSound('wink');
      spawnParticles(['✧', '✦', '★', '♡'], ['#fbbf24', '#a78bfa', '#60a5fa', '#f472b6'], 7, 52);
    } else if (mode === 'magic') {
      anim.duration = 2350;
      anim.pivotY = '55%';
      if (!opts.silent) playActionSound('magic');
      spawnParticles(['✦', '✧', '⋆', '✦'], ['#c084fc', '#fcd34d', '#93c5fd', '#f472b6'], 8, 65);
    } else if (mode === 'tantrum') {
      anim.duration = 1750;
      anim.pivotY = '94%';
      if (!opts.silent) playActionSound('tantrum');
      spawnParticles(['💢', '💫', '✦'], ['#f87171', '#fbbf24', '#a78bfa'], 5, 35);
      const prevCard = state.activeCardIdx !== 3 ? state.activeCardIdx : 0;
      quoteText.textContent = '呜哇别连戳啦！异色瞳和呆毛都要转晕啦喵 (>_<)';
      showCard(3, true);
      if (state.turnRevertTimer) clearTimeout(state.turnRevertTimer);
      state.turnRevertTimer = setTimeout(() => {
        state.turnRevertTimer = null;
        showCard(prevCard, false);
      }, 3600);
    } else if (mode === 'tail') {
      anim.duration = 1250;
      anim.pivotY = '94%';
      if (!opts.silent) playActionSound('tail');
      addFloorRipple('rgba(244, 114, 182, 0.55)');
      spawnParticles(['!', '♡', '✦', '♡'], ['#fb7185', '#f472b6', '#c084fc', '#fbbf24'], 6, 60);
      const prevCard = state.activeCardIdx !== 3 ? state.activeCardIdx : 0;
      quoteText.textContent = '呀！尾巴超敏感的，不许偷摸尾巴喵 >///<';
      showCard(3, true);
      if (state.turnRevertTimer) clearTimeout(state.turnRevertTimer);
      state.turnRevertTimer = setTimeout(() => {
        state.turnRevertTimer = null;
        showCard(prevCard, false);
      }, 3400);
    } else if (mode === 'drag') {
      anim.duration = Infinity;
      anim.pivotY = '18%'; // Pivot near collar/head when lifted by cursor!
      playActionSound('pickup');
    } else if (mode === 'land') {
      anim.duration = 680;
      anim.pivotY = '94%';
      addFloorRipple('rgba(167, 139, 250, 0.55)');
      playActionSound('land');
      spawnParticles(['✦', '✧'], ['#a78bfa', '#93c5fd'], 4, 85);
    }
  }

  function resolveBaseIdlePose() {
    if (state.expressionLock) return state.expressionLock;
    const snap = state.snapshot;
    if (!snap) return 'idle';
    const minPct = Math.min(snap.fiveHour.remainingPct, snap.weekly.remainingPct);
    if (minPct <= 20 && state.sprites.low) return 'low';
    if (
      snap.lastActiveAt &&
      Date.now() - snap.lastActiveAt > 25 * 60 * 1000 &&
      state.sprites.sleep
    ) {
      return 'sleep';
    }
    return 'idle';
  }

  function setSpritePose(poseName) {
    const fallbackOrder = [poseName, 'happy', 'idle'];
    let targetSrc = null;
    for (const k of fallbackOrder) {
      if (k && state.sprites[k]) {
        targetSrc = state.sprites[k];
        break;
      }
    }
    if (targetSrc && petSprite.getAttribute('src') !== targetSrc) {
      petSprite.setAttribute('src', targetSrc);
    }
  }

  function drawStar4(ctx, cx, cy, rOut, rIn, rotRad, fillStyle, strokeStyle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderFxCanvas(now, progress, mode, tx, ty) {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    const cx = fxCanvas.width / 2 + tx;

    // 1. Floor shockwave ripples (jump takeoff & landing)
    for (let i = anim.ripples.length - 1; i >= 0; i--) {
      const rp = anim.ripples[i];
      const u = (now - rp.born) / rp.dur;
      if (u >= 1) {
        anim.ripples.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - u, 2.4);
      fxCtx.save();
      fxCtx.globalAlpha = (1 - u) * 0.85;
      fxCtx.strokeStyle = rp.color;
      fxCtx.lineWidth = 2.4 * (1 - u * 0.6);
      fxCtx.beginPath();
      fxCtx.ellipse(fxCanvas.width / 2, 276, 22 + ease * 58, 4 + ease * 11, 0, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    // 2. Mode-specific live Canvas VFX
    if (mode === 'magic') {
      // Rotating Gemini astral magic circle behind her + orbiting stars!
      const fade =
        progress < 0.15
          ? progress / 0.15
          : progress > 0.82
          ? (1 - progress) / 0.18
          : 1;
      const my = 158 + ty;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, Math.min(1, fade)) * 0.88;

      // Soft radial aura
      const grad = fxCtx.createRadialGradient(cx, my, 8, cx, my, 88);
      grad.addColorStop(0, 'rgba(167, 139, 250, 0.34)');
      grad.addColorStop(0.6, 'rgba(99, 102, 241, 0.12)');
      grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      fxCtx.fillStyle = grad;
      fxCtx.beginPath();
      fxCtx.arc(cx, my, 88, 0, Math.PI * 2);
      fxCtx.fill();

      // Outer dashed celestial ring
      fxCtx.save();
      fxCtx.translate(cx, my);
      fxCtx.rotate(now * 0.0016);
      fxCtx.strokeStyle = 'rgba(196, 181, 253, 0.72)';
      fxCtx.lineWidth = 1.6;
      fxCtx.setLineDash([7, 6]);
      fxCtx.beginPath();
      fxCtx.arc(0, 0, 74, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();

      // Orbiting 4-point Gemini stars
      for (let i = 0; i < 4; i++) {
        const ang = now * 0.0028 + (i * Math.PI) / 2;
        const ox = cx + Math.cos(ang) * 74;
        const oy = my + Math.sin(ang) * 74;
        drawStar4(
          fxCtx,
          ox,
          oy,
          i % 2 === 0 ? 8 : 6,
          2.4,
          now * 0.004,
          i % 2 === 0 ? '#fcd34d' : '#f472b6'
        );
      }
      fxCtx.restore();
    } else if (mode === 'pat') {
      // Warm gentle petting arc / affection glow above her head
      const fade = Math.sin(progress * Math.PI);
      const patOffset = Math.sin(now * 0.011) * 14;
      const hx = cx + patOffset;
      const hy = 38 + ty + Math.abs(Math.cos(now * 0.011)) * 4;
      fxCtx.save();
      fxCtx.globalAlpha = fade * 0.85;
      fxCtx.strokeStyle = 'rgba(244, 114, 182, 0.78)';
      fxCtx.lineWidth = 3;
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      fxCtx.arc(hx, hy + 16, 24, -Math.PI * 0.78, -Math.PI * 0.22);
      fxCtx.stroke();
      drawStar4(fxCtx, hx + 22, hy + 4, 6.5, 2.2, now * 0.004, '#fbcfe8');
      fxCtx.restore();
    } else if (mode === 'wink' && progress > 0.14 && progress < 0.65) {
      // Crisp idol sparkle flash near her winking face
      const u = (progress - 0.14) / 0.51;
      const fade = Math.sin(u * Math.PI);
      const dir = state.settings.flipped ? -1 : 1;
      fxCtx.save();
      fxCtx.globalAlpha = fade;
      drawStar4(fxCtx, cx - 38 * dir, 96 + ty, 13 * fade + 3, 3.5, u * 1.4, '#fde047');
      drawStar4(fxCtx, cx + 44 * dir, 78 + ty, 9 * fade + 2, 2.5, -u * 1.6, '#f472b6');
      fxCtx.restore();
    } else if (mode === 'tantrum') {
      // Spinning dizzy halo & stars above her head!
      const fade = Math.sin(progress * Math.PI);
      const hy = 36 + ty;
      fxCtx.save();
      fxCtx.globalAlpha = fade * 0.9;
      fxCtx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      fxCtx.lineWidth = 1.8;
      fxCtx.beginPath();
      fxCtx.ellipse(cx, hy, 34, 9, 0, 0, Math.PI * 2);
      fxCtx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = now * 0.008 + (i * Math.PI * 2) / 3;
        drawStar4(
          fxCtx,
          cx + Math.cos(a) * 34,
          hy + Math.sin(a) * 9,
          6.5,
          2.2,
          now * 0.01,
          i === 0 ? '#fbbf24' : '#f87171'
        );
      }
      fxCtx.restore();
    }
  }

  function isEdgeTucked() {
    return Boolean(state.settings.dockedEdge) && !state.peekExpanded && anim.mode !== 'drag';
  }

  function renderPeekQuotaRing() {
    if (!peekQuotaCtx || !peekQuotaCanvas) return;
    const w = peekQuotaCanvas.width;
    const h = peekQuotaCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    peekQuotaCtx.clearRect(0, 0, w, h);

    const snap = state.snapshot;
    const primaryIs5h = state.settings.primaryMetric !== 'weekly';
    const pct = snap
      ? primaryIs5h
        ? snap.fiveHour.remainingPct
        : snap.weekly.remainingPct
      : null;

    // Dark obsidian-violet circular badge (matches Bailong's crisp high-contrast ring!)
    peekQuotaCtx.beginPath();
    peekQuotaCtx.arc(cx, cy, 43, 0, Math.PI * 2);
    peekQuotaCtx.fillStyle = 'rgba(34, 30, 52, 0.94)';
    peekQuotaCtx.fill();

    // Subtle track ring
    const r = 34;
    peekQuotaCtx.beginPath();
    peekQuotaCtx.arc(cx, cy, r, 0, Math.PI * 2);
    peekQuotaCtx.strokeStyle = 'rgba(167, 139, 250, 0.22)';
    peekQuotaCtx.lineWidth = 7.5;
    peekQuotaCtx.stroke();

    // Progress arc starting at 12 o'clock clockwise
    const frac = pct !== null ? Math.max(0.02, Math.min(1, pct / 100)) : 0;
    const arcColor =
      pct !== null && pct <= 22
        ? '#f87171'
        : pct !== null && pct <= 55
        ? '#fbbf24'
        : '#c4b5fd';
    if (frac > 0) {
      peekQuotaCtx.beginPath();
      peekQuotaCtx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      peekQuotaCtx.strokeStyle = arcColor;
      peekQuotaCtx.lineWidth = 7.5;
      peekQuotaCtx.lineCap = 'round';
      peekQuotaCtx.stroke();
    }

    // Center big number + small % sign
    const numStr = pct === null ? '--' : pct < 1 && pct > 0 ? '<1' : String(Math.round(pct));
    peekQuotaCtx.fillStyle = '#ffffff';
    peekQuotaCtx.textAlign = 'center';
    peekQuotaCtx.textBaseline = 'middle';
    const numSize = numStr.length >= 3 ? 22 : 25;
    peekQuotaCtx.font = `800 ${numSize}px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
    const numW = peekQuotaCtx.measureText(numStr).width;
    peekQuotaCtx.font = `700 13px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
    const pctW = peekQuotaCtx.measureText('%').width;
    const totalW = numW + pctW + 1;
    const startX = cx - totalW / 2;

    peekQuotaCtx.textAlign = 'left';
    peekQuotaCtx.font = `800 ${numSize}px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
    peekQuotaCtx.fillText(numStr, startX, cy + 1);
    peekQuotaCtx.font = `700 13px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
    peekQuotaCtx.fillStyle = 'rgba(237, 233, 254, 0.88)';
    peekQuotaCtx.fillText('%', startX + numW + 1, cy + 3);
  }

  function updateEdgePeekClasses() {
    const edge = state.settings.dockedEdge;
    const hasPeek = Boolean(state.sprites.peek);
    petRoot.classList.toggle('edge-peek-left', edge === 'left');
    petRoot.classList.toggle('edge-peek-right', edge === 'right');
    petRoot.classList.toggle('has-peek-sprite', hasPeek);
    const tucked = isEdgeTucked();
    petRoot.classList.toggle('tucked', tucked);

    if (peekQuotaWrap) {
      peekQuotaWrap.classList.toggle('hidden', !tucked);
      if (tucked) renderPeekQuotaRing();
    }

    const unreadCount =
      state.settings.taskSyncEnabled !== false && state.snapshot?.taskState
        ? state.snapshot.taskState.unreadCount
        : 0;
    if (peekAlertBadge) {
      peekAlertBadge.classList.toggle('hidden', !(tucked && unreadCount > 0));
    }
  }

  // Bailong-inspired 3-Circle Orbiting & Breathing Working Indicator (2.4s breathe, 3.6s orbit)
  function renderTriRingSpinner(now) {
    if (!triCtx || !triRingCanvas) return;
    const w = triRingCanvas.width;
    const h = triRingCanvas.height;
    triCtx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rot = ((now % 3600) / 3600) * Math.PI * 2;
    const breathe = 0.5 - 0.5 * Math.cos(((now % 2400) / 2400) * Math.PI * 2);
    const orbitR = 5.2 + breathe * 3.2;
    const ringR = 4.3;

    triCtx.strokeStyle = '#7c3aed';
    triCtx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const a = rot + (i * Math.PI * 2) / 3;
      const x = cx + Math.cos(a) * orbitR;
      const y = cy + Math.sin(a) * orbitR;
      triCtx.beginPath();
      triCtx.arc(x, y, ringR, 0, Math.PI * 2);
      triCtx.stroke();
    }
  }

  // Smooth 300ms vertical text transition (old text leaves up, new text enters from below)
  function setStatusTickerText(text) {
    if (!statusTicker || !text || text === state.lastTickerText) return;
    state.lastTickerText = text;
    const prev = statusTicker.querySelector('.ticker-item.current');
    if (prev) {
      prev.classList.remove('current');
      prev.classList.add('leave-above');
      setTimeout(() => prev.remove(), 320);
    }
    const next = document.createElement('span');
    next.className = 'ticker-item current enter-below';
    next.textContent = text;
    statusTicker.appendChild(next);
    void next.offsetWidth;
    next.classList.remove('enter-below');
  }

  function triggerUnreadWobble() {
    for (const el of [unreadBang, peekAlertBadge]) {
      if (!el) continue;
      el.classList.remove('wobble');
      void el.offsetWidth;
      el.classList.add('wobble');
    }
  }

  function renderTaskStatus() {
    if (!taskStatusBar) return;
    const enabled = state.settings.taskSyncEnabled !== false;
    const ts = state.snapshot?.taskState;
    if (!enabled || !ts || (!ts.isWorking && ts.unreadCount === 0)) {
      taskStatusBar.classList.add('hidden');
      taskStatusBar.classList.remove('has-unread');
      state.lastTickerText = '';
      updateEdgePeekClasses();
      return;
    }

    taskStatusBar.classList.remove('hidden');
    const showUnread = !ts.isWorking && ts.unreadCount > 0;
    taskStatusBar.classList.toggle('has-unread', showUnread);
    if (triRingCanvas) triRingCanvas.classList.toggle('hidden', !ts.isWorking);
    if (unreadBang) unreadBang.classList.toggle('hidden', !showUnread);

    if (activeCountPill) {
      if (ts.isWorking && ts.activeCount > 1) {
        activeCountPill.textContent = String(ts.activeCount);
        activeCountPill.classList.remove('hidden');
      } else {
        activeCountPill.classList.add('hidden');
      }
    }

    setStatusTickerText(ts.statusText || (showUnread ? '本轮任务已完成！' : '正在处理任务…'));
    taskStatusBar.title = showUnread
      ? `${ts.statusText}\n（点击确认消除未读提醒）`
      : ts.secondaryText
      ? `${ts.statusText}\n并行：${ts.secondaryText}`
      : ts.statusText;
    updateEdgePeekClasses();
  }

  async function clearUnreadIfAny() {
    const ts = state.snapshot?.taskState;
    if (ts && ts.unreadCount > 0) {
      state.pendingCelebrationAt = 0;
      const snap = await petAPI.acknowledgeCompletions();
      if (snap) {
        state.snapshot = snap;
        renderQuota();
      }
      return true;
    }
    return false;
  }

  // Main 60fps animation loop
  function tickAnimation(now) {
    let tx = 0;
    let ty = 0;
    let rot = 0;
    let sx = 1;
    let sy = 1;
    let pose = resolveBaseIdlePose();

    const elapsed = now - anim.startedAt;
    const p = anim.duration > 0 && anim.duration !== Infinity ? Math.min(1, elapsed / anim.duration) : 0;

    if (anim.mode !== 'idle' && anim.mode !== 'drag' && p >= 1) {
      anim.mode = 'idle';
      anim.pivotY = '94%';
      anim.nextIdleQuirkAt = now + 20000 + Math.random() * 15000;
      anim.nextWorkSyncAt = Math.max(anim.nextWorkSyncAt, now + 5000);
    }

    const ts = state.settings.taskSyncEnabled !== false ? state.snapshot?.taskState : null;
    if (ts && ts.isWorking) {
      renderTriRingSpinner(now);
    }

    // Play deferred completion celebration once safe boundary reached (Bailong rule!)
    if (anim.mode === 'idle' && state.pendingCelebrationAt > 0 && !isEdgeTucked()) {
      const waitAge = now - state.pendingCelebrationAt;
      state.pendingCelebrationAt = 0;
      if (waitAge < 90000) {
        startAction('wink', { silent: true });
      }
    }

    // Continuous silent companion work animation while Antigravity is actively working!
    if (
      anim.mode === 'idle' &&
      !state.expressionLock &&
      ts &&
      ts.isWorking &&
      !isEdgeTucked() &&
      now >= anim.nextWorkSyncAt
    ) {
      anim.nextWorkSyncAt = now + 12500 + Math.random() * 3500;
      if (ts.actionTag === 'editing' || ts.actionTag === 'command' || ts.actionTag === 'subagent') {
        startAction('magic', { silent: true });
      } else {
        startAction(state.sprites.wink && Math.random() < 0.5 ? 'wink' : 'pat', { silent: true });
      }
    }

    // Autonomous subtle idle quirk every ~25s when sitting quietly on desktop
    if (
      anim.mode === 'idle' &&
      !state.expressionLock &&
      (!ts || !ts.isWorking) &&
      !isEdgeTucked() &&
      pose === 'idle' &&
      now >= anim.nextIdleQuirkAt
    ) {
      anim.nextIdleQuirkAt = now + 24000 + Math.random() * 16000;
      if (state.sprites.wink && Math.random() < 0.6) {
        startAction('wink', { silent: true });
      } else if (state.sprites.pat) {
        startAction('pat', { silent: true });
      }
    }

    let usingHeadMesh = false;

    if (anim.mode === 'idle') {
      if (isEdgeTucked() && state.sprites.peek) {
        // Dedicated wall-clinging peek sprite: gentle curious breathing sway with zero cut-off feet!
        pose = 'peek';
        const breathe = Math.sin(now * 0.0022);
        ty = breathe * 2.0;
        rot = Math.sin(now * 0.0014) * 1.4;
      } else {
        // Multi-harmonic living breathing + gentle sway (not stiff!)
        const breathe = Math.sin(now * 0.0022);
        const sway = Math.sin(now * 0.0011);
        ty = breathe * 2.6 - 2.2;
        rot = sway * 1.15;
        sx = 1 + breathe * 0.008;
        sy = 1 - breathe * 0.009;
      }
    } else if (anim.mode === 'pat') {
      // Head-only gentle sway: body, hands, skirt & shoes stay stationary!
      pose = state.sprites.pat ? 'pat' : 'happy';
      const env = Math.sin(p * Math.PI);
      const wave = Math.sin(elapsed * 0.0085);
      const headAngleRad = (wave * 3.4 * Math.PI * env) / 180; // Gentle ±3.4° head-only rock
      const headDipNormY = Math.abs(wave) * 0.0032 * env;      // Subtle cozy 2px nod
      if (state.sprites.pat && renderHeadOnlySway(headAngleRad, headDipNormY)) {
        usingHeadMesh = true;
        // Keep subtle natural idle breathing on lower body without rocking body
        const breathe = Math.sin(now * 0.0022);
        ty = breathe * 1.4 - 1.2;
      } else {
        rot = wave * 2.5 * env;
      }
    } else if (anim.mode === 'tail') {
      // Startled cute vertical hop (surprised 'o' face) -> shy blush wiggle!
      if (p < 0.44) {
        const u = p / 0.44;
        const arc = Math.sin(u * Math.PI);
        pose = state.sprites.dangling ? 'dangling' : 'happy';
        ty = -24 * arc;
        sx = 1 - 0.05 * arc;
        sy = 1 + 0.06 * arc;
      } else {
        const u = (p - 0.44) / 0.56;
        const env = 1 - u;
        pose = state.sprites.pat ? 'pat' : 'wink';
        const shyWiggle = Math.sin(u * Math.PI * 4);
        tx = shyWiggle * 3.5 * env;
        rot = shyWiggle * 3.2 * env;
        ty = 3 * Math.sin(u * Math.PI) * env;
      }
    } else if (anim.mode === 'jump') {
      // 4-phase physical jump: Crouch -> Parabolic Airborne Cheer -> Landing -> Bounce
      if (p < 0.15) {
        // Phase 1: Anticipation crouch
        const u = p / 0.15;
        const e = Math.sin((u * Math.PI) / 2);
        pose = 'idle';
        ty = 7 * e;
        sx = 1 + 0.11 * e;
        sy = 1 - 0.11 * e;
      } else if (p < 0.66) {
        // Phase 2: Parabolic flight with arms raised cheering!
        const u = (p - 0.15) / 0.51;
        const arc = Math.sin(u * Math.PI); // 0 -> 1 -> 0
        pose = 'happy';
        ty = -32 * arc;
        rot = Math.sin(u * Math.PI * 2) * 5.5;
        sx = 1 - 0.05 * arc;
        sy = 1 + 0.06 * arc;
      } else if (p < 0.82) {
        // Phase 3: Soft knee-bend landing cushion
        const u = (p - 0.66) / 0.16;
        const cushion = Math.sin(u * Math.PI);
        pose = state.sprites.wink ? 'wink' : 'happy';
        if (u < 0.2 && anim.ripples.length === 0) addFloorRipple('rgba(167, 139, 250, 0.5)');
        ty = 5 * cushion;
        sx = 1 + 0.09 * cushion;
        sy = 1 - 0.09 * cushion;
      } else {
        // Phase 4: Cheerful settle
        const u = (p - 0.82) / 0.18;
        pose = 'happy';
        ty = -4 * Math.sin(u * Math.PI);
        rot = (1 - u) * 3;
      }
    } else if (anim.mode === 'wink') {
      // Lively side-step hop into Idol Wink + V-Sign pose!
      const dir = state.settings.flipped ? -1 : 1;
      if (p < 0.22) {
        // Hop sideways into pose
        const u = p / 0.22;
        pose = u > 0.35 && state.sprites.wink ? 'wink' : 'idle';
        tx = 12 * dir * u;
        ty = -15 * Math.sin(u * Math.PI);
        rot = 8 * dir * u;
      } else if (p < 0.76) {
        // Hold cute wink pose with subtle lively bounce
        const u = (p - 0.22) / 0.54;
        pose = state.sprites.wink ? 'wink' : 'happy';
        tx = 12 * dir;
        ty = -Math.abs(Math.sin(u * Math.PI * 2)) * 3.5;
        rot = (8 + Math.sin(u * Math.PI * 2) * 2.2) * dir;
      } else {
        // Hop lightly back to center
        const u = (p - 0.76) / 0.24;
        pose = u < 0.6 && state.sprites.wink ? 'wink' : 'idle';
        tx = 12 * dir * (1 - u);
        ty = -9 * Math.sin(u * Math.PI);
        rot = 8 * dir * (1 - u);
      }
    } else if (anim.mode === 'magic') {
      // Zero-gravity levitation summoning the Gemini 4-Point Star!
      pose = state.sprites.magic ? 'magic' : 'happy';
      const liftEnv =
        p < 0.22
          ? Math.sin(((p / 0.22) * Math.PI) / 2)
          : p > 0.78
          ? Math.cos((((p - 0.78) / 0.22) * Math.PI) / 2)
          : 1;
      const hoverBob = Math.sin(elapsed * 0.0055) * 4.5;
      ty = (-22 + hoverBob) * liftEnv;
      rot = Math.sin(elapsed * 0.0032) * 3.2 * liftEnv;
      sx = 1 + 0.02 * liftEnv;
      sy = 1 + 0.02 * liftEnv;
    } else if (anim.mode === 'tantrum') {
      // Rapid cute foot-stomping protest when rapid-poked!
      pose = state.sprites.low ? 'low' : 'idle';
      const env = Math.sin(p * Math.PI);
      const stomp = Math.sin(elapsed * 0.028);
      tx = stomp * 4.5 * env;
      ty = -Math.abs(stomp) * 9.5 * env;
      rot = stomp * 7.5 * env;
      sx = 1 + Math.abs(stomp) * 0.04 * env;
      sy = 1 - Math.abs(stomp) * 0.03 * env;
    } else if (anim.mode === 'drag') {
      // Damped pendulum physics while lifted by the cursor!
      pose = state.sprites.dangling ? 'dangling' : 'happy';
      anim.dragAngVel += -anim.dragAngle * 0.12;
      anim.dragAngVel *= 0.84;
      anim.dragAngle += anim.dragAngVel;
      const kick = Math.sin(now * 0.014) * 2.8; // Tiny mid-air leg kick wiggle!
      ty = -16 + Math.sin(now * 0.008) * 2.5;
      rot = Math.max(-28, Math.min(28, anim.dragAngle + kick));
      sx = 0.97;
      sy = 1.03;
    } else if (anim.mode === 'land') {
      // Drop from drag -> squishy landing -> happy rebound
      if (p < 0.35) {
        const u = p / 0.35;
        pose = state.sprites.wink ? 'wink' : 'happy';
        ty = -12 * (1 - u) + 5 * u;
        sx = 1 + 0.1 * u;
        sy = 1 - 0.1 * u;
      } else {
        const u = (p - 0.35) / 0.65;
        pose = 'happy';
        const bounce = Math.sin(u * Math.PI);
        ty = 5 * (1 - u) - 8 * bounce;
        sx = 1 + 0.1 * (1 - u) * (1 - bounce);
        sy = 1 - 0.1 * (1 - u) * (1 - bounce);
      }
    }

    setSpritePose(pose);
    if (usingHeadMesh) {
      petSprite.style.display = 'none';
      petMeshCanvas.style.display = 'block';
    } else {
      petMeshCanvas.style.display = 'none';
      petSprite.style.display = 'block';
    }

    spriteMover.style.transformOrigin = `50% ${anim.pivotY}`;
    spriteMover.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
      2
    )}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

    // Ground shadow dynamically shrinks & fades as she rises into the air (-ty)
    const heightOffGround = Math.max(0, -ty);
    const shadowScale = Math.max(0.45, Math.min(1.18, 1 - heightOffGround * 0.016 + (sx - 1) * 0.6));
    const shadowAlpha = Math.max(0.22, Math.min(1, 1 - heightOffGround * 0.018));
    groundShadow.style.transform = `translate3d(${(tx * 0.75).toFixed(1)}px, 0, 0) scaleX(${shadowScale.toFixed(
      3
    )})`;
    groundShadow.style.opacity = shadowAlpha.toFixed(2);

    renderFxCanvas(now, p, anim.mode, tx, ty);
    requestAnimationFrame(tickAnimation);
  }

  // =========================================================================
  // Quotes, Formatting & Quota Card UI
  // =========================================================================
  const QUOTES = {
    high: [
      '星光满格喵✨ 五小时额度很充裕，放心冲大项目吧！',
      '摸摸猫耳会撒娇，点点身体还会施展双子星魔法哦✦',
      '双子星能量满满！复杂任务交给 /boost 也没问题喵~',
      '试着按住把我拎起来晃一晃？会有物理摆锤反应喵~',
    ],
    mid: [
      '额度消耗过半咯，长对话记得适时 /compact 省上下文喵~',
      '不急不急，距离下一次五小时回血已经不远啦！',
      '喝口水歇一歇，本喵继续替你守着额度账本~',
    ],
    low: [
      '呜哇…额度快见底啦(>_<) 先省着点用等重置回血喵！',
      '猫粮（额度）告急警告！简单问题可以先切轻量模型哦~',
      '抱紧小星星瑟瑟发抖…撑到倒计时结束就满血复活啦！',
    ],
    night: [
      '夜深啦，窗外的星星都打盹了，早点休息喵💤',
      '熬夜写代码的铲屎官最辛苦啦，注意护眼哦✨',
    ],
  };

  function pickRandomQuote() {
    const snap = state.snapshot;
    const hour = new Date().getHours();
    if ((hour >= 23 || hour < 5) && Math.random() < 0.45) {
      return QUOTES.night[Math.floor(Math.random() * QUOTES.night.length)];
    }
    const minPct = snap
      ? Math.min(snap.fiveHour.remainingPct, snap.weekly.remainingPct)
      : 100;
    const pool = minPct <= 22 ? QUOTES.low : minPct <= 60 ? QUOTES.mid : QUOTES.high;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function formatDurationCompact(ms) {
    if (!ms || ms <= 0) return '即将重置';
    const totalMins = Math.ceil(ms / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    if (days > 0) return `${days}d${hours}h`;
    if (hours > 0) return `${hours}h${String(mins).padStart(2, '0')}m`;
    return `${mins}m`;
  }

  function formatTokensCompact(n) {
    const num = Number(n) || 0;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
    return String(num);
  }

  let rollRaf = null;
  function animateNumber(el, fromVal, toVal, suffix = '%') {
    if (rollRaf) cancelAnimationFrame(rollRaf);
    if (fromVal === null || Math.abs(toVal - fromVal) < 0.05) {
      el.textContent = `${toVal.toFixed(1)}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 520;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = fromVal + (toVal - fromVal) * eased;
      el.textContent = `${cur.toFixed(1)}${suffix}`;
      if (t < 1) rollRaf = requestAnimationFrame(tick);
      else el.textContent = `${toVal.toFixed(1)}${suffix}`;
    }
    rollRaf = requestAnimationFrame(tick);
  }

  function setHealthClass(el, pct) {
    el.classList.remove('health-good', 'health-warn', 'health-low');
    if (pct <= 22) el.classList.add('health-low');
    else if (pct <= 55) el.classList.add('health-warn');
    else el.classList.add('health-good');
  }

  function setBarHealth(el, pct) {
    el.classList.remove('warn', 'low');
    if (pct <= 22) el.classList.add('low');
    else if (pct <= 55) el.classList.add('warn');
  }

  function showCard(idx, withPop = false) {
    state.activeCardIdx = ((idx % cards.length) + cards.length) % cards.length;
    cards.forEach((c, i) => c.classList.toggle('active', i === state.activeCardIdx));
    if (state.activeCardIdx === 3 && anim.mode !== 'tantrum' && anim.mode !== 'tail') {
      quoteText.textContent = pickRandomQuote();
    }
    if (withPop) {
      bubbleWrap.classList.remove('pop-anim');
      void bubbleWrap.offsetWidth;
      bubbleWrap.classList.add('pop-anim');
    }
    updateBubbleVisibility();
  }

  function updateBubbleVisibility() {
    const hasTaskNotice =
      state.settings.taskSyncEnabled !== false &&
      state.snapshot?.taskState &&
      (state.snapshot.taskState.isWorking || state.snapshot.taskState.unreadCount > 0);
    const shouldShow =
      !isEdgeTucked() &&
      (state.settings.bubbleAlwaysVisible ||
        state.hoveringPetOrBubble ||
        Boolean(state.turnRevertTimer) ||
        Boolean(hasTaskNotice));
    bubbleWrap.classList.toggle('bubble-hidden', !shouldShow);
    updateEdgePeekClasses();
  }

  function renderQuota() {
    const snap = state.snapshot;
    if (!snap) return;

    const primaryIs5h = state.settings.primaryMetric !== 'weekly';
    const primary = primaryIs5h ? snap.fiveHour : snap.weekly;
    const secondary = primaryIs5h ? snap.weekly : snap.fiveHour;

    mainLabel.textContent = primaryIs5h ? '5小时剩余额度：' : '本周剩余额度：';
    mainReset.textContent = `↻ ${formatDurationCompact(primary.resetInMs)}`;
    setHealthClass(mainHero, primary.remainingPct);
    animateNumber(mainHero, state.displayedMainPct, primary.remainingPct, '%');
    state.displayedMainPct = primary.remainingPct;

    const secPrefix = primaryIs5h ? '周剩余' : '5h剩余';
    mainPill.textContent = `${secPrefix} ${secondary.remainingPct.toFixed(
      1
    )}% · ↻${formatDurationCompact(secondary.resetInMs)}`;

    if (snap.latestTurn) {
      const t = snap.latestTurn;
      turnHero.textContent = `-${t.fiveHourCostPct.toFixed(2)}%`;
      turnPill.textContent = `本轮 ${formatTokensCompact(
        t.totalTokens
      )} tok · 5h余 ${snap.fiveHour.remainingPct.toFixed(1)}%`;
    } else {
      turnHero.textContent = '-0.00%';
      turnPill.textContent = `5h余 ${snap.fiveHour.remainingPct.toFixed(
        1
      )}% · 周余 ${snap.weekly.remainingPct.toFixed(1)}%`;
    }

    bar5h.style.width = `${snap.fiveHour.remainingPct}%`;
    bar5hVal.textContent = `${snap.fiveHour.remainingPct.toFixed(0)}%`;
    setBarHealth(bar5h, snap.fiveHour.remainingPct);

    barWeek.style.width = `${snap.weekly.remainingPct}%`;
    barWeekVal.textContent = `${snap.weekly.remainingPct.toFixed(0)}%`;
    setBarHealth(barWeek, snap.weekly.remainingPct);

    const runwayText =
      snap.runwayMinutes && snap.runwayMinutes < 300
        ? `⚡续航 ~${formatDurationCompact(snap.runwayMinutes * 60000)}`
        : `今日 ${formatTokensCompact(snap.today.tokens)} tok`;
    barsFooter.textContent = `${runwayText} · ${snap.activeModel}`;
    renderTaskStatus();
    updateBubbleVisibility();
  }

  function applySettings(newSettings, newSprites) {
    if (newSprites) {
      state.sprites = newSprites;
      preloadSprites(newSprites);
    }
    if (newSettings) {
      const prevEdge = state.settings.dockedEdge;
      state.settings = { ...state.settings, ...newSettings };
      if (state.settings.dockedEdge !== prevEdge) {
        state.peekExpanded = false;
        if (state.peekRetractTimer) {
          clearTimeout(state.peekRetractTimer);
          state.peekRetractTimer = null;
        }
      }
    }
    const scale = Math.max(0.6, Math.min(2.2, Number(state.settings.scale) || 1.0));
    document.documentElement.style.zoom = String(scale);
    petRoot.style.opacity = String(Math.max(0.25, Math.min(1, Number(state.settings.opacity) || 1)));
    petRoot.classList.toggle('flipped', Boolean(state.settings.flipped));

    updateEdgePeekClasses();
    updateBubbleVisibility();
    renderQuota();
  }

  function spawnParticles(
    symbols = ['✦', '✧', '★', '♡'],
    colors = ['#a78bfa', '#f472b6', '#fbbf24', '#60a5fa'],
    count = 6,
    baseY = 55
  ) {
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'star-particle';
      span.textContent = symbols[i % symbols.length];
      span.style.color = colors[i % colors.length];
      span.style.left = `${95 + (Math.random() - 0.5) * 84}px`;
      span.style.top = `${baseY + (Math.random() - 0.5) * 45}px`;
      span.style.setProperty('--tx', `${(Math.random() - 0.5) * 95}px`);
      span.style.setProperty('--ty', `${-38 - Math.random() * 58}px`);
      span.style.setProperty('--rot', `${(Math.random() - 0.5) * 110}deg`);
      particleLayer.appendChild(span);
      setTimeout(() => span.remove(), 940);
    }
  }

  // 5-Zone Anatomical Body-Part Interactive System!
  function handleCharacterClick(clientX, clientY) {
    const now = performance.now();
    state.recentClicks = state.recentClicks.filter((t) => now - t < 2100);
    state.recentClicks.push(now);

    // 4+ rapid clicks anywhere triggers dizzy protest stomp!
    if (state.recentClicks.length >= 4) {
      state.recentClicks = [];
      startAction('tantrum');
      petAPI.refreshQuota();
      return;
    }

    const rect = getActivePetElement().getBoundingClientRect();
    const relX = rect.width > 0 ? (clientX - rect.left) / rect.width : 0.5;
    const relY = rect.height > 0 ? (clientY - rect.top) / rect.height : 0.5;
    // Normalize X to character's unflipped anatomy (tail is on charX > 0.68)
    const charX = state.settings.flipped ? 1 - relX : relX;

    if (relY < 0.28) {
      // Zone 1: Top of Head / Cat Ears / Ahoge -> Blissful Head-Pat (head-only gentle sway!)
      startAction('pat');
    } else if (relY < 0.48) {
      // Zone 2: Face / Heterochromia Eyes / Gemini Star Hairpin -> Playful Wink & V-Sign!
      startAction('wink');
    } else if (charX > 0.68 && relY < 0.86) {
      // Zone 3: Fluffy Curved Cat Tail -> Startled Shy Tail-Poke Hop!
      startAction('tail');
    } else if (relY < 0.73) {
      // Zone 4: Chest Star Crystal / Torso / Arms -> Levitating Gemini Star Magic!
      startAction('magic');
    } else {
      // Zone 5: Legs / Slouch Socks / Platform Shoes -> High Parabolic Cheer Jump!
      startAction('jump');
    }
    clearUnreadIfAny();
    petAPI.refreshQuota();
  }

  // Pixel-accurate mouse pass-through hit testing + cursor head-rubbing detection!
  let lastIgnoring = true;
  function setIgnore(ignore) {
    if (ignore !== lastIgnoring) {
      lastIgnoring = ignore;
      petAPI.setIgnoreMouseEvents(ignore, { forward: true });
    }
  }

  function getActivePetElement() {
    return petMeshCanvas.style.display === 'block' ? petMeshCanvas : petSprite;
  }

  function getSpriteHitInfo(clientX, clientY) {
    const activeEl = getActivePetElement();
    const rect = activeEl.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return { hit: false, relX: 0, relY: 0 };
    }
    let relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    // When tucked in rotated Edge-Peek mode, bounding box of peeking head triggers smooth pop-out reliably!
    if (isEdgeTucked() || !hitCanvasReady) return { hit: true, relX, relY };

    const sampleX = state.settings.flipped ? 1 - relX : relX;
    const px = Math.min(hitCanvas.width - 1, Math.max(0, Math.floor(sampleX * hitCanvas.width)));
    const py = Math.min(hitCanvas.height - 1, Math.max(0, Math.floor(relY * hitCanvas.height)));
    try {
      const alpha = hitCtx.getImageData(px, py, 1, 1).data[3];
      return { hit: alpha > 18, relX, relY };
    } catch (_) {
      return { hit: true, relX, relY };
    }
  }

  function isPointInElement(el, clientX, clientY) {
    if (!el || el.classList.contains('hidden')) return false;
    const r = el.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }

  function isPointOverBubble(clientX, clientY) {
    if (isPointInElement(peekQuotaWrap, clientX, clientY)) return true;
    if (isPointInElement(peekAlertBadge, clientX, clientY)) return true;
    if (bubbleWrap.classList.contains('bubble-hidden')) return false;
    if (isPointInElement(taskStatusBar, clientX, clientY)) return true;
    return isPointInElement(thoughtBubble, clientX, clientY);
  }

  function checkHeadRubGesture(clientX, hitInfo) {
    if (!hitInfo.hit || hitInfo.relY > 0.36 || anim.mode === 'pat' || anim.mode === 'drag') {
      return;
    }
    const now = performance.now();
    const rub = state.headRubState;
    if (now - rub.lastTs > 900) {
      rub.reversals = 0;
      rub.dir = 0;
      rub.lastX = clientX;
    }
    const dx = clientX - (rub.lastX ?? clientX);
    if (Math.abs(dx) > 9) {
      const newDir = dx > 0 ? 1 : -1;
      if (rub.dir !== 0 && newDir !== rub.dir) {
        rub.reversals += 1;
        if (rub.reversals >= 3) {
          rub.reversals = 0;
          startAction('pat');
        }
      }
      rub.dir = newDir;
      rub.lastX = clientX;
      rub.lastTs = now;
    }
  }

  // Dragging & Click handling on Sprite
  let dragState = null;

  window.addEventListener('mousemove', (e) => {
    if (dragState) {
      const dx = e.screenX - dragState.lastScreenX;
      const dy = e.screenY - dragState.lastScreenY;
      dragState.totalDist += Math.hypot(dx, dy);
      if (dragState.totalDist > 5 && !state.settings.lockedPosition) {
        if (!dragState.moved) {
          dragState.moved = true;
          startAction('drag');
        }
        // Feed horizontal velocity into pendulum swing!
        anim.dragAngVel += Math.max(-12, Math.min(12, -dx * 0.42));
        petAPI.moveWindowBy(dx, dy);
      }
      dragState.lastScreenX = e.screenX;
      dragState.lastScreenY = e.screenY;
      return;
    }

    const overBubble = isPointOverBubble(e.clientX, e.clientY);
    const spriteHit = getSpriteHitInfo(e.clientX, e.clientY);
    const interactive = overBubble || spriteHit.hit;

    if (spriteHit.hit && !isEdgeTucked()) {
      checkHeadRubGesture(e.clientX, spriteHit);
    }

    // Smooth debounced Edge-Peek pop-out & retract (zero hover-flicker!)
    if (state.settings.dockedEdge) {
      if (interactive) {
        if (state.peekRetractTimer) {
          clearTimeout(state.peekRetractTimer);
          state.peekRetractTimer = null;
        }
        if (!state.peekExpanded) {
          state.peekExpanded = true;
          updateBubbleVisibility();
        }
      } else if (state.peekExpanded && !state.peekRetractTimer) {
        state.peekRetractTimer = setTimeout(() => {
          state.peekRetractTimer = null;
          if (!state.hoveringPetOrBubble && !dragState) {
            state.peekExpanded = false;
            updateBubbleVisibility();
          }
        }, 620);
      }
    }

    if (interactive !== state.hoveringPetOrBubble) {
      state.hoveringPetOrBubble = interactive;
      updateBubbleVisibility();
    }
    setIgnore(!interactive);
  });

  spriteMover.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const hitInfo = getSpriteHitInfo(e.clientX, e.clientY);
    if (!hitInfo.hit) return;
    dragState = {
      lastScreenX: e.screenX,
      lastScreenY: e.screenY,
      startClientX: e.clientX,
      startClientY: e.clientY,
      totalDist: 0,
      moved: false,
    };
  });

  window.addEventListener('mouseup', async (e) => {
    if (!dragState) return;
    const wasMoved = dragState.moved;
    const clickX = dragState.startClientX;
    const clickY = dragState.startClientY;
    dragState = null;
    if (wasMoved) {
      startAction('land');
      await petAPI.finishDrag();
    } else if (e.button === 0) {
      handleCharacterClick(clickX, clickY);
    }
  });

  thoughtBubble.addEventListener('click', (e) => {
    if (e.target.closest('.mini-btn')) return;
    if (state.turnRevertTimer) {
      clearTimeout(state.turnRevertTimer);
      state.turnRevertTimer = null;
    }
    clearUnreadIfAny();
    playActionSound('bubble');
    showCard(state.activeCardIdx + 1, false);
  });

  if (taskStatusBar) {
    taskStatusBar.addEventListener('click', async (e) => {
      e.stopPropagation();
      const cleared = await clearUnreadIfAny();
      if (cleared) {
        playActionSound('bubble');
        spawnParticles(['✦', '✧', '♡'], ['#fbbf24', '#a78bfa', '#f472b6'], 5, 42);
      } else {
        playActionSound('bubble');
        showCard(state.activeCardIdx + 1, false);
      }
    });
  }

  if (peekQuotaWrap) {
    peekQuotaWrap.addEventListener('click', async (e) => {
      e.stopPropagation();
      state.peekExpanded = true;
      await clearUnreadIfAny();
      playActionSound('bubble');
      startAction('wink');
      updateBubbleVisibility();
    });
  }

  if (peekAlertBadge) {
    peekAlertBadge.addEventListener('click', async (e) => {
      e.stopPropagation();
      state.peekExpanded = true;
      await clearUnreadIfAny();
      playActionSound('bubble');
      startAction('wink');
      updateBubbleVisibility();
    });
  }

  btnRefresh.addEventListener('click', async (e) => {
    e.stopPropagation();
    startAction('magic', { silent: false });
    const snap = await petAPI.refreshQuota();
    if (snap) {
      state.snapshot = snap;
      renderQuota();
    }
  });

  btnSettings.addEventListener('click', (e) => {
    e.stopPropagation();
    petAPI.openSettingsWindow();
  });

  window.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    petAPI.showContextMenu();
  });

  setInterval(() => {
    if (state.snapshot) {
      const now = Date.now();
      state.snapshot.fiveHour.resetInMs = Math.max(0, state.snapshot.fiveHour.resetAt - now);
      state.snapshot.weekly.resetInMs = Math.max(0, state.snapshot.weekly.resetAt - now);
      renderQuota();
    }
  }, 20000);

  // IPC Subscriptions
  petAPI.onQuotaUpdated((snap) => {
    state.snapshot = snap;
    renderQuota();
  });

  petAPI.onTurnUsage(({ snapshot }) => {
    state.snapshot = snapshot;
    renderQuota();
    if (!state.settings.showTurnBubble || state.fullscreenYielding) return;

    const isWorking = Boolean(snapshot.taskState?.isWorking);
    const isLow = Math.min(snapshot.fiveHour.remainingPct, snapshot.weekly.remainingPct) <= 20;
    if (anim.mode === 'idle' && !isEdgeTucked()) {
      // Automatic work reactions stay silent per Bailong rule; only low-quota warning or manual actions chime!
      startAction(isLow ? 'tantrum' : 'magic', { silent: isWorking && !isLow });
    }

    showCard(1, true);
    if (state.turnRevertTimer) clearTimeout(state.turnRevertTimer);
    const secs = Number(state.settings.turnBubbleSeconds) || 10;
    if (secs > 0) {
      state.turnRevertTimer = setTimeout(() => {
        state.turnRevertTimer = null;
        showCard(0, false);
        updateBubbleVisibility();
      }, secs * 1000);
    }
  });

  petAPI.onTaskCompleted(({ completion, snapshot, fullscreenYielding }) => {
    if (snapshot) {
      state.snapshot = snapshot;
      renderQuota();
    }
    if (state.settings.taskSyncEnabled === false) return;

    triggerUnreadWobble();
    // Respect fullscreen smart yield: never play loud audio or force popups while user watches fullscreen video/PPT!
    if (fullscreenYielding || state.fullscreenYielding) {
      state.pendingCelebrationAt = performance.now();
      return;
    }

    playActionSound('complete');
    if (anim.mode === 'idle' && !isEdgeTucked()) {
      startAction(completion?.kind === 'question' ? 'wink' : 'jump', { silent: true });
    } else {
      state.pendingCelebrationAt = performance.now();
    }
  });

  petAPI.onFullscreenYieldChanged((yielding) => {
    state.fullscreenYielding = Boolean(yielding);
    if (!yielding && state.snapshot?.taskState?.unreadCount > 0) {
      triggerUnreadWobble();
    }
  });

  petAPI.onSettingsUpdated(({ settings, sprites }) => {
    applySettings(settings, sprites);
  });

  petAPI.onTriggerAction((action) => {
    if (action === 'poke') {
      startAction('jump');
    } else if (action === 'cycle-bubble') {
      playActionSound('bubble');
      showCard(state.activeCardIdx + 1, true);
    } else if (typeof action === 'string' && action.startsWith('act:')) {
      const actName = action.slice(4);
      startAction(actName);
    } else if (typeof action === 'string' && action.startsWith('expr:')) {
      const mode = action.slice(5);
      state.expressionLock = mode === 'auto' ? null : mode;
      anim.mode = 'idle';
      spawnParticles(['✦', '✧'], ['#a78bfa', '#fbbf24'], 4, 55);
    }
  });

  // Boot
  petAPI.getInitialState().then(({ settings, sprites, snapshot }) => {
    state.snapshot = snapshot;
    applySettings(settings, sprites);
    syncHitCanvas();
    requestAnimationFrame(tickAnimation);
  });
})();
