import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const SPRITES = window.__GEMINI_SPRITES__ || {};

const state = {
  snapshot: null,
  cardIdx: 0,
  exprMode: 'auto',
  primaryMetric: 'fiveHour',
  soundOn: true,
  lastNotifiedTurnTs: 0,
  lastUnreadTs: 0,
  lastTickerText: '',
  nextWorkSyncAt: 0,
  actionCycleIdx: 0,
  recentClicks: [],
};

const QUOTES = [
  '星光满格喵✨ 摸摸头顶会撒娇，点身体还有欢呼跳与星光魔法哦！',
  '异色瞳帮你盯紧额度啦，今天想写什么神仙代码？',
  '长对话记得适时 /compact 压缩上下文，更省额度喵~',
  '点击下方「🪟 弹出桌面悬浮窗」，按住拎起我还能荡秋千喵✦',
];

let audioCtx = null;
function playActionSound(type = 'jump') {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const tone = (f1, f2, delay, dur, wave = 'sine', gMult = 1) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(f1, now + delay);
      if (f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.exponentialRampToValueAtTime(0.11 * gMult, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.01);
    };
    if (type === 'pat') {
      tone(523.25, 587.33, 0, 0.16);
      tone(659.25, 783.99, 0.11, 0.22);
    } else if (type === 'jump') {
      tone(380, 760, 0.05, 0.16);
      tone(880, 1174.66, 0.16, 0.18, 'triangle', 0.8);
    } else if (type === 'wink') {
      [659.25, 880, 1318.5].forEach((f, i) => tone(f, f * 1.02, i * 0.05, 0.15));
    } else if (type === 'magic') {
      [587.33, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, f, i * 0.065, 0.32, 'sine', 0.75));
    } else if (type === 'tantrum') {
      [620, 520, 660, 500].forEach((f, i) => tone(f, f * 0.92, i * 0.065, 0.09, 'triangle', 0.85));
    } else if (type === 'complete') {
      tone(587.33, 587.33, 0, 0.14, 'sine', 0.7);
      tone(783.99, 783.99, 0.11, 0.16, 'sine', 0.75);
      tone(1174.66, 1174.66, 0.22, 0.26, 'sine', 0.8);
    } else {
      tone(520, 760, 0, 0.1, 'triangle');
    }
  } catch (_) {}
}

function fmtDur(ms) {
  if (!ms || ms <= 0) return '即将重置';
  const m = Math.ceil(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const min = m % 60;
  if (d > 0) return `${d}d${h}h`;
  if (h > 0) return `${h}h${String(min).padStart(2, '0')}m`;
  return `${min}m`;
}

function fmtTok(n) {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return String(v);
}

function spawnParticles(syms = ['✦', '✧', '★', '♡'], cols = ['#a78bfa', '#f472b6', '#fbbf24', '#60a5fa'], count = 6) {
  const layer = document.getElementById('particles');
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'star-p';
    s.textContent = syms[i % syms.length];
    s.style.color = cols[i % cols.length];
    s.style.left = `${80 + (Math.random() - 0.5) * 68}px`;
    s.style.top = `${48 + (Math.random() - 0.5) * 40}px`;
    s.style.setProperty('--tx', `${(Math.random() - 0.5) * 85}px`);
    s.style.setProperty('--ty', `${-35 - Math.random() * 50}px`);
    s.style.setProperty('--rot', `${(Math.random() - 0.5) * 95}deg`);
    layer.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

// WebGL Head-Only Gentle Sway Mesh for Side-Pane 'pat' mode
const MESH_COLS = 16;
const MESH_ROWS = 24;
let gl = null, glProg = null, glPosBuf = null, glIdxBuf = null, glTex = null, glReady = false, glIdxCnt = 0;
const meshPos = new Float32Array((MESH_COLS + 1) * (MESH_ROWS + 1) * 2);

function initSidePaneHeadMesh() {
  const cvs = document.getElementById('pet-mesh-canvas');
  if (!cvs || !SPRITES.pat) return;
  const img = new Image();
  img.onload = () => {
    gl = cvs.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return;
    cvs.width = img.naturalWidth;
    cvs.height = img.naturalHeight;
    gl.viewport(0, 0, img.naturalWidth, img.naturalHeight);
    const compile = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    glProg = gl.createProgram();
    gl.attachShader(glProg, compile(gl.VERTEX_SHADER, 'attribute vec2 a_pos,a_uv;varying vec2 v_uv;void main(){gl_Position=vec4(a_pos.x*2.0-1.0,1.0-a_pos.y*2.0,0.0,1.0);v_uv=a_uv;}'));
    gl.attachShader(glProg, compile(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v_uv;uniform sampler2D u_tex;void main(){gl_FragColor=texture2D(u_tex,v_uv);}'));
    gl.linkProgram(glProg);
    gl.useProgram(glProg);

    const uvs = new Float32Array((MESH_COLS + 1) * (MESH_ROWS + 1) * 2);
    let p = 0;
    for (let r = 0; r <= MESH_ROWS; r++) for (let c = 0; c <= MESH_COLS; c++) { uvs[p++] = c / MESH_COLS; uvs[p++] = r / MESH_ROWS; }
    const idx = [];
    for (let r = 0; r < MESH_ROWS; r++) for (let c = 0; c < MESH_COLS; c++) {
      const i0 = r * (MESH_COLS + 1) + c, i1 = i0 + 1, i2 = i0 + (MESH_COLS + 1), i3 = i2 + 1;
      idx.push(i0, i2, i1, i1, i2, i3);
    }
    glIdxCnt = idx.length;
    glPosBuf = gl.createBuffer();
    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(glProg, 'a_uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    glIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    glTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, glTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLIED_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    glReady = true;
  };
  img.src = SPRITES.pat;
}

function renderSidePaneHeadSway(angleRad, dipY) {
  const cvs = document.getElementById('pet-mesh-canvas');
  if (!glReady || !gl || !cvs) return false;
  const aspect = cvs.width / cvs.height;
  let ptr = 0;
  for (let r = 0; r <= MESH_ROWS; r++) {
    const v = r / MESH_ROWS;
    for (let c = 0; c <= MESH_COLS; c++) {
      const u = c / MESH_COLS;
      let w = 0;
      if (v <= 0.415) w = 1;
      else {
        const sf = Math.min(1, Math.max(0, (Math.abs(u - 0.5) - 0.14) / 0.16));
        const endV = 0.485 + sf * 0.105;
        if (v < endV) { const t = (v - 0.415) / (endV - 0.415); w = 1 - (3 * t * t - 2 * t * t * t); }
      }
      if (w <= 0.0001) { meshPos[ptr++] = u; meshPos[ptr++] = v; }
      else {
        const a = angleRad * w, ca = Math.cos(a), sa = Math.sin(a);
        const dx = (u - 0.5) * aspect, dy = v - 0.465;
        meshPos[ptr++] = 0.5 + (dx * ca - dy * sa) / aspect;
        meshPos[ptr++] = 0.465 + (dx * sa + dy * ca) + dipY * w;
      }
    }
  }
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(glProg);
  gl.bindBuffer(gl.ARRAY_BUFFER, glPosBuf);
  gl.bufferData(gl.ARRAY_BUFFER, meshPos, gl.DYNAMIC_DRAW);
  const aPos = gl.getAttribLocation(glProg, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, glTex);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glIdxBuf);
  gl.drawElements(gl.TRIANGLES, glIdxCnt, gl.UNSIGNED_SHORT, 0);
  return true;
}

// 60fps Choreographed Animation Loop for Side-Pane Pet
const anim = {
  mode: 'idle',
  startedAt: performance.now(),
  duration: 0,
};

function startAction(mode, opts = {}) {
  anim.mode = mode;
  anim.startedAt = performance.now();
  if (mode === 'pat') {
    anim.duration = 1900;
    if (!opts.silent) playActionSound('pat');
    spawnParticles(['♡', '✦', '♪'], ['#f472b6', '#c084fc', '#fbbf24'], 6);
  } else if (mode === 'jump') {
    anim.duration = 1450;
    if (!opts.silent) playActionSound('jump');
    spawnParticles(['✦', '★', '✧'], ['#818cf8', '#f472b6', '#fbbf24'], 7);
  } else if (mode === 'wink') {
    anim.duration = 1600;
    if (!opts.silent) playActionSound('wink');
    spawnParticles(['✧', '✦', '♡'], ['#fbbf24', '#a78bfa', '#f472b6'], 7);
  } else if (mode === 'magic') {
    anim.duration = 2200;
    if (!opts.silent) playActionSound('magic');
    spawnParticles(['✦', '✧', '⋆'], ['#c084fc', '#fcd34d', '#93c5fd'], 8);
  } else if (mode === 'tantrum') {
    anim.duration = 1700;
    if (!opts.silent) playActionSound('tantrum');
    spawnParticles(['💢', '💫', '✦'], ['#f87171', '#fbbf24', '#a78bfa'], 5);
  } else if (mode === 'tail') {
    anim.duration = 1250;
    if (!opts.silent) playActionSound('jump');
    spawnParticles(['!', '♡', '✦'], ['#fb7185', '#f472b6', '#c084fc'], 6);
    document.getElementById('quote-txt').textContent = '呀！尾巴超敏感的，不许偷摸尾巴喵 >///<';
    showCard(3);
  }
}

function renderSideTriRing(now) {
  const cvs = document.getElementById('tri-cvs');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  const cx = cvs.width / 2, cy = cvs.height / 2;
  const rot = ((now % 3600) / 3600) * Math.PI * 2;
  const breathe = 0.5 - 0.5 * Math.cos(((now % 2400) / 2400) * Math.PI * 2);
  const orbitR = 4.6 + breathe * 2.8;
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const a = rot + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * orbitR, cy + Math.sin(a) * orbitR, 3.8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function setSideTicker(text) {
  const wrap = document.getElementById('t-ticker');
  if (!wrap || !text || text === state.lastTickerText) return;
  state.lastTickerText = text;
  const prev = wrap.querySelector('.t-item.cur');
  if (prev) {
    prev.classList.remove('cur');
    prev.classList.add('leave');
    setTimeout(() => prev.remove(), 300);
  }
  const sp = document.createElement('span');
  sp.className = 't-item cur enter';
  sp.textContent = text;
  wrap.appendChild(sp);
  void sp.offsetWidth;
  sp.classList.remove('enter');
}

function resolveBasePose() {
  if (state.exprMode !== 'auto') return state.exprMode;
  if (state.snapshot) {
    const minP = Math.min(state.snapshot.fiveHour.remainingPct, state.snapshot.weekly.remainingPct);
    if (minP <= 20) return 'low';
  }
  return 'idle';
}

function tickSidePaneAnim(now) {
  const mover = document.getElementById('sprite-mover');
  const img = document.getElementById('pet-img');
  const shadow = document.getElementById('pet-shadow');
  const elapsed = now - anim.startedAt;
  const p = anim.duration > 0 ? Math.min(1, elapsed / anim.duration) : 0;
  if (anim.mode !== 'idle' && p >= 1) {
    anim.mode = 'idle';
    state.nextWorkSyncAt = Math.max(state.nextWorkSyncAt, now + 5000);
  }

  const ts = state.snapshot?.taskState;
  if (ts && ts.isWorking) {
    renderSideTriRing(now);
    if (anim.mode === 'idle' && state.exprMode === 'auto' && now >= state.nextWorkSyncAt) {
      state.nextWorkSyncAt = now + 13000 + Math.random() * 3000;
      const tag = ts.actionTag;
      startAction(tag === 'editing' || tag === 'command' || tag === 'subagent' ? 'magic' : 'pat', { silent: true });
    }
  }

  let tx = 0, ty = 0, rot = 0, sx = 1, sy = 1;
  let pose = resolveBasePose();
  let useMesh = false;
  const meshCvs = document.getElementById('pet-mesh-canvas');

  if (anim.mode === 'idle') {
    const b = Math.sin(now * 0.0022);
    ty = b * 2.4 - 2;
    rot = Math.sin(now * 0.0011) * 1.1;
    sx = 1 + b * 0.008;
    sy = 1 - b * 0.009;
  } else if (anim.mode === 'pat') {
    pose = SPRITES.pat ? 'pat' : 'happy';
    const env = Math.sin(p * Math.PI);
    const w = Math.sin(elapsed * 0.0085);
    if (SPRITES.pat && renderSidePaneHeadSway((w * 3.4 * Math.PI * env) / 180, Math.abs(w) * 0.0032 * env)) {
      useMesh = true;
      ty = Math.sin(now * 0.0022) * 1.2 - 1;
    } else {
      rot = w * 2.5 * env;
    }
  } else if (anim.mode === 'tail') {
    if (p < 0.44) {
      const arc = Math.sin((p / 0.44) * Math.PI);
      pose = SPRITES.dangling ? 'dangling' : 'happy';
      ty = -20 * arc;
    } else {
      const u = (p - 0.44) / 0.56;
      pose = SPRITES.pat ? 'pat' : 'wink';
      tx = Math.sin(u * Math.PI * 4) * 3 * (1 - u);
    }
  } else if (anim.mode === 'jump') {
    if (p < 0.15) {
      const e = Math.sin(((p / 0.15) * Math.PI) / 2);
      ty = 6 * e; sx = 1 + 0.1 * e; sy = 1 - 0.1 * e;
    } else if (p < 0.68) {
      const u = (p - 0.15) / 0.53;
      const arc = Math.sin(u * Math.PI);
      pose = 'happy';
      ty = -26 * arc;
      rot = Math.sin(u * Math.PI * 2) * 5;
    } else {
      const u = (p - 0.68) / 0.32;
      pose = SPRITES.wink ? 'wink' : 'happy';
      ty = 4 * Math.sin(u * Math.PI);
    }
  } else if (anim.mode === 'wink') {
    pose = SPRITES.wink ? 'wink' : 'happy';
    const env = Math.sin(p * Math.PI);
    tx = -10 * env;
    ty = -Math.abs(Math.sin(p * Math.PI * 2)) * 8 * env;
    rot = -7.5 * env;
  } else if (anim.mode === 'magic') {
    pose = SPRITES.magic ? 'magic' : 'happy';
    const env = Math.sin(p * Math.PI);
    ty = (-18 + Math.sin(elapsed * 0.006) * 4) * env;
    rot = Math.sin(elapsed * 0.003) * 3 * env;
  } else if (anim.mode === 'tantrum') {
    pose = 'low';
    const env = Math.sin(p * Math.PI);
    const w = Math.sin(elapsed * 0.028);
    tx = w * 4 * env;
    ty = -Math.abs(w) * 8 * env;
    rot = w * 7 * env;
  }

  const targetSrc = SPRITES[pose] || SPRITES.idle;
  if (targetSrc && img.src !== targetSrc) img.src = targetSrc;
  if (meshCvs) {
    img.style.display = useMesh ? 'none' : 'block';
    meshCvs.style.display = useMesh ? 'block' : 'none';
  }

  mover.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  if (shadow) {
    const h = Math.max(0, -ty);
    shadow.style.transform = `translateX(${(tx * 0.7).toFixed(1)}px) scaleX(${Math.max(0.5, 1 - h * 0.016).toFixed(2)})`;
    shadow.style.opacity = String(Math.max(0.25, 1 - h * 0.02).toFixed(2));
  }
  requestAnimationFrame(tickSidePaneAnim);
}

function showCard(idx) {
  state.cardIdx = ((idx % 4) + 4) % 4;
  for (let i = 0; i < 4; i++) {
    document.getElementById(`card-${i}`).classList.toggle('active', i === state.cardIdx);
  }
  if (state.cardIdx === 3) {
    document.getElementById('quote-txt').textContent =
      QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }
}

function render(snap) {
  if (!snap) return;
  const prevTurnTs = state.lastNotifiedTurnTs;
  state.snapshot = snap;

  const p5 = snap.fiveHour;
  const pw = snap.weekly;
  const primary = state.primaryMetric === 'weekly' ? pw : p5;
  const secondary = state.primaryMetric === 'weekly' ? p5 : pw;

  document.getElementById('c0-label').textContent =
    state.primaryMetric === 'weekly' ? '本周剩余额度：' : '5小时剩余额度：';
  document.getElementById('c0-reset').textContent = `↻ ${fmtDur(primary.resetInMs)}`;

  const hero = document.getElementById('c0-hero');
  hero.textContent = `${primary.remainingPct.toFixed(1)}%`;
  hero.className =
    'hero-num ' + (primary.remainingPct <= 20 ? 'low' : primary.remainingPct <= 55 ? 'warn' : 'good');

  document.getElementById('c0-pill').textContent = `${
    state.primaryMetric === 'weekly' ? '5h剩余' : '周剩余'
  } ${secondary.remainingPct.toFixed(1)}% · ↻${fmtDur(secondary.resetInMs)}`;

  if (snap.latestTurn) {
    document.getElementById('c1-hero').textContent = `-${snap.latestTurn.fiveHourCostPct.toFixed(2)}%`;
    document.getElementById('c1-pill').textContent = `本轮 ${fmtTok(
      snap.latestTurn.totalTokens
    )} tok · 5h余 ${p5.remainingPct.toFixed(1)}%`;

    if (prevTurnTs > 0 && snap.latestTurn.updatedAt > prevTurnTs) {
      showCard(1);
      if (anim.mode === 'idle') startAction('magic', { silent: Boolean(snap.taskState?.isWorking) });
      setTimeout(() => {
        if (state.cardIdx === 1) showCard(0);
      }, 9000);
    }
    state.lastNotifiedTurnTs = snap.latestTurn.updatedAt;
  }

  // Render Task Status Pill & Unread Completion Badge
  const pill = document.getElementById('task-pill');
  const triCvs = document.getElementById('tri-cvs');
  const bang = document.getElementById('bang-dot');
  const ts = snap.taskState;
  if (pill) {
    if (!ts || (!ts.isWorking && ts.unreadCount === 0)) {
      pill.classList.add('hidden');
      pill.classList.remove('unread');
      state.lastTickerText = '';
    } else {
      pill.classList.remove('hidden');
      const isUnread = !ts.isWorking && ts.unreadCount > 0;
      pill.classList.toggle('unread', isUnread);
      if (triCvs) triCvs.classList.toggle('hidden', !ts.isWorking);
      if (bang) bang.classList.toggle('hidden', !isUnread);
      setSideTicker(ts.statusText || (isUnread ? '本轮任务已完成！' : '处理任务中…'));

      if (isUnread && ts.latestUnread && ts.latestUnread.completedAt > state.lastUnreadTs) {
        if (state.lastUnreadTs > 0) {
          playActionSound('complete');
          if (anim.mode === 'idle') startAction('jump', { silent: true });
        }
        state.lastUnreadTs = ts.latestUnread.completedAt;
        if (bang) {
          bang.classList.remove('wobble');
          void bang.offsetWidth;
          bang.classList.add('wobble');
        }
      }
    }
  }

  document.getElementById('b-5h').style.width = `${p5.remainingPct}%`;
  document.getElementById('b-5h-val').textContent = `${p5.remainingPct.toFixed(0)}%`;
  document.getElementById('b-wk').style.width = `${pw.remainingPct}%`;
  document.getElementById('b-wk-val').textContent = `${pw.remainingPct.toFixed(0)}%`;
  document.getElementById('b-sub').textContent = `今日 ${fmtTok(snap.today.tokens)} tok · ${
    snap.activeModel
  }`;

  document.getElementById('stat-5h').textContent = `${p5.remainingPct.toFixed(1)}%`;
  document.getElementById('stat-5h-sub').textContent = `重置: ${fmtDur(p5.resetInMs)}`;
  document.getElementById('stat-wk').textContent = `${pw.remainingPct.toFixed(1)}%`;
  document.getElementById('stat-wk-sub').textContent = `重置: ${fmtDur(pw.resetInMs)}`;
}

function showToast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

const app = new App({ name: 'Gemini Pet', version: '1.1.0' }, {});

app.ontoolresult = (result) => {
  if (result && result.structuredContent) render(result.structuredContent);
};

app.onhostcontextchanged = (ctx) => {
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

async function init() {
  initSidePaneHeadMesh();
  requestAnimationFrame(tickSidePaneAnim);

  document.getElementById('pet-hit').addEventListener('click', async (e) => {
    const now = performance.now();
    state.recentClicks = state.recentClicks.filter((t) => now - t < 2100);
    state.recentClicks.push(now);

    if (state.recentClicks.length >= 4) {
      state.recentClicks = [];
      startAction('tantrum');
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
      const relY = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
      // Side-pane sprite has scaleX(-1), so unflipped charX = 1 - relX
      const charX = 1 - relX;
      if (relY < 0.28) startAction('pat');
      else if (relY < 0.48) startAction('wink');
      else if (charX > 0.68 && relY < 0.86) startAction('tail');
      else if (relY < 0.73) startAction('magic');
      else startAction('jump');
    }
    try {
      const res = await app.callServerTool({ name: 'get_live_quota', arguments: {} });
      if (res?.structuredContent) render(res.structuredContent);
    } catch (_) {}
  });

  document.getElementById('bubble').addEventListener('click', async () => {
    playActionSound('bubble');
    showCard(state.cardIdx + 1);
    if (state.snapshot?.taskState?.unreadCount > 0) {
      try {
        const res = await app.callServerTool({ name: 'ack_pet_completions', arguments: {} });
        if (res?.structuredContent) render(res.structuredContent);
      } catch (_) {}
    }
  });

  const taskPillEl = document.getElementById('task-pill');
  if (taskPillEl) {
    taskPillEl.addEventListener('click', async (e) => {
      e.stopPropagation();
      playActionSound('bubble');
      if (state.snapshot?.taskState?.unreadCount > 0) {
        try {
          const res = await app.callServerTool({ name: 'ack_pet_completions', arguments: {} });
          if (res?.structuredContent) render(res.structuredContent);
        } catch (_) {}
      } else {
        showCard(state.cardIdx + 1);
      }
    });
  }

  document.getElementById('btn-launch-desktop').addEventListener('click', async () => {
    startAction('jump');
    try {
      const res = await app.callServerTool({ name: 'launch_floating_pet', arguments: {} });
      showToast(res?.structuredContent?.message || '已启动桌面悬浮窗 ✦');
    } catch (_) {
      showToast('启动请求已发送');
    }
  });

  document.getElementById('btn-open-folder').addEventListener('click', async () => {
    try {
      await app.callServerTool({ name: 'open_pet_folder', arguments: {} });
      showToast('已在资源管理器打开目录');
    } catch (_) {}
  });

  document.getElementById('btn-toggle-cal').addEventListener('click', () => {
    const panel = document.getElementById('cal-panel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden') && state.snapshot) {
      document.getElementById('cal-5h-pct').value = state.snapshot.fiveHour.remainingPct;
      document.getElementById('cal-wk-pct').value = state.snapshot.weekly.remainingPct;
    }
  });

  document.getElementById('btn-save-cal').addEventListener('click', async () => {
    const fiveHourRemainingPct = parseFloat(document.getElementById('cal-5h-pct').value);
    const fiveHourResetMinutes =
      (parseInt(document.getElementById('cal-5h-h').value, 10) || 0) * 60 +
      (parseInt(document.getElementById('cal-5h-m').value, 10) || 0);
    const weeklyRemainingPct = parseFloat(document.getElementById('cal-wk-pct').value);
    const weeklyResetMinutes =
      (parseInt(document.getElementById('cal-wk-d').value, 10) || 0) * 1440 +
      (parseInt(document.getElementById('cal-wk-h').value, 10) || 0) * 60;

    const res = await app.callServerTool({
      name: 'calibrate_pet_quota',
      arguments: {
        fiveHourRemainingPct,
        fiveHourResetMinutes: Math.max(1, fiveHourResetMinutes),
        weeklyRemainingPct,
        weeklyResetMinutes: Math.max(1, weeklyResetMinutes),
      },
    });
    if (res?.structuredContent) render(res.structuredContent);
    showToast('官方额度锚点已校准生效 ✦');
  });

  document.getElementById('btn-clear-cal').addEventListener('click', async () => {
    const res = await app.callServerTool({
      name: 'calibrate_pet_quota',
      arguments: { clear: true },
    });
    if (res?.structuredContent) render(res.structuredContent);
    showToast('已恢复本地滚动统计');
  });

  document.getElementById('sel-expr').addEventListener('change', (e) => {
    const v = e.target.value;
    if (v.startsWith('act:')) {
      startAction(v.slice(4));
      e.target.value = state.exprMode;
    } else {
      state.exprMode = v;
    }
  });

  document.getElementById('sel-primary').addEventListener('change', (e) => {
    state.primaryMetric = e.target.value;
    render(state.snapshot);
  });

  await app.connect();
  const ctx = app.getHostContext();
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

  try {
    const res = await app.callServerTool({ name: 'get_live_quota', arguments: {} });
    if (res?.structuredContent) render(res.structuredContent);
  } catch (_) {}

  setInterval(async () => {
    try {
      const res = await app.callServerTool({ name: 'get_live_quota', arguments: {} });
      if (res?.structuredContent) render(res.structuredContent);
    } catch (_) {}
  }, 2500);
}

init();
