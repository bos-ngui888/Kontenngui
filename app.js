(function () {
  const HEROES = {
    miya:    { name: 'MIYA',    role: 'MARKSMAN · MOONLIGHT ARCHER', a: '#22d3ee', b: '#1d4ed8', c: '#bae6fd', tag: '#MobileLegends #MLBB #Miya #Savage #Shorts', style: 'bow' },
    edith:   { name: 'EDITH',   role: 'TANK / MARKSMAN · FORSAKEN',  a: '#60a5fa', b: '#f59e0b', c: '#fef08a', tag: '#MobileLegends #MLBB #Edith #EXP #Shorts', style: 'shield' },
    valir:   { name: 'VALIR',   role: 'MAGE · SON OF FLAMES',        a: '#ff7a18', b: '#dc2626', c: '#fed7aa', tag: '#MobileLegends #MLBB #Valir #Mage #Shorts', style: 'flame' },
    fanny:   { name: 'FANNY',   role: 'ASSASSIN · BLADE DANCER',     a: '#38bdf8', b: '#4f46e5', c: '#e0e7ff', tag: '#MobileLegends #MLBB #Fanny #Cable #Shorts', style: 'blade' },
    gusion:  { name: 'GUSION',  role: 'ASSASSIN · HOLY BLADE',       a: '#818cf8', b: '#0891b2', c: '#cffafe', tag: '#MobileLegends #MLBB #Gusion #FastHand #Shorts', style: 'blade' },
    ling:    { name: 'LING',    role: 'ASSASSIN · CYAN FINCH',       a: '#a78bfa', b: '#06b6d4', c: '#f3e8ff', tag: '#MobileLegends #MLBB #Ling #Assassin #Shorts', style: 'blade' },
    alucard: { name: 'ALUCARD', role: 'FIGHTER · DEMON HUNTER',      a: '#f59e0b', b: '#991b1b', c: '#fde68a', tag: '#MobileLegends #MLBB #Alucard #Lifesteal #Shorts', style: 'blade' },
    layla:   { name: 'LAYLA',   role: 'MARKSMAN · ENERGY GUNNER',    a: '#f472b6', b: '#2563eb', c: '#fce7f3', tag: '#MobileLegends #MLBB #Layla #LateGame #Shorts', style: 'bow' },
    chou:    { name: 'CHOU',    role: 'FIGHTER · KUNG FU BOY',       a: '#facc15', b: '#c2410c', c: '#fef9c3', tag: '#MobileLegends #MLBB #Chou #Freestyle #Shorts', style: 'shield' },
    zilong:  { name: 'ZILONG',  role: 'FIGHTER · SPEAR OF DRAGON',   a: '#2dd4bf', b: '#15803d', c: '#ccfbf1', tag: '#MobileLegends #MLBB #Zilong #Push #Shorts', style: 'blade' }
  };

  const $ = id => document.getElementById(id);
  const canvas = $('studioCanvas');
  const ctx = canvas.getContext('2d');
  const thumbCanvas = $('thumbCanvas');
  const tctx = thumbCanvas.getContext('2d');
  const srcVideo = $('sourceVideo');
  const customBgmAudio = $('customBgmAudio');

  const STORAGE_KEY = 'ljl_mlbb_mega_pro_cfg_v1';

  const state = {
    heroKey: 'miya',
    seed: 1,
    manualBgImg: null,
    autoBgCanvas: document.createElement('canvas'),
    logoImg: null,
    hasVideo: false,
    isRecording: false,
    recStartTime: 0,
    targetSec: 10,
    mediaRecorder: null,
    chunks: [],
    audioCtx: null,
    bgmTimer: null,
    lastBlob: null,
    lastBlobUrl: null,
    lastExt: 'webm',
    history: [],
    markers: []
  };

  function toast(msg, type = 'info') {
    const box = $('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    const icon = type === 'success' ? 'OK' : type === 'error' ? '!' : type === 'warning' ? '*' : 'i';
    el.innerHTML = `<span style="opacity:.85;font-weight:900;">[${icon}]</span><span>${msg}</span>`;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function log(msg, type = 'info') {
    const box = $('logBox');
    const d = document.createElement('div');
    d.className = type;
    const t = new Date().toLocaleTimeString('id-ID', { hour12: false });
    d.textContent = `[${t}] ${msg}`;
    box.prepend(d);
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
      .map(v => String(v).padStart(2, '0')).join(':');
  }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      $('tab-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'thumb') renderThumbnail();
    });
  });

  // Procedural Hero Background
  function generateAutoBackground(heroKey, newSeed) {
    try {
      if (newSeed) state.seed = Math.floor(Math.random() * 99999) + 1;
      const h = HEROES[heroKey] || HEROES.miya;
      const bg = state.autoBgCanvas;
      const W = canvas.width, H = canvas.height;
      bg.width = W; bg.height = H;
      const g = bg.getContext('2d');

      const grad = g.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.85);
      grad.addColorStop(0, h.a + '77');
      grad.addColorStop(0.45, h.b + '66');
      grad.addColorStop(1, '#04050a');
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);

      g.save();
      g.strokeStyle = h.a + '26';
      g.lineWidth = 1.5;
      const horizon = H * 0.62;
      for (let i = -8; i <= 8; i++) {
        g.beginPath();
        g.moveTo(W * 0.5 + i * 28, horizon);
        g.lineTo(W * 0.5 + i * 160, H);
        g.stroke();
      }
      for (let y = horizon; y < H; y += 34) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      }
      g.restore();

      for (let i = 0; i < 6; i++) {
        g.save();
        const angle = (((state.seed + i * 37) % 100) / 100) * 0.8 - 0.4;
        g.translate(W * 0.5, H * 0.28);
        g.rotate(angle);
        const rg = g.createLinearGradient(0, -H, 0, H);
        rg.addColorStop(0, h.c + '26');
        rg.addColorStop(0.5, h.a + '00');
        g.fillStyle = rg;
        g.fillRect(-45, -H, 90, H * 2);
        g.restore();
      }

      const cx = W * 0.5;
      const cy = H > W ? H * 0.24 : H * 0.30;
      g.save();
      g.strokeStyle = h.a;
      g.lineWidth = 3;
      g.shadowColor = h.a;
      g.shadowBlur = 28;
      g.beginPath(); g.arc(cx, cy, Math.min(W, H) * 0.16, 0, Math.PI * 2); g.stroke();
      g.setLineDash([12, 10]);
      g.beginPath(); g.arc(cx, cy, Math.min(W, H) * 0.20, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);

      g.fillStyle = h.c + 'dd';
      g.beginPath(); g.arc(cx, cy - 36, 26, 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.moveTo(cx - 58, cy + 56);
      g.quadraticCurveTo(cx, cy - 18, cx + 58, cy + 56);
      g.lineTo(cx + 34, cy + 80);
      g.lineTo(cx - 34, cy + 80);
      g.closePath();
      g.fill();

      g.strokeStyle = '#ffffff';
      g.lineWidth = 5;
      if (h.style === 'bow') {
        g.beginPath(); g.arc(cx + 12, cy + 12, 86, -Math.PI * 0.45, Math.PI * 0.45); g.stroke();
        g.beginPath(); g.moveTo(cx + 12, cy - 74); g.lineTo(cx + 12, cy + 98); g.stroke();
        g.beginPath(); g.moveTo(cx - 48, cy + 12); g.lineTo(cx + 115, cy + 12); g.stroke();
      } else if (h.style === 'flame') {
        g.fillStyle = h.a;
        g.beginPath(); g.arc(cx - 72, cy - 6, 24, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + 72, cy - 6, 24, 0, Math.PI * 2); g.fill();
      } else if (h.style === 'shield') {
        g.strokeRect(cx - 78, cy - 28, 156, 86);
      } else {
        g.beginPath(); g.moveTo(cx - 88, cy + 68); g.lineTo(cx + 92, cy - 68); g.stroke();
        g.beginPath(); g.moveTo(cx + 88, cy + 68); g.lineTo(cx - 92, cy - 68); g.stroke();
      }
      g.restore();

      g.save();
      g.textAlign = 'center';
      g.font = `900 ${Math.round(W * 0.16)}px Segoe UI, sans-serif`;
      g.fillStyle = h.a + '1c';
      g.fillText(h.name, cx, H * 0.88);
      g.restore();

      for (let i = 0; i < 42; i++) {
        const px = ((state.seed * 13 + i * 197) % W);
        const py = ((state.seed * 29 + i * 313) % H);
        const r = (i % 4) + 1.2;
        g.fillStyle = i % 2 === 0 ? h.c : h.a;
        g.globalAlpha = 0.35 + (i % 5) * 0.12;
        g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;

      document.documentElement.style.setProperty('--hero-a', h.a);
      document.documentElement.style.setProperty('--hero-b', h.b);
      $('heroBadge').textContent = state.manualBgImg ? `MANUAL BG · ${h.name}` : `AUTO BG · ${h.name}`;
      log(`Background "${h.name}" siap (${W}×${H}).`, 'ok');
      if (newSeed) toast(`Background hero ${h.name} berhasil di-generate!`, 'success');
    } catch (err) {
      log('Error background: ' + err.message, 'err');
      toast('Gagal generate background: ' + err.message, 'error');
    }
  }

  function detectHero(text) {
    const lower = (text || '').toLowerCase();
    for (const k of Object.keys(HEROES)) {
      if (lower.includes(k)) return k;
    }
    return state.heroKey || 'miya';
  }

  // Hero Pills & AI Select
  const pillsWrap = $('heroPills');
  const aiHeroSel = $('aiHeroSelect');
  Object.keys(HEROES).forEach(k => {
    const p = document.createElement('button');
    p.type = 'button';
    p.className = 'pill' + (k === 'miya' ? ' active' : '');
    p.textContent = k.toUpperCase();
    p.addEventListener('click', () => selectHero(k, true));
    pillsWrap.appendChild(p);

    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = HEROES[k].name + ' — ' + HEROES[k].role;
    aiHeroSel.appendChild(opt);
  });

  function selectHero(k, regen) {
    state.heroKey = k;
    state.manualBgImg = null;
    $('titleInput').value = `${k.toUpperCase()} SAVAGE MENIT 12! AUTO MANIAC`;
    $('hashtagInput').value = HEROES[k].tag;
    $('thumbTitle').value = `${k.toUpperCase()} SAVAGE!`;
    document.querySelectorAll('#heroPills .pill').forEach(el => {
      el.classList.toggle('active', el.textContent.toLowerCase() === k);
    });
    generateAutoBackground(k, regen);
  }

  $('btnAutoBg').addEventListener('click', () => selectHero(detectHero($('titleInput').value), true));
  $('btnResetBg').addEventListener('click', () => {
    state.manualBgImg = null;
    $('bgInput').value = '';
    generateAutoBackground(state.heroKey, false);
    toast('Background manual dihapus.', 'info');
  });

  $('ratioSelect').addEventListener('change', () => {
    if ($('ratioSelect').value === '9:16') {
      canvas.width = 720; canvas.height = 1280;
      $('resLabel').textContent = '720 × 1280 · 30 FPS';
    } else {
      canvas.width = 1280; canvas.height = 720;
      $('resLabel').textContent = '1280 × 720 · 30 FPS';
    }
    generateAutoBackground(state.heroKey, false);
    toast(`Rasio diubah ke ${$('ratioSelect').value}.`, 'info');
  });

  $('durationPreset').addEventListener('change', () => {
    $('customDurationRow').style.display = $('durationPreset').value === 'custom' ? 'grid' : 'none';
  });

  // Sliders
  ['gameVol', 'bgmVol', 'voiceRate', 'fxBright', 'fxContrast', 'fxSat', 'fxZoom', 'fxVignette'].forEach(id => {
    $(id).addEventListener('input', () => {
      $(id + 'Val').textContent = id === 'voiceRate' ? $(id).value + 'x' : $(id).value + '%';
    });
  });

  // Filter presets
  const FX_PRESETS = {
    default:   { b: 100, c: 105, s: 115, z: 100, v: 25 },
    vivid:     { b: 108, c: 122, s: 145, z: 104, v: 20 },
    cinematic: { b: 92,  c: 128, s: 90,  z: 108, v: 55 },
    cyber:     { b: 110, c: 118, s: 170, z: 105, v: 35 },
    bw:        { b: 100, c: 135, s: 0,   z: 100, v: 45 }
  };
  document.querySelectorAll('[data-fx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = FX_PRESETS[btn.dataset.fx];
      $('fxBright').value = p.b; $('fxBrightVal').textContent = p.b + '%';
      $('fxContrast').value = p.c; $('fxContrastVal').textContent = p.c + '%';
      $('fxSat').value = p.s; $('fxSatVal').textContent = p.s + '%';
      $('fxZoom').value = p.z; $('fxZoomVal').textContent = p.z + '%';
      $('fxVignette').value = p.v; $('fxVignetteVal').textContent = p.v + '%';
      toast(`Preset filter "${btn.textContent}" diterapkan.`, 'success');
    });
  });
  $('btnResetFx').addEventListener('click', () => document.querySelector('[data-fx="default"]').click());

  // Uploads
  $('videoInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    srcVideo.src = URL.createObjectURL(file);
    srcVideo.loop = true;
    srcVideo.muted = true;
    srcVideo.onloadeddata = () => {
      state.hasVideo = true;
      srcVideo.play().catch(() => {});
      const msg = `Video siap: ${file.name} (${Math.round(srcVideo.duration || 0)} dtk)`;
      $('statusText').textContent = msg;
      log(msg, 'ok');
      toast(msg, 'success');
    };
    srcVideo.onerror = () => {
      log('Gagal membaca format video.', 'err');
      toast('Format video tidak didukung browser.', 'error');
    };
  });

  $('bgInput').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      state.manualBgImg = img;
      $('heroBadge').textContent = `MANUAL BG · ${HEROES[state.heroKey].name}`;
      toast(`Background manual "${f.name}" dipasang.`, 'success');
    };
    img.src = URL.createObjectURL(f);
  });

  $('logoInput').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      state.logoImg = img;
      toast(`Logo "${f.name}" dipasang.`, 'success');
    };
    img.src = URL.createObjectURL(f);
  });

  $('bgmInput').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    customBgmAudio.src = URL.createObjectURL(f);
    $('bgmSelect').value = 'custom';
    toast(`BGM "${f.name}" siap.`, 'success');
  });

  // Markers (Auto-Clipper)
  function renderMarkers() {
    const list = $('markerList');
    if (!state.markers.length) {
      list.innerHTML = '<p class="muted-note" style="font-size:12px;">Belum ada marker momen.</p>';
      return;
    }
    list.innerHTML = state.markers.map((m, i) => `
      <div class="marker-item">
        <span><strong>${fmtTime(m.time)}</strong> · ${m.label}</span>
        <span>
          <button type="button" onclick="window.__jumpMarker(${m.time})">Lompat</button>
          <button type="button" class="del" onclick="window.__delMarker(${i})">Hapus</button>
        </span>
      </div>
    `).join('');
  }
  window.__jumpMarker = t => {
    if (!state.hasVideo) return toast('Upload video dulu untuk lompat ke momen.', 'warning');
    srcVideo.currentTime = t;
    srcVideo.play().catch(() => {});
    toast(`Lompat ke ${fmtTime(t)}.`, 'info');
  };
  window.__delMarker = i => {
    state.markers.splice(i, 1);
    renderMarkers();
  };
  $('btnAddMarker').addEventListener('click', () => {
    const label = $('markerLabel').value.trim() || 'MOMEN KEREN';
    const time = state.hasVideo ? Math.floor(srcVideo.currentTime) : 0;
    state.markers.push({ time, label });
    $('markerLabel').value = '';
    renderMarkers();
    toast(`Momen "${label}" ditandai di ${fmtTime(time)}.`, 'success');
  });
  renderMarkers();

  // Save/Load Config in localStorage
  $('btnSaveConfig').addEventListener('click', () => {
    const cfg = {
      heroKey: state.heroKey,
      title: $('titleInput').value,
      watermark: $('watermarkInput').value,
      hashtag: $('hashtagInput').value,
      voiceText: $('voiceText').value,
      markers: state.markers
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    toast('Pengaturan studio disimpan di browser!', 'success');
  });

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const cfg = JSON.parse(raw);
      if (cfg.heroKey && HEROES[cfg.heroKey]) state.heroKey = cfg.heroKey;
      if (cfg.title) $('titleInput').value = cfg.title;
      if (cfg.watermark) $('watermarkInput').value = cfg.watermark;
      if (cfg.hashtag) $('hashtagInput').value = cfg.hashtag;
      if (cfg.voiceText) $('voiceText').value = cfg.voiceText;
      if (Array.isArray(cfg.markers)) state.markers = cfg.markers;
      renderMarkers();
    } catch (e) {}
  }

  // Snapshot
  $('btnSnapshot').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${state.heroKey}-frame-${Date.now()}.png`;
    a.click();
    toast('Screenshot frame berhasil di-download (.png).', 'success');
  });

  // Voices
  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const list = speechSynthesis.getVoices();
    const sel = $('voiceSelect');
    sel.innerHTML = '';
    const sorted = [...list].sort((a, b) => (b.lang.startsWith('id') ? 1 : 0) - (a.lang.startsWith('id') ? 1 : 0));
    sorted.forEach((v, i) => {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    sel.dataset.voices = JSON.stringify(sorted.map(v => v.name));
  }
  loadVoices();
  if ('speechSynthesis' in window && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speakLive() {
    if (!('speechSynthesis' in window)) return;
    const text = $('voiceText').value.trim();
    if (!text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = speechSynthesis.getVoices();
      const names = JSON.parse($('voiceSelect').dataset.voices || '[]');
      const targetName = names[$('voiceSelect').value];
      const found = voices.find(v => v.name === targetName) || voices.find(v => v.lang.startsWith('id'));
      if (found) u.voice = found;
      u.rate = parseFloat($('voiceRate').value || '1');
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  $('btnTestVoice').addEventListener('click', () => { speakLive(); toast('Memutar suara Avatar LIVE...', 'info'); });
  $('btnStopVoice').addEventListener('click', () => ('speechSynthesis' in window) && speechSynthesis.cancel());

  // AI Hook & Script Generator
  $('btnGenScript').addEventListener('click', () => {
    const k = $('aiHeroSelect').value;
    const style = $('aiStyleSelect').value;
    const h = HEROES[k];
    let title = '', script = '';
    if (style === 'savage') {
      title = `${h.name} SAVAGE MENIT 12! MUSUH AUTO SURRENDER`;
      script = `Gila banget! Liat gameplay ${h.name} ini, satu combo langsung rata lima! Selamat datang di channel LIM JUN LOY, jangan lupa like, share, dan subscribe!`;
    } else if (style === 'comeback') {
      title = `EPIC COMEBACK ${h.name}! BASE TINGGAL SETENGAH HP`;
      script = `Sudah kalah jumlah tapi ${h.name} tetap tenang dan balikin keadaan di detik terakhir! Tonton sampai habis di channel LIM JUN LOY.`;
    } else if (style === 'build') {
      title = `BUILD ${h.name} TERSAKIT 2026! SEKALI SENTUH HILANG`;
      script = `Pakai racikan item rahasia ini, damage ${h.name} langsung pecah sejak early game. Simpan videonya dan coba di ranked sekarang!`;
    } else {
      title = `MOMEN NGAKAK ${h.name} BIKIN MUSUH SALAH TINGKAH`;
      script = `Niatnya nge-gang malah kena prank balik! Jangan lupa tulis hero favorit kamu di kolom komentar ya!`;
    }
    $('aiTitleOut').value = title;
    $('aiScriptOut').value = script;
    $('aiTagOut').value = h.tag + ' #GamingIndonesia #FYPGaming';
    toast(`Naskah & hook untuk ${h.name} selesai dibuat!`, 'success');
  });

  $('btnApplyToStudio').addEventListener('click', () => {
    if (!$('aiTitleOut').value) return toast('Klik Generate Hook & Naskah dulu.', 'warning');
    const k = $('aiHeroSelect').value;
    selectHero(k, true);
    $('titleInput').value = $('aiTitleOut').value;
    $('voiceText').value = $('aiScriptOut').value;
    $('hashtagInput').value = $('aiTagOut').value;
    toast('Judul, background, hashtag & teks suara diterapkan!', 'success');
  });

  $('btnCopyScript').addEventListener('click', () => {
    if (!$('aiScriptOut').value) return;
    navigator.clipboard.writeText($('aiScriptOut').value).then(() => toast('Naskah disalin!', 'success'));
  });

  // Thumbnail HD Generator (1280x720)
  function renderThumbnail() {
    const h = HEROES[state.heroKey] || HEROES.miya;
    const W = 1280, H = 720;
    const grad = tctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#070914');
    grad.addColorStop(0.5, h.b);
    grad.addColorStop(1, '#04050a');
    tctx.fillStyle = grad;
    tctx.fillRect(0, 0, W, H);

    if (state.manualBgImg) {
      tctx.globalAlpha = 0.55;
      tctx.drawImage(state.manualBgImg, 0, 0, W, H);
      tctx.globalAlpha = 1;
    } else if (state.autoBgCanvas.width > 0) {
      tctx.globalAlpha = 0.7;
      tctx.drawImage(state.autoBgCanvas, 0, 0, W, H);
      tctx.globalAlpha = 1;
    }

    if (state.hasVideo && srcVideo.readyState >= 2) {
      tctx.save();
      tctx.strokeStyle = h.a;
      tctx.lineWidth = 8;
      tctx.strokeRect(560, 110, 660, 370);
      tctx.drawImage(srcVideo, 560, 110, 660, 370);
      tctx.restore();
    }

    tctx.save();
    tctx.fillStyle = h.a;
    tctx.fillRect(60, 190, 440, 56);
    tctx.fillStyle = '#06070c';
    tctx.font = '900 28px Segoe UI, sans-serif';
    tctx.fillText($('thumbBadge').value || 'MLBB HIGHLIGHT', 80, 228);

    tctx.fillStyle = '#ffffff';
    tctx.shadowColor = h.a;
    tctx.shadowBlur = 24;
    tctx.font = '900 84px Segoe UI, sans-serif';
    tctx.fillText(($('thumbTitle').value || h.name + ' SAVAGE!').toUpperCase(), 60, 360);
    tctx.restore();

    if (state.logoImg) tctx.drawImage(state.logoImg, 60, 50, 96, 96);
    $('thumbDownload').href = thumbCanvas.toDataURL('image/png');
  }
  $('btnRenderThumb').addEventListener('click', () => {
    renderThumbnail();
    toast('Thumbnail HD 1280×720 selesai di-render!', 'success');
  });

  // Avatar LIVE
  function drawAvatar(x, y, style, t) {
    if (style === 'off') return;
    const ring = style === 'gold' ? '#f6c453' : style === 'crimson' ? '#ef4444' : '#22d3ee';
    const pulse = 1 + Math.sin(t * 6) * 0.06;
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = ring; ctx.lineWidth = 5; ctx.shadowColor = ring; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(0, 0, 50 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0c101d'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -2, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-16, -10, 32, 13);
    ctx.fillStyle = ring; ctx.fillRect(-11, -6, 9, 5); ctx.fillRect(2, -6, 9, 5);
    ctx.fillRect(-8, 10, 16, 3 + Math.abs(Math.sin(t * 10)) * 5);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(-23, 33, 46, 19);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LIVE', 0, 47);
    ctx.restore();
  }

  // Main Canvas Render Loop
  function renderLoop(ts) {
    const t = ts / 1000;
    const W = canvas.width, H = canvas.height;
    const h = HEROES[state.heroKey] || HEROES.miya;
    const isV = H > W;

    if (state.manualBgImg) {
      ctx.drawImage(state.manualBgImg, 0, 0, W, H);
      ctx.fillStyle = 'rgba(6,7,12,0.35)';
      ctx.fillRect(0, 0, W, H);
    } else if (state.autoBgCanvas.width > 0) {
      ctx.drawImage(state.autoBgCanvas, 0, 0, W, H);
    }

    ctx.save();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.shadowColor = h.a; ctx.shadowBlur = 20;
    ctx.font = isV ? '900 32px Segoe UI, sans-serif' : '900 36px Segoe UI, sans-serif';
    ctx.fillText(($('titleInput').value || 'MLBB HIGHLIGHT').toUpperCase(), W / 2, isV ? 88 : 64);
    ctx.restore();

    ctx.fillStyle = h.c; ctx.font = '700 16px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(h.role, W / 2, isV ? 120 : 94);

    if (state.logoImg) ctx.drawImage(state.logoImg, 24, 24, 64, 64);

    const fw = isV ? W - 56 : W - 180;
    const fh = Math.round(fw * 9 / 16);
    const fx = (W - fw) / 2;
    const fy = isV ? Math.round(H * 0.40) : Math.round((H - fh) / 2 + 18);

    ctx.save();
    ctx.strokeStyle = h.a; ctx.lineWidth = 4; ctx.shadowColor = h.a; ctx.shadowBlur = 18;
    ctx.strokeRect(fx - 2, fy - 2, fw + 4, fh + 4);
    ctx.restore();

    // Gameplay frame with real-time filters
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, fw, fh);
    ctx.clip();
    const b = $('fxBright').value, c = $('fxContrast').value, s = $('fxSat').value;
    const zoom = parseInt($('fxZoom').value, 10) / 100;
    ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
    if (state.hasVideo && srcVideo.readyState >= 2) {
      const zw = fw * zoom, zh = fh * zoom;
      ctx.drawImage(srcVideo, fx - (zw - fw) / 2, fy - (zh - fh) / 2, zw, zh);
    } else {
      ctx.fillStyle = 'rgba(8,11,20,0.82)';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.filter = 'none';
      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 20px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Upload Video Gameplay di Panel Kiri', W / 2, fy + fh / 2);
    }
    ctx.restore();

    // Vignette
    const vig = parseInt($('fxVignette').value, 10) / 100;
    if (vig > 0) {
      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(0,0,0,${vig})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    // Watermark text
    const wm = $('watermarkInput').value.trim();
    if (wm) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = 'bold 16px Segoe UI, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(wm, W - 26, 48);
    }

    drawAvatar(isV ? W - 92 : W - 86, isV ? H - 205 : H - 102, $('avatarStyle').value, t);

    ctx.fillStyle = '#e2e8f0'; ctx.font = '700 19px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText($('hashtagInput').value || '', W / 2, H - 48);

    if (state.isRecording) {
      const elapsed = (Date.now() - state.recStartTime) / 1000;
      $('liveTimer').textContent = fmtTime(elapsed);
      $('progressFill').style.width = Math.min(100, (elapsed / state.targetSec) * 100) + '%';
      if (elapsed >= state.targetSec) stopRender();
    }
    requestAnimationFrame(renderLoop);
  }

  // Synth BGM (YouTube-safe)
  function startSynthBgm(ac, dest, type, vol) {
    if (type === 'none' || vol <= 0) return;
    const master = ac.createGain();
    master.gain.value = vol * 0.22;
    master.connect(dest);
    master.connect(ac.destination);
    const notes = type === 'epic' ? [110, 130.8, 146.8, 164.8]
                : type === 'cyber' ? [98, 146.8, 196, 130.8]
                : type === 'lofi' ? [174.6, 220, 261.6, 196]
                : [130.8, 164.8, 196, 246.9];
    let step = 0;
    const play = () => {
      try {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = type === 'epic' ? 'sawtooth' : type === 'cyber' ? 'square' : 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.4, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.connect(g); g.connect(master);
        osc.start(now); osc.stop(now + 0.9);
        step++;
      } catch (e) {}
    };
    play();
    state.bgmTimer = setInterval(play, 750);
  }

  function pickMimeType() {
    const list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    if (!window.MediaRecorder) return null;
    for (const m of list) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  function getTargetSeconds() {
    const p = $('durationPreset').value;
    if (p === 'source') return state.hasVideo && srcVideo.duration ? Math.max(2, srcVideo.duration) : 10;
    if (p === 'custom') {
      return Math.max(5, parseInt($('customHours').value || '0', 10) * 3600 + parseInt($('customMinutes').value || '0', 10) * 60);
    }
    return parseInt(p, 10);
  }

  $('btnRender').addEventListener('click', async () => {
    if (state.isRecording) return;
    try {
      if (!window.MediaRecorder || !canvas.captureStream) {
        throw new Error('Browser tidak mendukung perekaman Canvas. Gunakan Chrome/Edge terbaru.');
      }
      state.targetSec = getTargetSeconds();
      state.chunks = [];
      state.isRecording = true;
      state.recStartTime = Date.now();
      $('btnRender').disabled = true;
      $('btnStop').disabled = false;
      $('outputBox').classList.remove('show');
      $('progressFill').style.width = '0%';
      $('statusText').textContent = `Sedang merender (${fmtTime(state.targetSec)})...`;
      toast(`Render dimulai! Durasi: ${fmtTime(state.targetSec)}`, 'info');

      const tracks = [...canvas.captureStream(30).getVideoTracks()];
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ac = new AC();
          await ac.resume();
          const dest = ac.createMediaStreamDestination();
          state.audioCtx = ac;

          if (state.hasVideo) {
            srcVideo.muted = false;
            srcVideo.currentTime = 0;
            await srcVideo.play().catch(() => {});
            if (srcVideo.captureStream) {
              const vs = srcVideo.captureStream();
              if (vs && vs.getAudioTracks().length) {
                const vSrc = ac.createMediaStreamSource(vs);
                const gg = ac.createGain();
                gg.gain.value = parseFloat($('gameVol').value) / 100;
                vSrc.connect(gg); gg.connect(dest); gg.connect(ac.destination);
              }
            }
          }

          const bgmType = $('bgmSelect').value;
          const bgmVol = parseFloat($('bgmVol').value) / 100;
          if (bgmType === 'custom' && customBgmAudio.src) {
            customBgmAudio.currentTime = 0;
            customBgmAudio.volume = bgmVol;
            await customBgmAudio.play().catch(() => {});
            if (customBgmAudio.captureStream) {
              const bs = customBgmAudio.captureStream();
              if (bs && bs.getAudioTracks().length) {
                ac.createMediaStreamSource(bs).connect(dest);
              }
            }
          } else {
            startSynthBgm(ac, dest, bgmType, bgmVol);
          }
          tracks.push(...dest.stream.getAudioTracks());
        }
      } catch (e) {
        log('Audio mixer fallback: ' + e.message, 'info');
      }

      speakLive();

      const combined = new MediaStream(tracks);
      const mime = pickMimeType();
      let mr;
      try {
        mr = mime ? new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 3000000 }) : new MediaRecorder(combined);
      } catch (e) {
        mr = new MediaRecorder(combined);
      }
      state.mediaRecorder = mr;
      state.lastExt = mime && mime.includes('mp4') ? 'mp4' : 'webm';

      mr.ondataavailable = e => { if (e.data && e.data.size > 0) state.chunks.push(e.data); };
      mr.onstop = () => {
        if (!state.chunks.length) {
          toast('Render gagal: tidak ada data video.', 'error');
          return;
        }
        const blob = new Blob(state.chunks, { type: state.lastExt === 'mp4' ? 'video/mp4' : 'video/webm' });
        state.lastBlob = blob;
        const url = URL.createObjectURL(blob);
        state.lastBlobUrl = url;
        $('resultVideo').src = url;
        $('downloadLink').href = url;
        $('downloadLink').download = `${state.heroKey}-ljl-${Date.now()}.${state.lastExt}`;
        $('downloadLink').textContent = `Download Video (.${state.lastExt})`;
        $('outputBox').classList.add('show');
        $('progressFill').style.width = '100%';
        $('statusText').textContent = 'Render selesai! Video siap diputar dan di-download.';
        addToHistory(blob, url, $('titleInput').value, fmtTime(state.targetSec), state.lastExt);
        toast(`Render selesai! (${(blob.size / 1048576).toFixed(2)} MB)`, 'success');
      };
      mr.start(1000);
    } catch (err) {
      state.isRecording = false;
      $('btnRender').disabled = false;
      $('btnStop').disabled = true;
      log('GAGAL RENDER: ' + err.message, 'err');
      toast('Gagal render: ' + err.message, 'error');
    }
  });

  function stopRender() {
    if (!state.isRecording) return;
    state.isRecording = false;
    $('btnRender').disabled = false;
    $('btnStop').disabled = true;
    if (state.bgmTimer) { clearInterval(state.bgmTimer); state.bgmTimer = null; }
    try { customBgmAudio.pause(); } catch (e) {}
    if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') state.mediaRecorder.stop();
    if (state.audioCtx) { state.audioCtx.close().catch(() => {}); state.audioCtx = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  $('btnStop').addEventListener('click', stopRender);

  function addToHistory(blob, url, title, dur, ext) {
    state.history.unshift({
      id: Date.now(), title: title || 'MLBB Video', dur, ext,
      size: (blob.size / 1048576).toFixed(2) + ' MB', url
    });
    renderHistory();
  }
  $('btnSaveHistory').addEventListener('click', () => {
    if (!state.lastBlob) return;
    addToHistory(state.lastBlob, state.lastBlobUrl, $('titleInput').value, fmtTime(state.targetSec), state.lastExt);
    toast('Video disimpan ke Riwayat.', 'success');
  });
  $('btnClearHistory').addEventListener('click', () => {
    state.history = [];
    renderHistory();
    toast('Riwayat dibersihkan.', 'info');
  });
  function renderHistory() {
    $('histCount').textContent = state.history.length;
    const grid = $('historyGrid');
    if (!state.history.length) {
      grid.innerHTML = '<p class="muted-note">Belum ada video tersimpan.</p>';
      return;
    }
    grid.innerHTML = state.history.map(item => `
      <div class="hist-card">
        <video src="${item.url}" controls></video>
        <div class="hist-meta">
          <strong>${item.title}</strong>
          <span>Durasi: ${item.dur} · ${item.size} · .${item.ext}</span>
        </div>
        <a class="btn btn-gold btn-block" href="${item.url}" download="${item.id}.${item.ext}">Download (.${item.ext})</a>
      </div>
    `).join('');
  }

  // Boot
  loadConfig();
  generateAutoBackground(state.heroKey, false);
  requestAnimationFrame(renderLoop);
  toast('Studio MEGA PRO siap digunakan!', 'success');
})();
