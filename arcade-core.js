/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — CORE RUNTIME ENGINE (arcade-core.js)
   Payoff Phase (0.75s / 0.45s • 1.5s Boss Victory) • Shared FX & Particles •
   Mobile Tap/Hold • Full Stats & Shop Thumbnails • 9+1 Pack Rocket/Turbo Docket •
   Custom Boss Routing (P01 Arcade Core + Fallback) • Boss Win Fix & Thumbnails
   ========================================================================== */

(function () {
  'use strict';

  const SAVE_KEY = 'dewey_alttab_save_v1';
  const ORIGINAL_TITLE = "Dewey's Alt-Tab Arcade";
  const ARCADE_FAVICON = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='4' fill='%23161b26'/><rect x='4' y='6' width='24' height='15' fill='%232dd4bf'/><rect x='2' y='23' width='28' height='4' fill='%2394a3b8'/></svg>";
  const GDOC_FAVICON = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='4' fill='%232684fc'/><rect x='7' y='9' width='18' height='2.5' fill='white'/><rect x='7' y='15' width='18' height='2.5' fill='white'/><rect x='7' y='21' width='12' height='2.5' fill='white'/></svg>";

  const RANKS = [
    { minXp: 0, title: 'BACK-ROW FRESHMAN' },
    { minXp: 250, title: 'SILENT TAB-FLIPPER' },
    { minXp: 650, title: 'OUTLINE SKIMMER' },
    { minXp: 1200, title: 'BENCH-SLAPPER' },
    { minXp: 2000, title: 'AISLE EVADER' },
    { minXp: 3200, title: 'BACK-ROW PHANTOM' },
    { minXp: 4800, title: 'COLD-CALL SURVIVOR' },
    { minXp: 7000, title: 'DOCKET SPEEDRUNNER' },
    { minXp: 10000, title: 'TENURED ALT-TABBER' },
    { minXp: 15000, title: 'SUPREME ARCADE JUSTICE' }
  ];

  const SHOP_ITEMS = [
    { id: 'doodle_rally', name: 'Blue Rally Margin Doodle', desc: 'Hand-inked WR Blue coupe in the notepad margin.', cost: 200, cat: 'DOODLE', doodleKey: 'rally_car' },
    { id: 'doodle_coffee', name: 'Lecture Coffee Doodle', desc: 'Steaming 8 AM mug inked in the margin.', cost: 200, cat: 'DOODLE', doodleKey: 'coffee_mug' },
    { id: 'doodle_pen', name: '0.7 Ink Pen Doodle', desc: 'Signature fine-point pen margin sketch.', cost: 250, cat: 'DOODLE', doodleKey: 'sharpie_pen' },
    { id: 'doodle_bag', name: 'Paper Bag Hero Doodle', desc: 'Iconic paper-bag sketch in the margin.', cost: 300, cat: 'DOODLE', doodleKey: 'paper_bag' },
    { id: 'pixel_shades', name: 'Pixel Deal-With-It Shades', desc: 'Unlockable Student Accessory.', cost: 350, cat: 'AVATAR', previewType: 'accessory', previewKey: 'pixel_shades' },
    { id: 'hair_anime', name: 'Crimson Anime Spikes', desc: 'Unlockable Student Hairstyle.', cost: 400, cat: 'AVATAR', previewType: 'hair', previewKey: 'hair_anime' },
    { id: 'hair_teal', name: 'Neon Teal Wave', desc: 'Unlockable Student Hairstyle.', cost: 400, cat: 'AVATAR', previewType: 'hair', previewKey: 'hair_teal' },
    { id: 'paper_bag_mask', name: 'Paper Bag Mask', desc: 'Wear the iconic cutout brown paper bag mask.', cost: 500, cat: 'AVATAR', previewType: 'accessory', previewKey: 'paper_bag_mask' },
    { id: 'outfit_champ', name: 'Champion Ring Bomber', desc: 'Teal & gold championship varsity jacket.', cost: 550, cat: 'AVATAR', previewType: 'top', previewKey: 'outfit_champ' },
    { id: 'gold_crown', name: 'Gold Arcade Crown', desc: 'Royal pixel crown for your student avatar.', cost: 600, cat: 'AVATAR', previewType: 'accessory', previewKey: 'gold_crown' },
    { id: 'hair_super', name: 'Platinum Super Hair', desc: 'Golden spiked power-up hairstyle.', cost: 650, cat: 'AVATAR', previewType: 'hair', previewKey: 'hair_super' },
    { id: 'judge_wig', name: 'Powdered Judge Wig', desc: 'Unlockable for BOTH Student & Professor!', cost: 750, cat: 'AVATAR', previewType: 'accessory', previewKey: 'judge_wig' },
    { id: 'outfit_robe', name: 'Supreme Justice Robe', desc: 'Full courtroom robe with gold trim.', cost: 800, cat: 'AVATAR', previewType: 'top', previewKey: 'outfit_robe' }
  ];

  const DEFAULT_SAVE = {
    xp: 0,
    tokens: 150,
    unlocked: [],
    unlockedBosses: [],
    unlockedCosmetics: [],
    devBossUnlock: false,
    highScores: {},
    favorites: [],
    enabledPacks: {},
    recentColdCalls: [],
    stats: {
      gamesPlayed: 0,
      bestDocketStreak: 0,
      turboClears: 0,
      coldCallsSurvived: 0,
      coldCallsMissed: 0,
      heistsWon: 0
    },
    inClassDate: null,
    inClassValue: true,
    dayMode: 'day',
    profInRoom: true,
    schoolMode: true,
    lockoutUntil: 0
  };

  let save = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return cloneObj(DEFAULT_SAVE);
      const p = JSON.parse(raw);
      return Object.assign(cloneObj(DEFAULT_SAVE), p, {
        stats: Object.assign(cloneObj(DEFAULT_SAVE.stats), p.stats || {})
      });
    } catch (e) {
      return cloneObj(DEFAULT_SAVE);
    }
  }

  function cloneObj(o) { return JSON.parse(JSON.stringify(o)); }

  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
    updateRankUI();
  }

  function isUnlocked(shopId) {
    if (!shopId) return true;
    return save.unlocked.includes(shopId) || save.unlockedCosmetics.includes(shopId) || save.devBossUnlock;
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getRankInfo(xp) {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) idx = i;
    }
    const curr = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const progress = next ? Math.min(1, (xp - curr.minXp) / (next.minXp - curr.minXp)) : 1;
    return { level: idx + 1, title: curr.title, xp, nextXp: next ? next.minXp : curr.minXp, progress };
  }

  function getRewardMultiplier() {
    let m = 1;
    if (runtime.mode === 'turbo') m *= 2.5;
    if (runtime.doubleXpGames > 0) m *= 2;
    return m;
  }

  function awardProgress(baseXp, baseTokens) {
    const mult = getRewardMultiplier();
    const xpGain = Math.round(baseXp * mult);
    const tokGain = Math.round(baseTokens * mult);
    const prevLvl = getRankInfo(save.xp).level;
    save.xp += xpGain;
    save.tokens += tokGain;
    const newInfo = getRankInfo(save.xp);
    persistSave();
    if (newInfo.level > prevLvl) {
      toast(`RANK UP! LVL ${newInfo.level}: ${newInfo.title}`);
      sfx('win');
    }
    return { xpGain, tokGain };
  }

  /* ========================================================================
     AUDIO ENGINE
     ======================================================================== */
  const audio = { ctx: null, muted: true, unlocked: false, silentAudioEl: null };

  function isMobileViewport() {
    return window.innerWidth <= 860 || (navigator.maxTouchPoints > 0 && window.innerWidth <= 900);
  }

  function configureAudioForClassStatus(inClass) {
    if (isMobileViewport()) {
      audio.muted = false;
      try {
        if (navigator.audioSession) navigator.audioSession.type = inClass ? 'ambient' : 'playback';
      } catch (e) {}
    } else {
      audio.muted = !!(inClass && save.schoolMode);
    }
    updateSoundButtonUI();
  }

  function unlockAudioGesture() {
    if (audio.unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !audio.ctx) audio.ctx = new AC();
      if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
      if (isMobileViewport() && !save.inClassValue && !audio.silentAudioEl) {
        const el = document.createElement('audio');
        el.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        el.playsInline = true;
        el.play().catch(() => {});
        audio.silentAudioEl = el;
      }
      audio.unlocked = true;
    } catch (e) {}
  }

  function sfx(kind) {
    if (audio.muted) return;
    if (!audio.ctx) unlockAudioGesture();
    if (!audio.ctx || audio.ctx.state !== 'running') return;

    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.connect(gain);
    gain.connect(audio.ctx.destination);

    if (kind === 'blip') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now); osc.stop(now + 0.08);
    } else if (kind === 'score') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(990, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now); osc.stop(now + 0.15);
    } else if (kind === 'jump') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.1);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now); osc.stop(now + 0.12);
    } else if (kind === 'hit' || kind === 'fail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.21);
    } else if (kind === 'slam') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (kind === 'win') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.07);
      osc.frequency.setValueAtTime(784, now + 0.14);
      osc.frequency.setValueAtTime(1046, now + 0.21);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now); osc.stop(now + 0.35);
    } else if (kind === 'tick') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now); osc.stop(now + 0.045);
    }
  }

  function toggleMute() {
    unlockAudioGesture();
    audio.muted = !audio.muted;
    updateSoundButtonUI();
    toast(audio.muted ? 'SOUND MUTED' : 'SOUND ON');
  }

  function updateSoundButtonUI() {
    const icon = document.getElementById('sound-icon');
    const lbl = document.getElementById('sound-lbl');
    if (icon) icon.textContent = audio.muted ? '✕' : '♪';
    if (lbl) lbl.textContent = audio.muted ? 'MUTED' : 'ON';
  }

  /* ========================================================================
     SHARED PARTICLE / HIT-STOP / SHOCKWAVE FX HELPER
     ======================================================================== */
  function createFxHelper() {
    const particles = [];
    const popups = [];
    const rings = [];
    let hitStop = 0;

    return {
      burst(x, y, color, count, speed) {
        const n = count || 12;
        const spd = speed || 160;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const v = spd * (0.4 + Math.random() * 0.8);
          particles.push({
            x, y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            size: 3 + Math.random() * 4,
            color: Array.isArray(color) ? color[i % color.length] : color,
            life: 0.35 + Math.random() * 0.35,
            maxLife: 0.7,
            grav: 260
          });
        }
      },
      confetti(w, h) {
        const cols = ['#2dd4bf', '#facc15', '#f43f5e', '#38bdf8', '#a855f7', '#4ade80'];
        for (let i = 0; i < 34; i++) {
          particles.push({
            x: w * (0.15 + Math.random() * 0.7),
            y: h * 0.25 + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 260,
            vy: -120 - Math.random() * 180,
            size: 4 + Math.random() * 4,
            color: cols[i % cols.length],
            life: 0.75 + Math.random() * 0.35,
            maxLife: 1.1,
            grav: 420
          });
        }
      },
      ring(x, y, color, maxR) {
        rings.push({ x, y, color: color || '#ffffff', r: 8, maxR: maxR || 64, life: 0.35, maxLife: 0.35 });
      },
      text(x, y, str, color) {
        popups.push({ x, y, str, color: color || '#fef08a', life: 0.65, maxLife: 0.65 });
      },
      freeze(sec) { hitStop = Math.max(hitStop, sec || 0.06); },
      consumeFreeze(dt) {
        if (hitStop > 0) { hitStop = Math.max(0, hitStop - dt); return true; }
        return false;
      },
      update(dt) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.life -= dt;
          r.r = r.maxR * (1 - r.life / r.maxLife);
          if (r.life <= 0) rings.splice(i, 1);
        }
        for (let i = popups.length - 1; i >= 0; i--) {
          const t = popups[i];
          t.y -= 42 * dt; t.life -= dt;
          if (t.life <= 0) popups.splice(i, 1);
        }
      },
      draw(ctx) {
        particles.forEach((p) => {
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        });
        rings.forEach((r) => {
          ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
        });
        popups.forEach((t) => {
          ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
          ctx.font = 'bold 20px "Jersey 10", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#000000';
          ctx.fillText(t.str, t.x + 2, t.y + 2);
          ctx.fillStyle = t.color;
          ctx.fillText(t.str, t.x, t.y);
        });
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }
    };
  }

  /* ========================================================================
     RUNTIME STATE & INPUT MANAGER
     ======================================================================== */
  const sharedGameCanvas = document.createElement('canvas');
  sharedGameCanvas.id = 'active-game-canvas';
  sharedGameCanvas.className = 'game-canvas';

  const heldKeyCodes = new Set();

  const runtime = {
    started: false,
    paused: false,
    mode: 'regular', // 'regular' | 'rocket' | 'turbo'
    launchSource: 'feed', // 'feed' | 'games_tab' | 'rocket_docket' | 'turbo_docket'
    dailySeedActive: false,
    feedGames: [],
    activeIndex: 0,
    activeSlide: null,
    activeCanvas: sharedGameCanvas,
    activeGame: null,
    activeInstance: null,
    activeBossEngine: null,
    activeFx: createFxHelper(),
    payoffState: null, // null | 'win' | 'lose'
    payoffTimer: 0,
    bossWon: false,
    bossDefeated: false,
    score: 0,
    gameOver: false,
    gameOverLock: 0,
    awaitingStart: false,

    suspicion: 0,
    glancingUp: false,
    disguiseActive: false,
    fakeTyping: false,
    fakeTypeCursor: 0,
    fakeTypeWordCount: 3428,
    fakeTypePages: 1,
    doubleXpGames: 0,
    currentBoardSlide: null,
    lastWheelSwitchTs: 0,

    docket: {
      active: false,
      stage: 1,
      currentPackId: 'pack-01',
      lives: 3,
      speed: 1.0,
      timeLeft: 5.5,
      duration: 5.5,
      outcome: null,
      isBoss: false,
      introHold: 0,
      inIntermission: false,
      interKind: 'win',
      interElapsed: 0,
      interDuration: 1.85,
      objectionHold: 0,
      readyPause: 0,
      gameOverScreen: false,
      runScore: 0,
      runXp: 0,
      runTokens: 0,
      frame: 0,
      lastTickBeat: 4
    },

    coldCallActive: false,
    activeColdCall: null,
    detentionActive: false,
    activeHeistHandler: null,
    lockoutInterval: null,

    gsFilterMode: 'pack',
    gsSelectedPack: 'ALL',
    gsSearch: '',
    activePadTab: 'avatars',

    lastTs: 0,
    frame: 0
  };

  const input = {
    left: false, right: false, up: false, down: false, action: false,
    actionJustPressed: false, leftJustPressed: false, rightJustPressed: false,
    upJustPressed: false, downJustPressed: false,
    pointerX: 0.5, pointerY: 0.5, pointerDown: false, pointerJustDown: false, dragDeltaX: 0
  };

  function clearJustPressed() {
    input.actionJustPressed = false;
    input.leftJustPressed = false;
    input.rightJustPressed = false;
    input.upJustPressed = false;
    input.downJustPressed = false;
    input.pointerJustDown = false;
    input.dragDeltaX = 0;
  }

  function resetHeldInputs() {
    input.left = input.right = input.up = input.down = input.action = input.pointerDown = false;
    if (runtime.activeBossEngine) runtime.activeBossEngine.onPointerUp();
    clearJustPressed();
  }

  /* ========================================================================
     ENVIRONMENT TOGGLES
     ======================================================================== */
  function applyEnvironmentClasses() {
    const mobile = isMobileViewport();
    const hallCanvas = document.getElementById('hall-canvas');
    if (hallCanvas) {
      if (mobile) { if (hallCanvas.width !== 1) { hallCanvas.width = 1; hallCanvas.height = 1; } }
      else if (hallCanvas.width < 900) { hallCanvas.width = 960; hallCanvas.height = 540; }
    }

    document.body.classList.toggle('theme-day', save.dayMode !== 'night');
    document.body.classList.toggle('theme-night', save.dayMode === 'night');
    const schoolOn = !!save.schoolMode && !mobile;
    const profIn = !!save.profInRoom && schoolOn;
    document.body.classList.toggle('school-mode-off', !save.schoolMode && !mobile);
    document.body.classList.toggle('prof-gone', save.schoolMode && !save.profInRoom && !mobile);

    const dayBtn = document.getElementById('btn-toggle-daynight');
    if (dayBtn) dayBtn.textContent = save.dayMode === 'night' ? '☾ NIGHT' : '☀ DAY';
    const profBtn = document.getElementById('btn-toggle-prof');
    if (profBtn) profBtn.textContent = save.profInRoom ? 'PROF: IN' : 'PROF: OUT';
    const schoolBtn = document.getElementById('btn-toggle-school');
    if (schoolBtn) schoolBtn.textContent = save.schoolMode ? 'SCHOOL: ON' : 'SCHOOL: OFF';

    const leanBar = document.getElementById('lean-in-bar');
    const leanLbl = document.getElementById('lean-in-label');
    const leanProfBtn = document.getElementById('btn-lean-prof-back');
    const leanSchoolBtn = document.getElementById('btn-lean-school-on');

    if (leanBar && !mobile) {
      if (!save.schoolMode) {
        leanBar.classList.remove('hidden');
        if (leanLbl) leanLbl.textContent = 'PURE ARCADE MODE — SCHOOL OFF';
        leanProfBtn?.classList.add('hidden');
        leanSchoolBtn?.classList.remove('hidden');
      } else if (!save.profInRoom) {
        leanBar.classList.remove('hidden');
        if (leanLbl) leanLbl.textContent = 'PROFESSOR STEPPED OUT — LEANED IN';
        leanProfBtn?.classList.remove('hidden');
        leanSchoolBtn?.classList.add('hidden');
      } else {
        leanBar.classList.add('hidden');
      }
    }

    if (!profIn) {
      runtime.suspicion = 0; runtime.glancingUp = false;
      document.body.classList.remove('glancing-up');
      document.getElementById('glance-banner')?.classList.add('hidden');
      updateSuspicionUI();
    }

    if (window.PixelStudio) {
      window.PixelStudio.setHallTelemetry({
        dayMode: save.dayMode, profInRoom: profIn, schoolMode: schoolOn, suspicion: runtime.suspicion
      });
    }
    setTimeout(() => syncCanvasSize(sharedGameCanvas), 310);
  }

  function toggleDayNight() { save.dayMode = save.dayMode === 'night' ? 'day' : 'night'; persistSave(); applyEnvironmentClasses(); }
  function toggleProfInRoom() { save.profInRoom = !save.profInRoom; persistSave(); applyEnvironmentClasses(); }
  function toggleSchoolMode() {
    save.schoolMode = !save.schoolMode;
    if (!save.schoolMode && runtime.disguiseActive) exitDisguiseMode();
    configureAudioForClassStatus(save.inClassValue); persistSave(); applyEnvironmentClasses();
  }

  /* ========================================================================
     THUMBNAILS & FEED
     ======================================================================== */
  const thumbDataCache = new Map();
  let thumbObserver = null;

  function renderGameThumbnailIntoImg(imgEl, game) {
    if (!imgEl || !game) return;
    if (thumbDataCache.has(game.id)) { imgEl.src = thumbDataCache.get(game.id); return; }

    const off = document.createElement('canvas');
    off.width = 160; off.height = 96;
    const octx = off.getContext('2d');

    if (game.isBoss) {
      drawFallbackThumb(octx, 160, 96, game);
    } else if (typeof game.drawThumb === 'function') {
      try { game.drawThumb(octx, 160, 96, game.accent || '#2dd4bf'); } catch (e) {}
    } else if (typeof game.create === 'function') {
      const snap = document.createElement('canvas');
      snap.width = 320; snap.height = 320;
      const sctx = snap.getContext('2d');
      try {
        const inst = game.create(makeGameApi(game, { preview: true }));
        const dummyInput = { left: false, right: false, up: false, down: false, action: false, actionJustPressed: false, leftJustPressed: false, rightJustPressed: false, upJustPressed: false, downJustPressed: false, pointerX: 0.5, pointerY: 0.5, pointerDown: false, pointerJustDown: false, dragDeltaX: 0 };
        for (let i = 0; i < 4; i++) { if (inst.update) inst.update(0.032, dummyInput, 320, 320); }
        if (inst.draw) inst.draw(sctx, 320, 320);
        octx.drawImage(snap, 0, 48, 320, 192, 0, 0, 160, 96);
      } catch (e) { drawFallbackThumb(octx, 160, 96, game); }
      snap.width = 0; snap.height = 0;
    } else {
      drawFallbackThumb(octx, 160, 96, game);
    }

    const url = off.toDataURL('image/png');
    off.width = 0; off.height = 0;
    thumbDataCache.set(game.id, url);
    imgEl.src = url;
  }

  function drawFallbackThumb(ctx, w, h, game) {
    if (game.isBoss && window.PixelStudio) {
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 34, 0.4, Math.PI * 1.7);
      ctx.stroke();
      window.PixelStudio.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, w / 2, h * 0.88, 1.35, { mood: 'coldcall', noShadow: true });
      return;
    }
    ctx.fillStyle = game.isBoss ? '#230b18' : '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = game.isBoss ? '#f43f5e' : (game.accent || '#2dd4bf');
    ctx.fillRect(0, 0, w, 6);
    ctx.font = 'bold 12px "Silkscreen", monospace';
    ctx.fillText(game.isBoss ? `${game.packNum} BOSS` : (game.packNum || 'ARCADE'), 12, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px "Jersey 10", monospace';
    ctx.fillText((game.title || '').slice(0, 18), 12, 62);
  }

  function getOrderedPacks() {
    const manifest = (window.DeweyArcade && window.DeweyArcade.manifest) || [];
    const registered = window.DeweyArcade ? window.DeweyArcade.packs : new Map();
    const out = [], seen = new Set();
    manifest.forEach((m) => { if (registered.has(m.id)) { out.push(registered.get(m.id)); seen.add(m.id); } });
    registered.forEach((pack, id) => { if (!seen.has(id)) out.push(pack); });
    return out;
  }

  function getOrderedAllGames() {
    const games = [];
    getOrderedPacks().forEach((p) => games.push(...p.games.filter((g) => !g.isBoss)));
    return games;
  }

  function getAllBosses() { return (window.DeweyBossRegistry && window.DeweyBossRegistry.bosses) || []; }
  function isPackEnabled(packId) { return save.enabledPacks[packId] === undefined ? true : !!save.enabledPacks[packId]; }
  function getEnabledGamesPool() { const all = getOrderedAllGames(); const f = all.filter((g) => isPackEnabled(g.packId)); return f.length ? f : all; }

  function shuffleArray(arr, rngFn) {
    const out = arr.slice(), rand = rngFn || Math.random;
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }

  function seededRandom(seedNum) {
    let s = seedNum >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function getDailySeedNumber() { return parseInt(todayStr().replace(/-/g, ''), 10) || 20261229; }

  let slideObserver = null;

  function buildFeed(gamesList, startGameId) {
    const feed = document.getElementById('arcade-feed');
    if (!feed) return;
    restoreCanvasFromDisguise();
    runtime.feedGames = gamesList.length ? gamesList.slice() : shuffleArray(getEnabledGamesPool());
    feed.innerHTML = '';
    if (slideObserver) slideObserver.disconnect();

    const frag = document.createDocumentFragment();
    runtime.feedGames.forEach((game, idx) => {
      const slide = document.createElement('div');
      slide.className = 'game-slide';
      slide.dataset.index = String(idx);
      slide.dataset.gameId = game.id;
      frag.appendChild(slide);
    });
    feed.appendChild(frag);

    slideObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          const idx = parseInt(entry.target.dataset.index, 10);
          if (!Number.isNaN(idx) && idx !== runtime.activeIndex) activateSlide(idx);
        }
      });
    }, { root: feed, threshold: [0.65] });

    feed.querySelectorAll('.game-slide').forEach((s) => slideObserver.observe(s));

    let startIdx = 0;
    if (startGameId) {
      const found = runtime.feedGames.findIndex((g) => g.id === startGameId);
      if (found >= 0) startIdx = found;
    }
    runtime.activeIndex = -1;
    scrollToSlide(startIdx, true);
    activateSlide(startIdx);
  }

  function scrollToSlide(idx, instant) {
    const feed = document.getElementById('arcade-feed');
    if (!feed || !runtime.feedGames.length) return;
    const clamped = ((idx % runtime.feedGames.length) + runtime.feedGames.length) % runtime.feedGames.length;
    const target = feed.children[clamped];
    if (target) {
      if (runtime.disguiseActive) { activateSlide(clamped); return; }
      target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    }
    if (instant) activateSlide(clamped);
  }

  function activateSlide(idx) {
    const feed = document.getElementById('arcade-feed');
    if (!feed || !runtime.feedGames[idx]) return;
    runtime.activeIndex = idx;
    runtime.activeSlide = feed.children[idx];
    runtime.activeGame = runtime.feedGames[idx];

    if (runtime.disguiseActive) mountCanvasIntoDisguise();
    else if (runtime.activeSlide && sharedGameCanvas.parentElement !== runtime.activeSlide) runtime.activeSlide.appendChild(sharedGameCanvas);

    startCurrentGameInstance();
  }

  function makeGameApi(game, opts) {
    opts = opts || {};
    const isPreview = !!opts.preview;
    const rng = runtime.dailySeedActive && !isPreview
      ? seededRandom(getDailySeedNumber() + runtime.activeIndex * 97 + runtime.docket.stage * 13)
      : Math.random;
    const speedMult = isPreview ? 1 : (runtime.mode === 'regular' ? 1.0 : runtime.docket.speed);

    return {
      mode: isPreview ? 'regular' : runtime.mode,
      isDocket: !isPreview && runtime.mode !== 'regular',
      speed: speedMult,
      rng,
      accent: game.accent || '#2dd4bf',
      fx: isPreview ? createFxHelper() : runtime.activeFx,
      get payoff() { return isPreview ? null : runtime.payoffState; },
      avatar: window.PixelStudio ? window.PixelStudio.getState().student : {},
      prof: window.PixelStudio ? window.PixelStudio.getState().professor : {},
      setScore(n) { if (isPreview) return; runtime.score = Math.max(0, Math.floor(n)); updateScoreHUD(); },
      addScore(delta) {
        if (isPreview) return;
        runtime.score = Math.max(0, runtime.score + Math.floor(delta));
        if (runtime.docket.active) runtime.docket.runScore += Math.floor(delta);
        updateScoreHUD();
      },
      win() {
        if (isPreview || runtime.payoffState) return;
        runtime.payoffState = 'win';
        runtime.payoffTimer = runtime.mode === 'turbo' ? 0.45 : 0.75;
        if (runtime.activeFx) runtime.activeFx.confetti(sharedGameCanvas.width, sharedGameCanvas.height);
        sfx('win');
      },
      lose() {
        if (isPreview || runtime.payoffState) return;
        runtime.payoffState = 'lose';
        runtime.payoffTimer = runtime.mode === 'turbo' ? 0.45 : 0.75;
        triggerScreenShake();
        sfx('fail');
      },
      sfx(type) { if (!isPreview) sfx(type); },
      shake() { if (!isPreview) triggerScreenShake(); },
      drawAvatar(ctx, x, y, scale, mood) {
        if (window.PixelStudio) window.PixelStudio.drawCharacter(ctx, 'student', window.PixelStudio.getState().student, x, y, scale || 1.6, { mood: mood || 'calm', frame: runtime.frame });
      },
      drawProf(ctx, x, y, scale, mood) {
        if (window.PixelStudio) window.PixelStudio.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, x, y, scale || 1.6, { mood: mood || 'calm', frame: runtime.frame });
      }
    };
  }

  function startCurrentGameInstance(skipControlsBanner) {
    const game = runtime.activeGame;
    if (!game) return;

    runtime.score = 0;
    runtime.gameOver = false;
    runtime.gameOverLock = 0;
    runtime.payoffState = null;
    runtime.payoffTimer = 0;
    runtime.activeFx = createFxHelper();
    runtime.bossWon = false;
    runtime.bossDefeated = false;
    runtime.activeBossEngine = null;
    runtime.activeInstance = null;
    resetHeldInputs();

    if (game.isBoss) {
      const customBossMap = {
        'boss_p01_cursor_crusher': window.BossP01ArcadeCore,
         'boss_p02_socratic_ambush': window.BossP02SupremeBench
      };
      const BossClass = customBossMap[game.id] || window.BossEncounterEngine;
      if (BossClass) {
        runtime.activeBossEngine = new BossClass(game, {
          isNightMode: save.dayMode === 'night',
          fx: runtime.activeFx,
          drawProf: (ctx, x, y, sc, mood) =>
            window.PixelStudio?.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, x, y, sc, { mood, frame: runtime.frame }),
          drawAvatar: (ctx, x, y, sc, mood) =>
            window.PixelStudio?.drawCharacter(ctx, 'student', window.PixelStudio.getState().student, x, y, sc, { mood, frame: runtime.frame }),
          onVictory: (bossCfg) => handleBossVictory(bossCfg),
          onDefeat: (bossCfg) => handleBossDefeat(bossCfg)
        });
      }
    } else {
      const api = makeGameApi(game);
      runtime.activeInstance = typeof game.create === 'function' ? game.create(api) : null;
    }

    const titleEl = document.getElementById('hud-game-title');
    const hintEl = document.getElementById('hud-control-hint');
    const controlText = isMobileViewport() ? mobileHintFor(game.mobileControl) : game.controlsHint;

    if (titleEl) titleEl.textContent = game.isBoss ? `BOSS: ${game.title}` : game.title;
    if (hintEl) hintEl.textContent = isMobileViewport() ? `${controlText} • SWIPE ↑ NEXT` : `${controlText} • ↑/↓ NEXT GAME`;

    const pgBanner = document.getElementById('pregame-controls-banner');
    if (runtime.started && runtime.mode === 'regular' && !runtime.disguiseActive && !skipControlsBanner && pgBanner) {
      runtime.awaitingStart = true;
      document.getElementById('pg-ctrl-title').textContent = game.title;
      document.getElementById('pg-ctrl-keys').textContent = controlText;
      document.getElementById('pg-ctrl-sub').textContent = isMobileViewport() ? 'TAP SCREEN TO START!' : 'PRESS [SPACE] / GAME KEY OR CLICK TO START!';
      pgBanner.classList.remove('hidden');
    } else {
      runtime.awaitingStart = false;
      pgBanner?.classList.add('hidden');
    }

    updateFavoriteButtonUI();
    updateScoreHUD();
    syncCanvasSize(sharedGameCanvas);

    if (runtime.activeBossEngine) {
      const { w, h } = syncCanvasSize(sharedGameCanvas);
      const ctx = sharedGameCanvas.getContext('2d');
      ctx.save(); try { runtime.activeBossEngine.render(ctx, w, h); } catch (e) {} ctx.restore();
    } else if (runtime.activeInstance && typeof runtime.activeInstance.draw === 'function') {
      const { w, h } = syncCanvasSize(sharedGameCanvas);
      const ctx = sharedGameCanvas.getContext('2d');
      ctx.save(); try { runtime.activeInstance.draw(ctx, w, h); } catch (e) {} ctx.restore();
    }

    if (runtime.started) { save.stats.gamesPlayed++; persistSave(); }
  }

  function handleBossVictory(bossCfg) {
    runtime.bossWon = true;
    const fromDocket = runtime.launchSource === 'rocket_docket' || runtime.launchSource === 'turbo_docket';
    if (fromDocket) {
      const xp = (window.DeweyBossRegistry && window.DeweyBossRegistry.UNIFORM_BOSS_XP) || 250;
      const tok = (window.DeweyBossRegistry && window.DeweyBossRegistry.UNIFORM_BOSS_TOKENS) || 40;
      const rew = awardProgress(xp, tok);
      runtime.docket.runXp += rew.xpGain;
      runtime.docket.runTokens += rew.tokGain;
      if (!save.unlockedBosses.includes(bossCfg.id)) save.unlockedBosses.push(bossCfg.id);
      if (bossCfg.unlock && !save.unlockedCosmetics.includes(bossCfg.unlock.id)) {
        save.unlockedCosmetics.push(bossCfg.unlock.id);
        toast(`UNLOCKED: ${bossCfg.unlock.name}!`);
      }
      persistSave();
    } else {
      toast(`${bossCfg.title} CLEARED! (BEAT IN DOCKET FOR XP)`);
    }
    sfx('win');
    runtime.payoffState = 'win';
    runtime.payoffTimer = 1.5; // 2x longer exaggerated boss victory payoff!
  }

  function handleBossDefeat(bossCfg) {
    runtime.bossDefeated = true;
    sfx('fail');
    triggerScreenShake();
    if (runtime.docket.active) {
      runtime.payoffState = 'lose';
      runtime.payoffTimer = runtime.mode === 'turbo' ? 0.45 : 0.75;
    } else {
      runtime.gameOver = true;
      runtime.gameOverLock = 1.0;
    }
  }

  function dismissPreGameBanner() {
    if (!runtime.awaitingStart) return;
    runtime.awaitingStart = false;
    document.getElementById('pregame-controls-banner')?.classList.add('hidden');
    sfx('blip');
  }

  function mobileHintFor(profile) {
    if (profile === 'hold-lr' || profile === 'horiz-drag' || profile === 'tap-zones') {
      return 'HOLD / TAP LEFT OR RIGHT HALF';
    }
    return 'TAP / HOLD SCREEN FOR ACTION';
  }

  function finalizeRegularRun() {
    const game = runtime.activeGame;
    if (!game) return;
    if (game.isBoss) {
      if (runtime.doubleXpGames > 0) runtime.doubleXpGames--;
      updateHallStatusPill(); updateScoreHUD(); persistSave(); return;
    }
    const prevBest = save.highScores[game.id] || 0;
    if (runtime.score > prevBest) {
      save.highScores[game.id] = runtime.score;
      toast(`NEW PB ON ${game.title}: ${runtime.score}!`);
    }
    if (runtime.score > 0) {
      awardProgress(Math.min(120, 15 + Math.floor(runtime.score / 30)), Math.min(35, 5 + Math.floor(runtime.score / 100)));
    }
    if (runtime.doubleXpGames > 0) runtime.doubleXpGames--;
    updateHallStatusPill(); updateScoreHUD(); persistSave();
  }

  function updateScoreHUD() {
    const scoreEl = document.getElementById('hud-score');
    const hiEl = document.getElementById('hud-hiscore');
    const gMetrics = document.getElementById('gdoc-fig-metrics');
    const best = runtime.activeGame ? Math.max(save.highScores[runtime.activeGame.id] || 0, runtime.score) : 0;
    if (scoreEl) scoreEl.textContent = String(runtime.score);
    if (hiEl) hiEl.textContent = String(best);
    if (gMetrics) gMetrics.textContent = `M: ${runtime.score} | F: ${runtime.mode === 'regular' ? 1 : runtime.docket.stage}`;
  }

  function syncCanvasSize(canvas) {
    if (!canvas) return { w: 360, h: 360 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(180, Math.round(rect.width || 420));
    const h = Math.max(44, Math.round(rect.height || 360));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h };
  }

  function triggerScreenShake() {
    if (runtime.disguiseActive) return;
    const screen = document.getElementById('laptop-screen');
    if (!screen) return;
    screen.classList.remove('screen-shake');
    void screen.offsetWidth;
    screen.classList.add('screen-shake');
  }

  /* ========================================================================
     ROCKET / TURBO DOCKET (9 RANDOM GAMES FROM ONE PACK + MATCHING BOSS)
     ======================================================================== */
  function buildPackNineQueue(packId) {
    const pack = window.DeweyArcade?.packs?.get(packId);
    const regulars = pack ? pack.games.filter((g) => !g.isBoss) : getEnabledGamesPool();
    return shuffleArray(regulars).slice(0, 9);
  }

  function startDocketMode(turbo) {
    closeNotepad(); hideTitleScreen();
    runtime.mode = turbo ? 'turbo' : 'rocket';
    runtime.launchSource = turbo ? 'turbo_docket' : 'rocket_docket';
    document.body.classList.remove('mode-regular', 'mode-rocket-docket', 'mode-turbo-docket');
    document.body.classList.add(turbo ? 'mode-turbo-docket' : 'mode-rocket-docket');

    const packs = getOrderedPacks().filter((p) => isPackEnabled(p.id));
    const startPack = packs.length ? packs[Math.floor(Math.random() * packs.length)] : getOrderedPacks()[0];

    const d = runtime.docket;
    d.active = true; d.stage = 1; d.currentPackId = startPack ? startPack.id : 'pack-01';
    d.lives = 3; d.speed = turbo ? 1.45 : 1.0;
    d.inIntermission = false; d.introHold = 0; d.objectionHold = 0; d.readyPause = 0;
    d.gameOverScreen = false; d.outcome = null; d.runScore = 0; d.runXp = 0; d.runTokens = 0;

    document.getElementById('reg-hud-center')?.classList.add('hidden');
    document.getElementById('rd-hud-center')?.classList.remove('hidden');
    document.getElementById('rd-bottom-timer')?.classList.remove('hidden');
    document.getElementById('rd-gameover-overlay')?.classList.add('hidden');
    document.getElementById('pregame-controls-banner')?.classList.add('hidden');

    const pill = document.getElementById('rd-mode-pill');
    if (pill) pill.textContent = turbo ? 'TURBO DOCKET • 2.5× XP' : 'ROCKET DOCKET';

    buildFeed(buildPackNineQueue(d.currentPackId));
    launchDocketStage();
  }

  function exitDocketMode() {
    runtime.mode = 'regular'; runtime.launchSource = 'feed';
    runtime.docket.active = false; runtime.docket.inIntermission = false;
    runtime.docket.gameOverScreen = false; runtime.docket.introHold = 0;
    document.body.classList.remove('mode-rocket-docket', 'mode-turbo-docket');
    document.body.classList.add('mode-regular');
    document.getElementById('reg-hud-center')?.classList.remove('hidden');
    document.getElementById('rd-hud-center')?.classList.add('hidden');
    document.getElementById('rd-bottom-timer')?.classList.add('hidden');
    document.getElementById('rd-intermission')?.classList.add('hidden');
    document.getElementById('rd-life-lost-alert')?.classList.add('hidden');
    document.getElementById('rd-banner-overlay')?.classList.add('hidden');
    document.getElementById('rd-objection-burst')?.classList.add('hidden');
    document.getElementById('rd-gameover-overlay')?.classList.add('hidden');
    document.getElementById('gdoc-rd-progress-track')?.classList.add('hidden');
    document.getElementById('gdoc-rd-status')?.classList.add('hidden');
  }

  function launchDocketStage() {
    const d = runtime.docket;
    const turbo = runtime.mode === 'turbo';
    runtime.launchSource = turbo ? 'turbo_docket' : 'rocket_docket';
    d.isBoss = (d.stage % 10 === 0);

    const tier = Math.floor((d.stage - 1) / 4);
    d.speed = turbo ? Math.min(2.2, 1.45 + tier * 0.14) : Math.min(1.85, 1.0 + tier * 0.13);
    const baseSec = d.isBoss ? (turbo ? 12.0 : 14.0) : (turbo ? 4.4 : 5.6);
    d.duration = Math.max(2.8, baseSec / (1 + tier * 0.12));
    d.timeLeft = d.duration; d.outcome = null; d.objectionHold = 0; d.lastTickBeat = 4;
    d.introHold = turbo ? 1.05 : 1.35;

    if (d.isBoss && window.DeweyBossRegistry) {
      const boss = window.DeweyBossRegistry.getBossForPack(d.currentPackId) || window.DeweyBossRegistry.bosses[0];
      runtime.activeGame = boss;
      startCurrentGameInstance(true);
    } else {
      if (d.stage > 1 && d.stage % 10 === 1) {
        const packs = getOrderedPacks().filter((p) => isPackEnabled(p.id) && p.id !== d.currentPackId);
        const nextPack = packs.length ? packs[Math.floor(Math.random() * packs.length)] : getOrderedPacks()[0];
        d.currentPackId = nextPack ? nextPack.id : 'pack-01';
        buildFeed(buildPackNineQueue(d.currentPackId));
      }
      const idxInPack = (d.stage - 1) % 10;
      scrollToSlide(idxInPack, true);
    }

    updateDocketHUD();

    const banner = document.getElementById('rd-banner-overlay');
    const sub = document.getElementById('rd-banner-sub');
    const txt = document.getElementById('rd-banner-text');
    const ctrl = document.getElementById('rd-banner-ctrl');
    const game = runtime.activeGame;
    const cmd = (game && game.command) || 'WIN IT!';
    const hint = game ? (isMobileViewport() ? mobileHintFor(game.mobileControl) : game.controlsHint) : '';

    const tCanvas = document.getElementById('rd-timer-canvas');
    if (tCanvas && window.PixelStudio && !runtime.disguiseActive) {
      syncCanvasSize(tCanvas);
      window.PixelStudio.renderBottomTimer(tCanvas, { progress: 1, turbo, slammed: false, isBoss: d.isBoss, frame: d.frame });
    }

    if (runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) { gStatus.classList.remove('hidden'); gStatus.textContent = `Exhibit #${String(d.stage).padStart(2, '0')} — ${cmd}`; }
      document.getElementById('gdoc-rd-progress-track')?.classList.remove('hidden');
    } else if (banner && sub && txt) {
      sub.textContent = d.isBoss ? `BOSS DOCKET #${d.stage}` : `DOCKET #${String(d.stage).padStart(2, '0')}`;
      txt.textContent = cmd;
      if (ctrl) ctrl.textContent = hint;
      banner.classList.remove('hidden');
      sfx('blip');
    }
  }

  function updateDocketHUD() {
    const d = runtime.docket;
    const tag = document.getElementById('rd-stage-tag');
    const livesEl = document.getElementById('rd-lives');
    if (tag) tag.textContent = `STAGE ${String(d.stage).padStart(2, '0')}`;
    if (livesEl) {
      let html = '';
      for (let i = 0; i < Math.max(3, d.lives); i++) html += `<span class="hall-pass-ticket ${i < d.lives ? '' : 'lost'}"></span>`;
      livesEl.innerHTML = html;
    }
  }

  function tickDocket(dt) {
    const d = runtime.docket;
    if (!d.active || d.gameOverScreen) return;
    d.frame++;

    if (d.readyPause > 0) { d.readyPause -= dt; return; }

    if (d.inIntermission) {
      d.interElapsed += dt;
      const t = Math.min(1, d.interElapsed / d.interDuration);
      if (!runtime.disguiseActive && window.PixelStudio) {
        const iCanvas = document.getElementById('rd-intermission-canvas');
        syncCanvasSize(iCanvas);
        window.PixelStudio.renderIntermission(iCanvas, { kind: d.interKind, turbo: runtime.mode === 'turbo', t, frame: d.frame, stage: d.stage, speed: d.speed, lives: d.lives });
      }
      if (d.interElapsed >= d.interDuration) {
        d.inIntermission = false;
        document.getElementById('rd-intermission')?.classList.add('hidden');
        document.getElementById('rd-life-lost-alert')?.classList.add('hidden');
        if (d.lives <= 0) showDocketLoseScreen();
        else launchDocketStage();
      }
      return;
    }

    if (d.introHold > 0) {
      d.introHold -= dt;
      if (d.introHold <= 0) { d.introHold = 0; document.getElementById('rd-banner-overlay')?.classList.add('hidden'); resetHeldInputs(); }
      return;
    }

    if (d.objectionHold > 0) {
      d.objectionHold -= dt;
      if (d.objectionHold <= 0) { document.getElementById('rd-objection-burst')?.classList.add('hidden'); concludeDocketStage(d.outcome === 'win'); }
      return;
    }

    if (runtime.payoffTimer > 0) return;

    if (!d.isBoss) {
      d.timeLeft -= dt;
      const progress = Math.max(0, d.timeLeft / d.duration);
      const secsLeft = Math.ceil(d.timeLeft);
      if (secsLeft <= 3 && secsLeft > 0 && secsLeft < d.lastTickBeat) { d.lastTickBeat = secsLeft; sfx('tick'); }
      if (runtime.disguiseActive) {
        const fill = document.getElementById('gdoc-rd-progress-fill');
        if (fill) fill.style.width = `${(progress * 100).toFixed(1)}%`;
      } else if (window.PixelStudio) {
        const tCanvas = document.getElementById('rd-timer-canvas');
        syncCanvasSize(tCanvas);
        window.PixelStudio.renderBottomTimer(tCanvas, { progress, turbo: runtime.mode === 'turbo', slammed: false, isBoss: d.isBoss, frame: d.frame });
      }
    }

    if (d.outcome === 'win') concludeDocketStage(true);
    else if (d.outcome === 'lose') concludeDocketStage(false);
    else if (!d.isBoss && d.timeLeft <= 0) {
      d.timeLeft = 0;
      d.objectionHold = runtime.disguiseActive ? 0.35 : 0.72;
      sfx('slam'); triggerScreenShake();
      if (!runtime.disguiseActive) document.getElementById('rd-objection-burst')?.classList.remove('hidden');
    }
  }

  function concludeDocketStage(won) {
    const d = runtime.docket, turbo = runtime.mode === 'turbo';
    if (runtime.doubleXpGames > 0) runtime.doubleXpGames--;
    updateHallStatusPill();

    if (won) {
      if (!d.isBoss) { const rew = awardProgress(30, 8); d.runXp += rew.xpGain; d.runTokens += rew.tokGain; }
      else { if (d.lives < 4) d.lives++; if (turbo) save.stats.turboClears++; toast('BOSS CLEARED! +1 HALL PASS'); }
      if (d.stage > save.stats.bestDocketStreak) save.stats.bestDocketStreak = d.stage;
      d.stage++;
    } else {
      d.lives = Math.max(0, d.lives - 1); sfx('fail'); triggerScreenShake();
    }

    persistSave(); updateDocketHUD();
    let kind = won ? 'win' : 'loss', stamp = won ? 'SUSTAINED!' : 'OVERRULED!';
    let sub = won ? `ADVANCING TO DOCKET #${String(d.stage).padStart(2, '0')}` : `HALL PASSES LEFT: ${d.lives}`;
    if (d.lives <= 0) { kind = 'loss'; stamp = 'OUT OF PASSES!'; sub = 'CALCULATING FINAL VERDICT...'; }
    else if (won && d.stage % 10 === 0) { kind = 'boss'; stamp = 'BOSS DOCKET!'; sub = 'DEFEAT THE BOSS FOR +1 HALL PASS!'; }
    else if (won && (d.stage - 1) % 4 === 0) { kind = 'speed'; stamp = turbo ? 'TURBO SPEED UP!' : 'SPEED UP!'; sub = 'FASTER CHALK RAIL — LOCK IN!'; }

    d.inIntermission = true; d.interKind = kind; d.interElapsed = 0;
    d.interDuration = !won ? (turbo ? 1.65 : 2.1) : (turbo ? 1.35 : 1.85);

    if (!runtime.disguiseActive) {
      const stampEl = document.getElementById('rd-inter-stamp'), subEl = document.getElementById('rd-inter-sub');
      const lostBanner = document.getElementById('rd-life-lost-alert'), lostRem = document.getElementById('rd-life-lost-rem');
      if (stampEl) { stampEl.textContent = stamp; stampEl.className = `rd-inter-stamp ${kind}`; }
      if (subEl) subEl.textContent = sub;
      if (lostBanner) {
        if (!won) {
          if (lostRem) lostRem.textContent = d.lives > 0 ? `${d.lives} HALL ${d.lives === 1 ? 'PASS' : 'PASSES'} REMAINING` : '0 HALL PASSES LEFT — CASE DISMISSED!';
          lostBanner.classList.remove('hidden');
        } else lostBanner.classList.add('hidden');
      }
      document.getElementById('rd-intermission')?.classList.remove('hidden');
    }
  }

  function showDocketLoseScreen() {
    const d = runtime.docket;
    d.gameOverScreen = true;
    if (runtime.disguiseActive) exitDisguiseMode();
    document.getElementById('rd-go-kicker').textContent = `${runtime.mode === 'turbo' ? 'TURBO DOCKET' : 'ROCKET DOCKET'} • CASE DISMISSED`;
    document.getElementById('rd-go-stages').textContent = String(Math.max(0, d.stage - 1));
    document.getElementById('rd-go-best').textContent = String(save.stats.bestDocketStreak);
    document.getElementById('rd-go-score').textContent = String(d.runScore);
    document.getElementById('rd-go-rewards').textContent = `+${d.runXp} XP / ★${d.runTokens}`;
    document.getElementById('rd-gameover-overlay')?.classList.remove('hidden');
  }

  /* ========================================================================
     SUSPICION, COLD CALLS & SECRET B-E-N-O
     ======================================================================== */
  function tickSuspicion(dt) {
    if (isMobileViewport() || !save.schoolMode || !save.profInRoom) return;
    if (!runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;
    if (runtime.glancingUp) runtime.suspicion = Math.max(0, runtime.suspicion - 19 * dt);
    else if (runtime.disguiseActive && runtime.fakeTyping) runtime.suspicion = Math.max(0, runtime.suspicion - 15 * dt);
    else {
      let rate = runtime.disguiseActive ? 1.05 : 2.35;
      if (input.action || input.left || input.right) rate *= 1.35;
      runtime.suspicion = Math.min(100, runtime.suspicion + rate * dt);
    }
    updateSuspicionUI();
    if (runtime.suspicion >= 100) { runtime.suspicion = 100; updateSuspicionUI(); handleSuspicionMaxed(); }
  }

  function updateSuspicionUI() {
    const pct = Math.round(runtime.suspicion);
    const pctEl = document.getElementById('hud-suspicion-pct'), barEl = document.getElementById('suspicion-bar-fill');
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    document.body.classList.toggle('suspicion-warn', pct >= 50 && pct < 80);
    document.body.classList.toggle('suspicion-danger', pct >= 80);
    if (window.PixelStudio) window.PixelStudio.setHallTelemetry({ suspicion: runtime.suspicion, glancingUp: runtime.glancingUp, inClass: !!save.inClassValue, dayMode: save.dayMode, profInRoom: !!save.profInRoom && !!save.schoolMode, schoolMode: !!save.schoolMode });
  }

  function updateHallStatusPill() {
    const pill = document.getElementById('hall-status-pill');
    if (!pill) return;
    if (runtime.doubleXpGames > 0) { pill.textContent = `DOUBLE-OR-NOTHING (${runtime.doubleXpGames} LEFT • 2× XP)`; pill.classList.remove('hidden'); }
    else pill.classList.add('hidden');
  }

  function handleSuspicionMaxed() { resetHeldInputs(); if (save.inClassValue) triggerColdCall(); else triggerRecoveryRoulette(); }

  function checkSecretBypassCombo() {
    if (!(heldKeyCodes.has('KeyB') && heldKeyCodes.has('KeyE') && heldKeyCodes.has('KeyN') && heldKeyCodes.has('KeyO'))) return;
    if (runtime.paused && runtime.activePadTab === 'games' && !save.devBossUnlock) {
      save.devBossUnlock = true; persistSave(); renderNotepadTab('games'); sfx('win');
      toast('BENO OVERRIDE — ALL 20 BOSSES UNLOCKED!');
    }
    if (runtime.coldCallActive || save.lockoutUntil > Date.now()) {
      clearInterval(ccCountdownId); clearInterval(runtime.lockoutInterval);
      save.lockoutUntil = 0; persistSave(); runtime.coldCallActive = false; runtime.activeColdCall = null; runtime.suspicion = 0;
      document.getElementById('coldcall-modal')?.classList.add('hidden');
      document.getElementById('gdoc-coldcall-card')?.classList.add('hidden');
      updateSuspicionUI(); sfx('win'); toast('BENO OVERRIDE — LOCK BYPASSED!');
    }
  }

  let ccCountdownId = null;
  function getCustomProfName() { return ((window.PixelStudio && window.PixelStudio.getState().professor.name) || 'PROF. STERLING').trim().toUpperCase(); }

  function triggerColdCall() {
    if (runtime.coldCallActive || !window.ColdCallBank) return;
    runtime.coldCallActive = true;
    const board = window.PixelStudio ? window.PixelStudio.getActiveBoardSlide() : { subject: 'Torts', subtopic: 'Proximate Cause' };
    const question = window.ColdCallBank.pickQuestion(board, save.recentColdCalls);
    save.recentColdCalls.push(question.id); if (save.recentColdCalls.length > 20) save.recentColdCalls.shift(); persistSave();
    runtime.activeColdCall = { question, profName: getCustomProfName(), timeLeft: 22, stage: 'question' };
    renderColdCallUI();
    clearInterval(ccCountdownId);
    ccCountdownId = setInterval(() => {
      if (!runtime.activeColdCall || runtime.activeColdCall.stage !== 'question') { clearInterval(ccCountdownId); return; }
      runtime.activeColdCall.timeLeft -= 0.1;
      const fill = document.getElementById('cc-timer-fill'); if (fill) fill.style.width = `${Math.max(0, (runtime.activeColdCall.timeLeft / 22) * 100)}%`;
      if (runtime.activeColdCall.timeLeft <= 0) { clearInterval(ccCountdownId); resolveColdCallAnswer(-1); }
    }, 100);
  }

  function renderColdCallUI() {
    const cc = runtime.activeColdCall; if (!cc) return;
    const portrait = document.getElementById('coldcall-prof-canvas');
    if (window.PixelStudio && portrait) window.PixelStudio.drawPortrait(portrait, 'professor', window.PixelStudio.getState().professor, 'coldcall');
    document.getElementById('coldcall-modal')?.classList.toggle('hidden', runtime.disguiseActive);
    const qStage = document.getElementById('cc-question-stage'), dStage = document.getElementById('cc-don-stage'), lStage = document.getElementById('cc-lockout-stage');
    qStage?.classList.toggle('hidden', cc.stage !== 'question');
    dStage?.classList.toggle('hidden', cc.stage !== 'don');
    lStage?.classList.toggle('hidden', cc.stage !== 'lockout');
    if (cc.stage === 'question' && cc.question) {
      document.getElementById('cc-question-text').textContent = cc.question.q;
      const choicesEl = document.getElementById('cc-choices'); choicesEl.innerHTML = '';
      cc.question.choices.forEach((c, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'cc-choice-btn';
        b.textContent = `[ ${['A', 'B', 'C', 'D'][i]} ] ${c}`; b.onclick = () => resolveColdCallAnswer(i);
        choicesEl.appendChild(b);
      });
    } else if (cc.stage === 'don') {
      document.getElementById('btn-cc-safe').onclick = () => { runtime.suspicion = 50; runtime.coldCallActive = false; document.getElementById('coldcall-modal')?.classList.add('hidden'); updateSuspicionUI(); };
      document.getElementById('btn-cc-double').onclick = () => { runtime.suspicion = 0; runtime.doubleXpGames = 3; runtime.coldCallActive = false; document.getElementById('coldcall-modal')?.classList.add('hidden'); triggerRecoveryRoulette(); };
    }
  }

  function resolveColdCallAnswer(idx) {
    clearInterval(ccCountdownId);
    const cc = runtime.activeColdCall; if (!cc || !cc.question) return;
    if (idx === cc.question.answer) { save.stats.coldCallsSurvived++; awardProgress(65, 20); cc.stage = 'don'; }
    else { save.stats.coldCallsMissed++; save.lockoutUntil = Date.now() + 20 * 60 * 1000; cc.stage = 'lockout'; }
    persistSave(); renderColdCallUI();
  }

  function triggerRecoveryRoulette() {
    if (runtime.detentionActive) return;
    runtime.detentionActive = true;
    const modal = document.getElementById('detention-modal');
    const contBtn = document.getElementById('btn-det-continue');
    modal?.classList.remove('hidden');
    contBtn?.classList.remove('hidden');
    contBtn.textContent = 'CLAIM LAPTOP & RETURN';
    contBtn.onclick = () => { runtime.detentionActive = false; runtime.suspicion = 0; modal?.classList.add('hidden'); updateSuspicionUI(); };
  }

  function toggleDisguiseMode() { if (isMobileViewport() || !save.schoolMode || runtime.detentionActive) return; runtime.disguiseActive ? exitDisguiseMode() : enterDisguiseMode(); }
  function enterDisguiseMode() { closeNotepad(); hideTitleScreen(); runtime.disguiseActive = true; document.body.classList.add('disguise-active'); document.getElementById('disguise-shell')?.classList.remove('hidden'); mountCanvasIntoDisguise(); document.title = 'Class_Outline_Notes - Google Docs'; }
  function exitDisguiseMode() { runtime.disguiseActive = false; document.body.classList.remove('disguise-active'); document.getElementById('disguise-shell')?.classList.add('hidden'); restoreCanvasFromDisguise(); document.title = ORIGINAL_TITLE; }
  function mountCanvasIntoDisguise() { const s = document.getElementById('disguise-game-slot'); if (s) { s.innerHTML = ''; s.appendChild(sharedGameCanvas); syncCanvasSize(sharedGameCanvas); } }
  function restoreCanvasFromDisguise() { if (runtime.activeSlide && sharedGameCanvas.parentElement !== runtime.activeSlide) { runtime.activeSlide.appendChild(sharedGameCanvas); syncCanvasSize(sharedGameCanvas); } }
  function syncDisguiseOutlineWithBoard() {
    if (!window.ColdCallBank) return;
    const prose = window.ColdCallBank.getOutlineProse(runtime.currentBoardSlide?.subject || 'Torts');
    const topEl = document.getElementById('gdoc-outline-top'), botEl = document.getElementById('gdoc-outline-bottom');
    if (topEl) topEl.innerHTML = prose.topHtml;
    if (botEl) botEl.innerHTML = prose.bottomHtml;
  }

  /* ========================================================================
     NOTEPAD MENU (FULL STATS, FULL SHOP THUMBNAILS, GAMES TAB + BOSSES)
     ======================================================================== */
  function openNotepad(tabKey) {
    if (runtime.coldCallActive || runtime.detentionActive) return;
    runtime.paused = true; runtime.activePadTab = tabKey || runtime.activePadTab || 'games';
    resetHeldInputs(); document.getElementById('notepad-modal')?.classList.remove('hidden');
    if (window.PixelStudio) window.PixelStudio.renderMarginDoodles(isUnlocked);
    updateRankUI(); renderNotepadTab(runtime.activePadTab);
  }
  function closeNotepad() { runtime.paused = false; document.getElementById('notepad-modal')?.classList.add('hidden'); }

  function updateRankUI() {
    const info = getRankInfo(save.xp);
    const rankEl = document.getElementById('pad-rank-title'), fillEl = document.getElementById('pad-xp-fill');
    const xpEl = document.getElementById('pad-xp-text'), tokEl = document.getElementById('pad-tokens-text');
    if (rankEl) rankEl.textContent = `RANK ${info.level}: ${info.title}`;
    if (fillEl) fillEl.style.width = `${Math.round(info.progress * 100)}%`;
    if (xpEl) xpEl.textContent = `${info.xp} / ${info.nextXp} XP`;
    if (tokEl) tokEl.textContent = `★ ${save.tokens} TOKENS`;
  }

  function renderNotepadTab(tab) {
    runtime.activePadTab = tab;
    document.querySelectorAll('.modal-tab').forEach((btn) => btn.classList.toggle('active', btn.getAttribute('data-pad-tab') === tab));
    const page = document.getElementById('notepad-page-content');
    if (!page) return;
    if (tab === 'avatars' && window.PixelStudio) window.PixelStudio.mountAvatarCreator(page, { isUnlocked });
    else if (tab === 'stats') renderStatsTab(page);
    else if (tab === 'docket') renderDocketTab(page);
    else if (tab === 'games') renderGameSelectTab(page);
    else if (tab === 'shop') renderShopTab(page);
  }

  function renderStatsTab(page) {
    const s = save.stats;
    const totalGames = getOrderedAllGames().length;
    const playedPbs = Object.keys(save.highScores).length;

    page.innerHTML = `
      <div class="ink-grid-2">
        <div class="ink-box">
          <h3>CAREER &amp; CLASSROOM CONTROLS</h3>
          <div style="font-size:16.5px;line-height:1.5;">
            <div><strong>Games Played:</strong> ${s.gamesPlayed}</div>
            <div><strong>Unique High Scores Set:</strong> ${playedPbs} / ${totalGames}</div>
            <div><strong>Bosses Cleared:</strong> ${save.unlockedBosses.length} / 20</div>
            <div><strong>Best Rocket Docket Streak:</strong> ${s.bestDocketStreak} stages</div>
            <div><strong>Turbo Docket Boss Clears:</strong> ${s.turboClears}</div>
            <div><strong>Cold Calls Survived / Missed:</strong> ${s.coldCallsSurvived} / ${s.coldCallsMissed}</div>
            <div><strong>Laptop Recovery Heists Won:</strong> ${s.heistsWon || 0}</div>
          </div>

          <div style="margin-top:10px;border-top:1.5px dashed #78716c;padding-top:8px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="ink-btn ${save.inClassValue ? 'active' : ''}" id="btn-set-inclass">IN CLASS</button>
              <button type="button" class="ink-btn ${!save.inClassValue ? 'active' : ''}" id="btn-set-offduty">OFF-DUTY</button>
              <button type="button" class="ink-btn ${save.dayMode === 'night' ? 'active' : ''}" id="btn-pad-daynight">${save.dayMode === 'night' ? '☾ NIGHT' : '☀ DAY'}</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="ink-btn ${save.profInRoom ? 'active' : ''}" id="btn-pad-prof">PROFESSOR: ${save.profInRoom ? 'IN ROOM' : 'STEPPED OUT'}</button>
              <button type="button" class="ink-btn ${save.schoolMode ? 'active' : ''}" id="btn-pad-school">SCHOOL MODE: ${save.schoolMode ? 'ON' : 'OFF'}</button>
            </div>
          </div>
        </div>

        <div class="ink-box">
          <h3>CROSS-DEVICE SAVE CODE</h3>
          <p style="margin:0 0 8px;font-size:15px;line-height:1.3;">Copy your save code to sync XP, unlocks, avatars &amp; high scores between your laptop and phone.</p>
          <textarea id="save-code-box" class="ink-input" rows="4" style="font-family:monospace;font-size:11px;font-weight:400;" placeholder="Click Export to generate code, or paste a code here to Import..."></textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="ink-btn" id="btn-export-save">COPY SAVE CODE</button>
            <button type="button" class="ink-btn" id="btn-import-save">IMPORT CODE</button>
            <button type="button" class="ink-btn" id="btn-launch-daily-stats">DAILY 5-GAME SEED</button>
          </div>
        </div>
      </div>
    `;

    page.querySelector('#btn-set-inclass').onclick = () => { save.inClassDate = todayStr(); save.inClassValue = true; configureAudioForClassStatus(true); persistSave(); renderStatsTab(page); };
    page.querySelector('#btn-set-offduty').onclick = () => { save.inClassDate = todayStr(); save.inClassValue = false; configureAudioForClassStatus(false); persistSave(); renderStatsTab(page); };
    page.querySelector('#btn-pad-daynight').onclick = () => { toggleDayNight(); renderStatsTab(page); };
    page.querySelector('#btn-pad-prof').onclick = () => { toggleProfInRoom(); renderStatsTab(page); };
    page.querySelector('#btn-pad-school').onclick = () => { toggleSchoolMode(); renderStatsTab(page); };

    page.querySelector('#btn-export-save').onclick = () => {
      const payload = { save, avatars: window.PixelStudio ? window.PixelStudio.getState() : null };
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      const box = page.querySelector('#save-code-box'); box.value = code;
      navigator.clipboard?.writeText(code).catch(() => {});
      toast('SAVE CODE COPIED TO CLIPBOARD!');
    };

    page.querySelector('#btn-import-save').onclick = () => {
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(page.querySelector('#save-code-box').value.trim()))));
        if (decoded.save) { save = Object.assign(cloneObj(DEFAULT_SAVE), decoded.save); persistSave(); }
        if (decoded.avatars && window.PixelStudio) window.PixelStudio.setState(decoded.avatars);
        applyEnvironmentClasses(); toast('SAVE CODE IMPORTED!'); renderStatsTab(page);
      } catch (e) { toast('INVALID SAVE CODE'); }
    };

    page.querySelector('#btn-launch-daily-stats').onclick = () => startDailySeed();
  }

  function renderDocketTab(page) {
    page.innerHTML = `
      <div class="ink-grid-2">
        <div class="ink-box">
          <h3>ROCKET DOCKET</h3>
          <p style="margin:0 0 10px;font-size:15px;">9 random games from one pack, followed by that pack’s Boss Encounter (+250 XP &amp; cosmetic unlock).</p>
          <button type="button" class="ink-btn active" id="btn-start-rocket">LAUNCH ROCKET DOCKET</button>
        </div>
        <div class="ink-box" style="border-color:#991b1b;background:rgba(254, 226, 226, 0.58);">
          <h3 style="color:#991b1b;">TURBO DOCKET (2.5× XP)</h3>
          <p style="margin:0 0 10px;font-size:15px;">Starts at 1.45× speed with crimson rail, 9+1 pack cadence, and 2.5× XP &amp; Tokens.</p>
          <button type="button" class="ink-btn" id="btn-start-turbo" style="background:#dc2626;color:#fff;">LAUNCH TURBO DOCKET</button>
        </div>
      </div>
    `;
    page.querySelector('#btn-start-rocket').onclick = () => startDocketMode(false);
    page.querySelector('#btn-start-turbo').onclick = () => startDocketMode(true);
  }

  function renderGameSelectTab(page) {
    const orderedPacks = getOrderedPacks(), allGames = getOrderedAllGames(), allBosses = getAllBosses();
    const packOptionsHtml = orderedPacks.map((p) =>
      `<option value="${escapeAttr(p.id)}" ${runtime.gsSelectedPack === p.id ? 'selected' : ''}>${escapeHtml(p.num)}: ${escapeHtml(p.name)} (${p.games.length})</option>`
    ).join('');

    page.innerHTML = `
      <div class="gs-toolbar">
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'pack' ? 'active' : ''}" data-gs-mode="pack">BY PACK</button>
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'all' ? 'active' : ''}" data-gs-mode="all">ALL (${allGames.length})</button>
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'boss' ? 'active' : ''}" data-gs-mode="boss">BOSSES (${allBosses.length})</button>
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'fav' ? 'active' : ''}" data-gs-mode="fav">FAV ♥ (${save.favorites.length})</button>
        <select id="gs-pack-dropdown" class="ink-select gs-pack-select">
          <option value="ALL" ${runtime.gsSelectedPack === 'ALL' ? 'selected' : ''}>ALL PACKS (P01–P20)</option>
          ${packOptionsHtml}
        </select>
        <input id="gs-search-input" class="ink-input gs-search" type="search" value="${escapeAttr(runtime.gsSearch)}" placeholder="Search games..." />
      </div>
      <div id="gs-results-body"></div>
    `;

    page.querySelectorAll('[data-gs-mode]').forEach((btn) => { btn.onclick = () => { runtime.gsFilterMode = btn.getAttribute('data-gs-mode'); renderGameSelectTab(page); }; });
    page.querySelector('#gs-pack-dropdown').addEventListener('change', (e) => { runtime.gsSelectedPack = e.target.value; if (runtime.gsSelectedPack !== 'ALL') runtime.gsFilterMode = 'pack'; populateGameSelectBody(page.querySelector('#gs-results-body')); });
    page.querySelector('#gs-search-input').addEventListener('input', (e) => { runtime.gsSearch = e.target.value; populateGameSelectBody(page.querySelector('#gs-results-body')); });
    populateGameSelectBody(page.querySelector('#gs-results-body'));
  }

  function populateGameSelectBody(body) {
    if (!body) return;
    if (thumbObserver) thumbObserver.disconnect();
    const q = (runtime.gsSearch || '').trim().toLowerCase();
    body.innerHTML = '';

    const scrollRoot = document.querySelector('.notepad-paper');
    thumbObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          const gid = img.dataset.thumbGameId;
          const game = window.DeweyArcade.gamesById.get(gid) || window.DeweyBossRegistry?.getBossById(gid);
          if (game) renderGameThumbnailIntoImg(img, game);
          thumbObserver.unobserve(img);
        }
      });
    }, { root: scrollRoot, rootMargin: '160px' });

    if (runtime.gsFilterMode === 'boss') {
      const grid = document.createElement('div'); grid.className = 'gs-card-grid';
      getAllBosses().filter((b) => !q || `${b.title} ${b.packName} ${b.packNum}`.toLowerCase().includes(q)).forEach((b) => grid.appendChild(createGameSelectCard(b, true)));
      body.appendChild(grid);
      return;
    }

    const matches = (g) => {
      if (runtime.gsFilterMode === 'fav' && !save.favorites.includes(g.id)) return false;
      if (runtime.gsSelectedPack !== 'ALL' && g.packId !== runtime.gsSelectedPack) return false;
      return !q || `${g.title} ${g.desc} ${g.packName} ${g.packNum}`.toLowerCase().includes(q);
    };

    if (runtime.gsFilterMode === 'pack') {
      getOrderedPacks().filter((p) => runtime.gsSelectedPack === 'ALL' || p.id === runtime.gsSelectedPack).forEach((pack) => {
        const games = pack.games.filter(matches);
        if (!games.length) return;
        const sec = document.createElement('section'); sec.className = 'gs-pack-section';
        sec.innerHTML = `<div class="gs-pack-head"><h3>${escapeHtml(pack.num)}: ${escapeHtml(pack.name)}</h3></div>`;
        const grid = document.createElement('div'); grid.className = 'gs-card-grid';
        games.forEach((g) => grid.appendChild(createGameSelectCard(g, false)));
        sec.appendChild(grid); body.appendChild(sec);
      });
    } else {
      const grid = document.createElement('div'); grid.className = 'gs-card-grid';
      getOrderedAllGames().filter(matches).forEach((g) => grid.appendChild(createGameSelectCard(g, false)));
      body.appendChild(grid);
    }
  }

  function createGameSelectCard(game, isBossCard) {
    const card = document.createElement('article');
    card.className = 'gs-card';
    const unlocked = !isBossCard || save.devBossUnlock || save.unlockedBosses.includes(game.id);
    const pb = save.highScores[game.id] || 0;

    card.innerHTML = `
      <div class="gs-thumb-wrap">
        <img class="gs-thumb-canvas" alt="${escapeAttr(game.title)}" data-thumb-game-id="${escapeAttr(game.id)}" />
        <span class="gs-thumb-badge">${escapeHtml(isBossCard ? `${game.packNum} BOSS` : game.packNum)}</span>
        <span class="gs-thumb-pb">${isBossCard ? (unlocked ? 'UNLOCKED' : 'LOCKED (BENO)') : `PB: ${pb}`}</span>
      </div>
      <div class="gs-card-title">${escapeHtml(game.title)}</div>
      <p class="gs-card-desc">${escapeHtml(game.desc)}</p>
      <div class="gs-card-actions">
        <button type="button" class="ink-btn active" data-launch="single">PLAY (REPLAY)</button>
      </div>
    `;

    const imgEl = card.querySelector('img');
    if (thumbDataCache.has(game.id)) imgEl.src = thumbDataCache.get(game.id);
    else if (thumbObserver) thumbObserver.observe(imgEl);

    const openReplay = (e) => {
      e.stopPropagation();
      if (!unlocked) { toast('HOLD B + E + N + O ON BOSSES TAB TO UNLOCK'); return; }
      launchSpecificGame(game.id);
    };
    card.querySelector('[data-launch="single"]').onclick = openReplay;
    card.onclick = openReplay;
    return card;
  }

  function launchSpecificGame(gameId) {
    closeNotepad(); hideTitleScreen(); runtime.dailySeedActive = false;
    exitDocketMode();
    runtime.launchSource = 'games_tab';
    const boss = window.DeweyBossRegistry?.getBossById(gameId);
    if (boss) { buildFeed([boss, ...shuffleArray(getEnabledGamesPool())], boss.id); return; }
    const target = window.DeweyArcade.gamesById.get(gameId);
    const rest = shuffleArray(getEnabledGamesPool().filter((g) => g.id !== gameId));
    buildFeed(target ? [target, ...rest] : rest, gameId);
  }

  function renderShopTab(page) {
    page.innerHTML = `
      <div class="ink-box" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
        <div><strong>XP &amp; TOKEN SHOP</strong> — Preview &amp; unlock avatar cosmetics and 0.7 ink doodles.</div>
        <div style="font-family:var(--font-pixel);font-size:11px;">★ ${save.tokens} TOKENS</div>
      </div>
      <div class="gs-card-grid" id="shop-grid"></div>
    `;

    const grid = page.querySelector('#shop-grid');
    SHOP_ITEMS.forEach((item) => {
      const owned = isUnlocked(item.id);
      const card = document.createElement('div');
      card.className = 'ink-box';
      card.style.display = 'flex'; card.style.flexDirection = 'column'; card.style.gap = '6px';

      card.innerHTML = `
        <div class="shop-thumb-wrap" data-shop-preview="${escapeAttr(item.id)}"></div>
        <div style="display:flex;justify-content:space-between;font-family:var(--font-pixel);font-size:8px;color:#57534e;">
          <span>${item.cat}</span>
          <span>${owned ? 'OWNED ✓' : `★ ${item.cost}`}</span>
        </div>
        <div style="font-family:var(--font-display);font-size:22px;line-height:1;">${escapeHtml(item.name)}</div>
        <div style="font-size:13.5px;flex:1;">${escapeHtml(item.desc)}</div>
        <button type="button" class="ink-btn ${owned ? '' : 'active'}" ${owned || save.tokens < item.cost ? 'disabled' : ''}>
          ${owned ? 'UNLOCKED' : (save.tokens >= item.cost ? `BUY (★ ${item.cost})` : `NEED ★ ${item.cost}`)}
        </button>
      `;

      renderShopItemThumbnail(card.querySelector('.shop-thumb-wrap'), item);

      card.querySelector('button').onclick = () => {
        if (owned || save.tokens < item.cost) return;
        save.tokens -= item.cost; save.unlocked.push(item.id); persistSave();
        sfx('win'); toast(`UNLOCKED: ${item.name}!`);
        if (window.PixelStudio) window.PixelStudio.renderMarginDoodles(isUnlocked);
        renderShopTab(page);
      };
      grid.appendChild(card);
    });
  }

  function renderShopItemThumbnail(wrap, item) {
    if (!wrap) return;
    if (item.cat === 'DOODLE' && window.PixelStudio && window.PixelStudio.MARGIN_DOODLES[item.doodleKey]) {
      wrap.innerHTML = `<div style="transform:scale(2.1);display:flex;align-items:center;justify-content:center;">${window.PixelStudio.MARGIN_DOODLES[item.doodleKey].svg}</div>`;
      return;
    }
    const c = document.createElement('canvas');
    c.width = 160; c.height = 90; c.className = 'shop-thumb-canvas';
    wrap.appendChild(c);
    if (window.PixelStudio && typeof window.PixelStudio.renderShopPreview === 'function') {
      window.PixelStudio.renderShopPreview(c, item);
    }
  }

  function startDailySeed() {
    closeNotepad(); hideTitleScreen(); exitDocketMode();
    runtime.dailySeedActive = true;
    buildFeed(shuffleArray(getOrderedAllGames(), seededRandom(getDailySeedNumber())).slice(0, 5));
  }

  function hideTitleScreen() { runtime.started = true; document.getElementById('arcade-title-screen')?.classList.add('hidden'); }
  function toggleFavorite() {
    if (!runtime.activeGame) return;
    const id = runtime.activeGame.id, idx = save.favorites.indexOf(id);
    if (idx >= 0) save.favorites.splice(idx, 1); else save.favorites.push(id);
    persistSave(); updateFavoriteButtonUI();
  }
  function updateFavoriteButtonUI() { const b = document.getElementById('btn-action-fav'); if (b && runtime.activeGame) b.classList.toggle('favorited', save.favorites.includes(runtime.activeGame.id)); }
  function shareCurrentGame() { if (!runtime.activeGame) return; const u = new URL(window.location.href); u.searchParams.set('game', runtime.activeGame.id); navigator.clipboard?.writeText(u.toString()).catch(() => {}); toast('CHALLENGE LINK COPIED!'); }

  function bindEvents() {
    const firstTap = () => unlockAudioGesture();
    window.addEventListener('pointerdown', firstTap, { passive: true });
    window.addEventListener('keydown', firstTap, { passive: true });

    document.getElementById('btn-toggle-daynight')?.addEventListener('click', toggleDayNight);
    document.getElementById('btn-toggle-prof')?.addEventListener('click', toggleProfInRoom);
    document.getElementById('btn-toggle-school')?.addEventListener('click', toggleSchoolMode);
    document.getElementById('btn-lean-prof-back')?.addEventListener('click', toggleProfInRoom);
    document.getElementById('btn-lean-school-on')?.addEventListener('click', toggleSchoolMode);
    document.getElementById('btn-lean-open-pad')?.addEventListener('click', () => openNotepad('games'));

    document.getElementById('btn-inclass-yes')?.addEventListener('click', () => { save.inClassDate = todayStr(); save.inClassValue = true; configureAudioForClassStatus(true); persistSave(); document.getElementById('inclass-modal')?.classList.add('hidden'); });
    document.getElementById('btn-inclass-no')?.addEventListener('click', () => { save.inClassDate = todayStr(); save.inClassValue = false; configureAudioForClassStatus(false); persistSave(); document.getElementById('inclass-modal')?.classList.add('hidden'); unlockAudioGesture(); });

    document.getElementById('btn-boot-regular')?.addEventListener('click', () => { hideTitleScreen(); exitDocketMode(); startCurrentGameInstance(); });
    document.getElementById('btn-boot-docket')?.addEventListener('click', () => startDocketMode(false));
    document.getElementById('btn-boot-select')?.addEventListener('click', () => openNotepad('games'));
    document.getElementById('btn-boot-daily')?.addEventListener('click', startDailySeed);
    document.getElementById('btn-boot-notepad')?.addEventListener('click', () => openNotepad('avatars'));

    document.getElementById('btn-rd-replay')?.addEventListener('click', () => startDocketMode(runtime.mode === 'turbo'));
    document.getElementById('btn-rd-select')?.addEventListener('click', () => { exitDocketMode(); openNotepad('games'); });
    document.getElementById('btn-rd-feed')?.addEventListener('click', () => { exitDocketMode(); buildFeed(shuffleArray(getEnabledGamesPool())); });

    document.getElementById('btn-action-fav')?.addEventListener('click', toggleFavorite);
    document.getElementById('btn-action-retry')?.addEventListener('click', () => { if (runtime.mode !== 'regular') startDocketMode(runtime.mode === 'turbo'); else startCurrentGameInstance(true); });
    document.getElementById('btn-action-sound')?.addEventListener('click', toggleMute);
    document.getElementById('btn-action-share')?.addEventListener('click', shareCurrentGame);
    document.getElementById('btn-mobile-menu')?.addEventListener('click', () => openNotepad('games'));

    document.getElementById('desk-notepad')?.addEventListener('click', (e) => { const t = e.target.closest('[data-open-pad]'); openNotepad(t ? t.getAttribute('data-open-pad') : 'games'); });
    document.querySelectorAll('.modal-tab').forEach((btn) => btn.addEventListener('click', () => renderNotepadTab(btn.getAttribute('data-pad-tab'))));
    document.getElementById('btn-close-notepad')?.addEventListener('click', closeNotepad);
    document.getElementById('btn-exit-disguise')?.addEventListener('click', toggleDisguiseMode);

    window.addEventListener('keydown', (e) => {
      heldKeyCodes.add(e.code); lightKeycap(e.code, true); checkSecretBypassCombo();
      const tag = document.activeElement && document.activeElement.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.code === 'Tab' || e.code === 'Backquote') && !runtime.detentionActive && (!isEditing || runtime.coldCallActive)) { e.preventDefault(); toggleDisguiseMode(); return; }
      if (runtime.coldCallActive) return;
      if (isEditing) { if (e.code === 'Escape' && runtime.paused) closeNotepad(); return; }
      if (e.code === 'Escape') { e.preventDefault(); if (runtime.paused) closeNotepad(); else openNotepad(runtime.activePadTab); return; }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!isMobileViewport() && save.schoolMode && save.profInRoom && !runtime.disguiseActive && !runtime.paused) { runtime.glancingUp = true; document.body.classList.add('glancing-up'); document.getElementById('glance-banner')?.classList.remove('hidden'); }
        return;
      }
      if (e.code === 'KeyM') { toggleMute(); return; }
      if (e.code === 'KeyR' && runtime.started && !runtime.paused && runtime.mode === 'regular') { startCurrentGameInstance(true); return; }
      if (!runtime.started && e.code === 'Space') { e.preventDefault(); hideTitleScreen(); startCurrentGameInstance(); return; }
      if (runtime.paused || runtime.docket.gameOverScreen) return;

      if (runtime.mode === 'regular') {
        if (e.code === 'ArrowDown') { e.preventDefault(); scrollToSlide(runtime.activeIndex + 1); return; }
        if (e.code === 'ArrowUp') { e.preventDefault(); scrollToSlide(runtime.activeIndex - 1); return; }
      }
      if (runtime.awaitingStart && ['Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { e.preventDefault(); dismissPreGameBanner(); return; }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { e.preventDefault(); if (!input.left) input.leftJustPressed = true; input.left = true; }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') { e.preventDefault(); if (!input.right) input.rightJustPressed = true; input.right = true; }
      if (e.code === 'KeyW') { e.preventDefault(); if (!input.up) input.upJustPressed = true; input.up = true; }
      if (e.code === 'KeyS') { e.preventDefault(); if (!input.down) input.downJustPressed = true; input.down = true; }
      if (e.code === 'Space') {
        e.preventDefault();
        if (runtime.gameOver && runtime.mode === 'regular') { if (runtime.gameOverLock <= 0) startCurrentGameInstance(true); return; }
        if (runtime.activeBossEngine && !runtime.bossDefeated && !runtime.bossWon) runtime.activeBossEngine.onPointerDown();
        if (!input.action) input.actionJustPressed = true;
        input.action = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      heldKeyCodes.delete(e.code); lightKeycap(e.code, false);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { runtime.glancingUp = false; document.body.classList.remove('glancing-up'); document.getElementById('glance-banner')?.classList.add('hidden'); }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') input.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') input.right = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') input.up = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') input.down = false;
      if (e.code === 'Space') { input.action = false; if (runtime.activeBossEngine) runtime.activeBossEngine.onPointerUp(); }
    });

    window.addEventListener('blur', () => { heldKeyCodes.clear(); resetHeldInputs(); });

    const screenEl = document.getElementById('laptop-screen'), disguiseSlot = document.getElementById('disguise-game-slot');
    let touchStartX = 0, touchStartY = 0, lastDragX = 0, horizLocked = false;

    function attachPointerSurface(el) {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, textarea, select, #arcade-title-screen, #rd-gameover-overlay')) return;
        if (!runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;
        if (runtime.awaitingStart) { dismissPreGameBanner(); return; }
        if (runtime.gameOver && runtime.mode === 'regular') { if (runtime.gameOverLock <= 0) startCurrentGameInstance(true); return; }

        if (runtime.activeBossEngine && !runtime.bossDefeated && !runtime.bossWon) { runtime.activeBossEngine.onPointerDown(); return; }

        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        input.pointerX = Math.max(0, Math.min(1, nx));
        input.pointerY = Math.max(0, Math.min(1, ny));
        input.pointerDown = true; input.pointerJustDown = true;
        touchStartX = lastDragX = e.clientX; touchStartY = e.clientY; horizLocked = false;

        const rawProfile = (runtime.activeGame && runtime.activeGame.mobileControl) || 'tap-anywhere';
        const profile = isMobileViewport() && rawProfile === 'horiz-drag' ? 'tap-zones' : rawProfile;
        if (profile === 'tap-zones' || profile === 'hold-lr') {
          if (nx < 0.5) { input.left = true; input.leftJustPressed = true; }
          else { input.right = true; input.rightJustPressed = true; }
        }
        input.action = true; input.actionJustPressed = true;
      });

      el.addEventListener('pointermove', (e) => {
        if (!input.pointerDown || isMobileViewport()) return;
        const rect = el.getBoundingClientRect();
        input.pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        input.pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
        const profile = (runtime.activeGame && runtime.activeGame.mobileControl) || 'tap-anywhere';
        if (profile === 'horiz-drag') {
          if (!horizLocked && Math.abs(e.clientX - touchStartX) > 10 && Math.abs(e.clientX - touchStartX) > Math.abs(e.clientY - touchStartY) * 1.25) horizLocked = true;
          if (horizLocked) {
            const delta = e.clientX - lastDragX;
            input.dragDeltaX += delta; input.left = delta < -1; input.right = delta > 1;
          }
          lastDragX = e.clientX;
        }
      });

      const release = () => {
        input.pointerDown = false; input.action = false; input.left = false; input.right = false; horizLocked = false;
        if (runtime.activeBossEngine) runtime.activeBossEngine.onPointerUp();
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    }

    attachPointerSurface(screenEl); attachPointerSurface(disguiseSlot);
    window.addEventListener('resize', () => { applyEnvironmentClasses(); syncCanvasSize(sharedGameCanvas); });
  }

  function lightKeycap(code, down) { const cap = document.querySelector(`#laptop-keyboard .keycap[data-key="${code}"]`); if (cap) cap.classList.toggle('pressed', down); }

  /* ========================================================================
     MAIN 60 FPS GAME LOOP (WITH WIN/LOSS PAYOFF PHASE & FX OVERLAY)
     ======================================================================== */
  function mainLoop(ts) {
    const dt = Math.min(0.05, (ts - runtime.lastTs) / 1000);
    runtime.lastTs = ts;
    runtime.frame++;

    const frozen = !runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive || (runtime.disguiseActive && runtime.fakeTyping);
    tickSuspicion(dt);
    if (runtime.gameOver && runtime.gameOverLock > 0) runtime.gameOverLock = Math.max(0, runtime.gameOverLock - dt);

    if (!frozen && (runtime.activeBossEngine || runtime.activeInstance)) {
      const { w, h } = syncCanvasSize(sharedGameCanvas);
      const ctx = sharedGameCanvas.getContext('2d');

      if (runtime.activeFx) runtime.activeFx.update(dt);

      if (runtime.payoffTimer > 0) {
        runtime.payoffTimer -= dt;
        if (runtime.payoffTimer <= 0) {
          const outcome = runtime.payoffState;
          runtime.payoffState = null;
          if (runtime.docket.active) {
            runtime.docket.outcome = outcome;
          } else if (outcome === 'win') {
            if (runtime.activeBossEngine) {
              runtime.gameOver = true;
              runtime.gameOverLock = 0.6;
            } else {
              runtime.score += 250;
              updateScoreHUD();
            }
          } else if (outcome === 'lose') {
            runtime.gameOver = true;
            runtime.gameOverLock = 1.1;
            finalizeRegularRun();
          }
        }
      }

      if (runtime.docket.active) tickDocket(dt);

      const docketRunning = !runtime.docket.active ||
        (!runtime.docket.inIntermission && !runtime.docket.gameOverScreen &&
         runtime.docket.introHold <= 0 && runtime.docket.objectionHold <= 0 && runtime.docket.readyPause <= 0);
      const canStepGame = !runtime.gameOver && !runtime.awaitingStart && docketRunning;

      if (runtime.activeBossEngine) {
        if (canStepGame) { try { runtime.activeBossEngine.update(dt, w, h); } catch (e) {} }
        ctx.save(); try { runtime.activeBossEngine.render(ctx, w, h); } catch (e) {} ctx.restore();
      } else if (runtime.activeInstance) {
        if (canStepGame && typeof runtime.activeInstance.update === 'function') {
          try { runtime.activeInstance.update(dt, input, w, h); } catch (e) {}
        }
        ctx.save(); try { runtime.activeInstance.draw(ctx, w, h); } catch (e) {} ctx.restore();
      }

      if (runtime.activeFx) {
        ctx.save(); runtime.activeFx.draw(ctx); ctx.restore();
      }

      if (runtime.gameOver && runtime.mode === 'regular') {
        ctx.fillStyle = 'rgba(8, 11, 18, 0.80)';
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';
        ctx.fillStyle = runtime.bossWon ? '#4ade80' : (runtime.bossDefeated ? '#f87171' : '#ef4444');
        ctx.font = 'bold 48px "Jersey 10", monospace';
        ctx.fillText(runtime.bossWon ? 'BOSS DEFEATED!' : (runtime.bossDefeated ? 'DEFEATED!' : 'YOU LOSE!'), w / 2, h / 2 - 28);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px "Silkscreen", monospace';
        ctx.fillText(runtime.gameOverLock > 0 ? 'HOLD ON...' : 'TAP / [SPACE] TO RETRY', w / 2, h / 2 + 28);
        ctx.textAlign = 'left';
      }
    }

    clearJustPressed();
    requestAnimationFrame(mainLoop);
  }

  function toast(msg) {
    const stack = document.getElementById('toast-stack'); if (!stack) return;
    const el = document.createElement('div'); el.className = 'toast-msg'; el.textContent = msg;
    stack.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escapeAttr(str) { return escapeHtml(str).replace(/"/g, '&quot;'); }

  async function boot() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
    bindEvents(); applyEnvironmentClasses();
    if (window.PixelStudio) {
      window.PixelStudio.setUnlockChecker(isUnlocked);
      window.PixelStudio.renderMarginDoodles(isUnlocked);
      window.PixelStudio.initLectureHall({ onBoardChange(slide) { runtime.currentBoardSlide = slide; syncDisguiseOutlineWithBoard(); } });
    }
    updateRankUI();
    if (window.DeweyArcade) await window.DeweyArcade.loadAllAvailablePacks();
    buildFeed(shuffleArray(getEnabledGamesPool()));
    if (save.inClassDate !== todayStr()) document.getElementById('inclass-modal')?.classList.remove('hidden');
    else configureAudioForClassStatus(save.inClassValue);
    runtime.lastTs = performance.now();
    requestAnimationFrame(mainLoop);
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
