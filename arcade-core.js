/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — CORE RUNTIME ENGINE (arcade-core.js)
   Single-Canvas Mobile-Safe Virtualized Feed • Random TikTok Shuffle •
   Ordered Pack Dropdown • Pre-Game Controls • Longer Lose Screen •
   Frozen Rocket Docket Intros & Lose Screen • Hold B+E+N+O Secret Bypass •
   Boss Mode (P01-P20) • Mobile Tap/Hold-Only • Games Tab Single-Game Loop •
   Uniform Docket-Gated Boss XP • Multi-Page Disguise + Cold Call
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

  const audio = { ctx: null, muted: true, unlocked: false, silentAudioEl: null };

  function isMobileViewport() {
    return window.innerWidth <= 860 || (navigator.maxTouchPoints > 0 && window.innerWidth <= 900);
  }

  function configureAudioForClassStatus(inClass) {
    if (isMobileViewport()) {
      audio.muted = false;
      try {
        if (navigator.audioSession) {
          navigator.audioSession.type = inClass ? 'ambient' : 'playback';
        }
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

    gsFilterMode: 'pack', // 'pack' | 'all' | 'fav' | 'boss'
    gsSelectedPack: 'ALL',
    gsSearch: '',
    activePadTab: 'avatars',

    lastTs: 0,
    frame: 0
  };

  const input = {
    left: false,
    right: false,
    up: false,
    down: false,
    action: false,
    actionJustPressed: false,
    leftJustPressed: false,
    rightJustPressed: false,
    upJustPressed: false,
    downJustPressed: false,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerDown: false,
    pointerJustDown: false,
    dragDeltaX: 0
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

  function applyEnvironmentClasses() {
    const mobile = isMobileViewport();

    const hallCanvas = document.getElementById('hall-canvas');
    if (hallCanvas) {
      if (mobile) {
        if (hallCanvas.width !== 1) { hallCanvas.width = 1; hallCanvas.height = 1; }
      } else if (hallCanvas.width < 900) {
        hallCanvas.width = 960;
        hallCanvas.height = 540;
      }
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
      runtime.suspicion = 0;
      runtime.glancingUp = false;
      document.body.classList.remove('glancing-up');
      document.getElementById('glance-banner')?.classList.add('hidden');
      updateSuspicionUI();
    }

    if (window.PixelStudio) {
      window.PixelStudio.setHallTelemetry({
        dayMode: save.dayMode,
        profInRoom: profIn,
        schoolMode: schoolOn,
        suspicion: runtime.suspicion
      });
    }

    setTimeout(() => syncCanvasSize(sharedGameCanvas), 310);
  }

  function toggleDayNight() {
    save.dayMode = save.dayMode === 'night' ? 'day' : 'night';
    persistSave();
    applyEnvironmentClasses();
    toast(save.dayMode === 'night' ? 'CLASSROOM: NIGHT LECTURE' : 'CLASSROOM: DAYLIGHT');
  }

  function toggleProfInRoom() {
    save.profInRoom = !save.profInRoom;
    persistSave();
    applyEnvironmentClasses();
    toast(save.profInRoom ? 'PROFESSOR RETURNED TO ROOM' : 'PROFESSOR LEFT — LEANED IN (NO SUSPICION)');
  }

  function toggleSchoolMode() {
    save.schoolMode = !save.schoolMode;
    if (!save.schoolMode && runtime.disguiseActive) exitDisguiseMode();
    configureAudioForClassStatus(save.inClassValue);
    persistSave();
    applyEnvironmentClasses();
    toast(save.schoolMode ? 'SCHOOL MODE: ON' : 'SCHOOL MODE: OFF (PURE ARCADE)');
  }

  const thumbDataCache = new Map();
  let thumbObserver = null;

  function renderGameThumbnailIntoImg(imgEl, game) {
    if (!imgEl || !game) return;
    if (thumbDataCache.has(game.id)) {
      imgEl.src = thumbDataCache.get(game.id);
      return;
    }

    const off = document.createElement('canvas');
    off.width = 160;
    off.height = 96;
    const octx = off.getContext('2d');

    if (game.isBoss) {
      drawFallbackThumb(octx, 160, 96, game);
    } else if (typeof game.drawThumb === 'function') {
      try { game.drawThumb(octx, 160, 96, game.accent || '#2dd4bf'); } catch (e) {}
    } else if (typeof game.create === 'function') {
      const snap = document.createElement('canvas');
      snap.width = 320;
      snap.height = 320;
      const sctx = snap.getContext('2d');
      try {
        const dummyApi = makeGameApi(game, { preview: true });
        const inst = game.create(dummyApi);
        const dummyInput = {
          left: false, right: false, up: false, down: false, action: false,
          actionJustPressed: false, leftJustPressed: false, rightJustPressed: false,
          upJustPressed: false, downJustPressed: false, pointerX: 0.5, pointerY: 0.5,
          pointerDown: false, pointerJustDown: false, dragDeltaX: 0
        };
        for (let i = 0; i < 4; i++) {
          if (inst.update) inst.update(0.032, dummyInput, 320, 320);
        }
        if (inst.draw) inst.draw(sctx, 320, 320);
        octx.drawImage(snap, 0, 48, 320, 192, 0, 0, 160, 96);
      } catch (e) {
        drawFallbackThumb(octx, 160, 96, game);
      }
      snap.width = 0;
      snap.height = 0;
    } else {
      drawFallbackThumb(octx, 160, 96, game);
    }

    const url = off.toDataURL('image/png');
    off.width = 0;
    off.height = 0;
    thumbDataCache.set(game.id, url);
    imgEl.src = url;
  }

  function drawFallbackThumb(ctx, w, h, game) {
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
    const out = [];
    const seen = new Set();

    manifest.forEach((m) => {
      if (registered.has(m.id)) {
        out.push(registered.get(m.id));
        seen.add(m.id);
      }
    });

    registered.forEach((pack, id) => {
      if (!seen.has(id)) out.push(pack);
    });
    return out;
  }

  function getOrderedAllGames() {
    const games = [];
    getOrderedPacks().forEach((p) => games.push(...p.games.filter((g) => !g.isBoss)));
    return games;
  }

  function getAllBosses() {
    return (window.DeweyBossRegistry && window.DeweyBossRegistry.bosses) || [];
  }

  function isPackEnabled(packId) {
    if (save.enabledPacks[packId] === undefined) return true;
    return !!save.enabledPacks[packId];
  }

  function getEnabledGamesPool() {
    const all = getOrderedAllGames();
    const filtered = all.filter((g) => isPackEnabled(g.packId));
    return filtered.length ? filtered : all;
  }

  function shuffleArray(arr, rngFn) {
    const out = arr.slice();
    const rand = rngFn || Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function seededRandom(seedNum) {
    let s = seedNum >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function getDailySeedNumber() {
    const str = todayStr().replace(/-/g, '');
    return parseInt(str, 10) || 20261229;
  }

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
          if (!Number.isNaN(idx) && idx !== runtime.activeIndex) {
            activateSlide(idx);
          }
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
      if (runtime.disguiseActive) {
        activateSlide(clamped);
        return;
      }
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

    if (runtime.disguiseActive) {
      mountCanvasIntoDisguise();
    } else if (runtime.activeSlide && sharedGameCanvas.parentElement !== runtime.activeSlide) {
      runtime.activeSlide.appendChild(sharedGameCanvas);
    }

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
      avatar: window.PixelStudio ? window.PixelStudio.getState().student : {},
      prof: window.PixelStudio ? window.PixelStudio.getState().professor : {},
      setScore(n) {
        if (isPreview) return;
        runtime.score = Math.max(0, Math.floor(n));
        updateScoreHUD();
      },
      addScore(delta) {
        if (isPreview) return;
        runtime.score = Math.max(0, runtime.score + Math.floor(delta));
        if (runtime.docket.active) runtime.docket.runScore += Math.floor(delta);
        updateScoreHUD();
      },
      win() {
        if (isPreview) return;
        if (runtime.mode !== 'regular') {
          if (runtime.docket.outcome === null) {
            runtime.docket.outcome = 'win';
            sfx('win');
          }
        } else {
          runtime.score += 250;
          updateScoreHUD();
          sfx('win');
        }
      },
      lose() {
        if (isPreview) return;
        if (runtime.mode !== 'regular') {
          if (runtime.docket.outcome === null) {
            runtime.docket.outcome = 'lose';
            sfx('fail');
          }
        } else if (!runtime.gameOver) {
          runtime.gameOver = true;
          runtime.gameOverLock = 1.25;
          finalizeRegularRun();
        }
      },
      sfx(type) { if (!isPreview) sfx(type); },
      shake() { if (!isPreview) triggerScreenShake(); },
      drawAvatar(ctx, x, y, scale, mood) {
        if (window.PixelStudio) {
          window.PixelStudio.drawCharacter(ctx, 'student', window.PixelStudio.getState().student, x, y, scale || 1.6, { mood: mood || 'calm', frame: runtime.frame });
        }
      },
      drawProf(ctx, x, y, scale, mood) {
        if (window.PixelStudio) {
          window.PixelStudio.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, x, y, scale || 1.6, { mood: mood || 'calm', frame: runtime.frame });
        }
      }
    };
  }

  function startCurrentGameInstance(skipControlsBanner) {
    const game = runtime.activeGame;
    if (!game) return;

    runtime.score = 0;
    runtime.gameOver = false;
    runtime.gameOverLock = 0;
    runtime.bossDefeated = false;
    runtime.activeBossEngine = null;
    runtime.activeInstance = null;
    resetHeldInputs();

    if (game.isBoss && window.BossEncounterEngine) {
      runtime.activeBossEngine = new window.BossEncounterEngine(game, {
        isNightMode: save.dayMode === 'night',
        drawProf: (ctx, x, y, sc, mood) =>
          window.PixelStudio?.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, x, y, sc, { mood, frame: runtime.frame }),
        drawAvatar: (ctx, x, y, sc, mood) =>
          window.PixelStudio?.drawCharacter(ctx, 'student', window.PixelStudio.getState().student, x, y, sc, { mood, frame: runtime.frame }),
        onVictory: (bossCfg) => handleBossVictory(bossCfg),
        onDefeat: (bossCfg) => handleBossDefeat(bossCfg)
      });
    } else {
      const api = makeGameApi(game);
      runtime.activeInstance = typeof game.create === 'function' ? game.create(api) : null;
    }

    const titleEl = document.getElementById('hud-game-title');
    const hintEl = document.getElementById('hud-control-hint');
    const controlText = isMobileViewport()
      ? mobileHintFor(game.mobileControl)
      : game.controlsHint;

    if (titleEl) titleEl.textContent = game.isBoss ? `BOSS: ${game.title}` : game.title;
    if (hintEl) {
      hintEl.textContent = isMobileViewport()
        ? `${controlText} • SWIPE ↑ NEXT`
        : `${controlText} • ↑/↓ NEXT GAME`;
    }

    const pgBanner = document.getElementById('pregame-controls-banner');
    if (runtime.started && runtime.mode === 'regular' && !runtime.disguiseActive && !skipControlsBanner && pgBanner) {
      runtime.awaitingStart = true;
      document.getElementById('pg-ctrl-title').textContent = game.title;
      document.getElementById('pg-ctrl-keys').textContent = controlText;
      document.getElementById('pg-ctrl-sub').textContent = isMobileViewport()
        ? 'TAP SCREEN TO START!'
        : 'PRESS [SPACE] / GAME KEY OR CLICK TO START!';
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
      ctx.save();
      try { runtime.activeBossEngine.render(ctx, w, h); } catch (e) {}
      ctx.restore();
    } else if (runtime.activeInstance && typeof runtime.activeInstance.draw === 'function') {
      const { w, h } = syncCanvasSize(sharedGameCanvas);
      const ctx = sharedGameCanvas.getContext('2d');
      ctx.save();
      try { runtime.activeInstance.draw(ctx, w, h); } catch (e) {}
      ctx.restore();
    }

    if (runtime.started) {
      save.stats.gamesPlayed++;
      persistSave();
    }
  }

  function handleBossVictory(bossCfg) {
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
      runtime.docket.outcome = 'win';
    } else {
      // Games tab single-game replay: 0 Boss XP / cosmetic rewards
      sfx('win');
      toast(`${bossCfg.title} CLEARED! (BEAT IN DOCKET FOR XP)`);
      runtime.gameOver = true;
      runtime.gameOverLock = 0.8;
    }
  }

  function handleBossDefeat(bossCfg) {
    runtime.bossDefeated = true;
    sfx('fail');
    triggerScreenShake();
    if (runtime.docket.active) {
      runtime.docket.outcome = 'lose';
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

  function mobileHintFor() {
    return 'TAP / HOLD SCREEN FOR ACTION';
  }

  function finalizeRegularRun() {
    const game = runtime.activeGame;
    if (!game) return;
    if (game.isBoss) {
      if (runtime.doubleXpGames > 0) runtime.doubleXpGames--;
      updateHallStatusPill();
      updateScoreHUD();
      persistSave();
      return;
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
    updateHallStatusPill();
    updateScoreHUD();
    persistSave();
  }

  function updateScoreHUD() {
    const scoreEl = document.getElementById('hud-score');
    const hiEl = document.getElementById('hud-hiscore');
    const gMetrics = document.getElementById('gdoc-fig-metrics');
    const best = runtime.activeGame ? Math.max(save.highScores[runtime.activeGame.id] || 0, runtime.score) : 0;

    if (scoreEl) scoreEl.textContent = String(runtime.score);
    if (hiEl) hiEl.textContent = String(best);
    if (gMetrics) {
      const f = runtime.mode === 'regular' ? 1 : runtime.docket.stage;
      gMetrics.textContent = `M: ${runtime.score} | F: ${f}`;
    }
  }

  function syncCanvasSize(canvas) {
    if (!canvas) return { w: 360, h: 360 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(180, Math.round(rect.width || 420));
    const h = Math.max(44, Math.round(rect.height || 360));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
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
     ROCKET DOCKET & TURBO DOCKET ENGINE (9 REGULAR + 1 BOSS CADENCE)
     ======================================================================== */
  function buildPackNineQueue(packId) {
    const pack = window.DeweyArcade?.packs?.get(packId);
    const regulars = pack ? pack.games.filter((g) => !g.isBoss) : getEnabledGamesPool();
    return shuffleArray(regulars).slice(0, 9);
  }

  function startDocketMode(turbo) {
    closeNotepad();
    hideTitleScreen();

    runtime.mode = turbo ? 'turbo' : 'rocket';
    runtime.launchSource = turbo ? 'turbo_docket' : 'rocket_docket';
    document.body.classList.remove('mode-regular', 'mode-rocket-docket', 'mode-turbo-docket');
    document.body.classList.add(turbo ? 'mode-turbo-docket' : 'mode-rocket-docket');

    const packs = getOrderedPacks().filter((p) => isPackEnabled(p.id));
    const startPack = packs.length ? packs[Math.floor(Math.random() * packs.length)] : getOrderedPacks()[0];

    const d = runtime.docket;
    d.active = true;
    d.stage = 1;
    d.currentPackId = startPack ? startPack.id : 'pack-01';
    d.lives = 3;
    d.speed = turbo ? 1.45 : 1.0;
    d.inIntermission = false;
    d.introHold = 0;
    d.objectionHold = 0;
    d.readyPause = 0;
    d.gameOverScreen = false;
    d.outcome = null;
    d.runScore = 0;
    d.runXp = 0;
    d.runTokens = 0;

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
    runtime.mode = 'regular';
    runtime.launchSource = 'feed';
    runtime.docket.active = false;
    runtime.docket.inIntermission = false;
    runtime.docket.gameOverScreen = false;
    runtime.docket.introHold = 0;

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
    d.timeLeft = d.duration;
    d.outcome = null;
    d.objectionHold = 0;
    d.lastTickBeat = 4;
    d.introHold = turbo ? 1.05 : 1.35;

    if (d.isBoss && window.DeweyBossRegistry) {
      // Stage 10, 20, 30... -> Launch THIS pack's matching Boss
      const boss = window.DeweyBossRegistry.getBossForPack(d.currentPackId) || window.DeweyBossRegistry.bosses[0];
      runtime.activeGame = boss;
      startCurrentGameInstance(true);
    } else {
      // Stage 11, 21, 31... -> Rotate to a brand new random pack and build its 9-game queue
      if (d.stage > 1 && d.stage % 10 === 1) {
        const packs = getOrderedPacks().filter((p) => isPackEnabled(p.id) && p.id !== d.currentPackId);
        const nextPack = packs.length ? packs[Math.floor(Math.random() * packs.length)] : getOrderedPacks()[0];
        d.currentPackId = nextPack ? nextPack.id : 'pack-01';
        buildFeed(buildPackNineQueue(d.currentPackId));
      }
      const idxInPack = (d.stage - 1) % 10; // 0..8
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
      window.PixelStudio.renderBottomTimer(tCanvas, {
        progress: 1, turbo, slammed: false, isBoss: d.isBoss, frame: d.frame
      });
    }

    if (runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) {
        gStatus.classList.remove('hidden');
        gStatus.textContent = `Exhibit #${String(d.stage).padStart(2, '0')} — ${cmd} (${hint})`;
      }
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
      const maxSlots = Math.max(3, d.lives);
      for (let i = 0; i < maxSlots; i++) {
        html += `<span class="hall-pass-ticket ${i < d.lives ? '' : 'lost'}"></span>`;
      }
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
        window.PixelStudio.renderIntermission(iCanvas, {
          kind: d.interKind,
          turbo: runtime.mode === 'turbo',
          t,
          frame: d.frame,
          stage: d.stage,
          speed: d.speed,
          lives: d.lives
        });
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
      if (d.introHold <= 0) {
        d.introHold = 0;
        document.getElementById('rd-banner-overlay')?.classList.add('hidden');
        resetHeldInputs();
      }
      return;
    }

    if (d.objectionHold > 0) {
      d.objectionHold -= dt;
      const tCanvas = document.getElementById('rd-timer-canvas');
      if (tCanvas && window.PixelStudio && !runtime.disguiseActive) {
        syncCanvasSize(tCanvas);
        window.PixelStudio.renderBottomTimer(tCanvas, {
          progress: 0,
          turbo: runtime.mode === 'turbo',
          slammed: true,
          isBoss: d.isBoss,
          frame: d.frame
        });
      }
      if (d.objectionHold <= 0) {
        document.getElementById('rd-objection-burst')?.classList.add('hidden');
        concludeDocketStage(d.outcome === 'win');
      }
      return;
    }

    if (!d.isBoss) {
      d.timeLeft -= dt;
      const progress = Math.max(0, d.timeLeft / d.duration);
      const secsLeft = Math.ceil(d.timeLeft);
      if (secsLeft <= 3 && secsLeft > 0 && secsLeft < d.lastTickBeat) {
        d.lastTickBeat = secsLeft;
        sfx('tick');
      }
      if (runtime.disguiseActive) {
        const fill = document.getElementById('gdoc-rd-progress-fill');
        if (fill) fill.style.width = `${(progress * 100).toFixed(1)}%`;
      } else if (window.PixelStudio) {
        const tCanvas = document.getElementById('rd-timer-canvas');
        syncCanvasSize(tCanvas);
        window.PixelStudio.renderBottomTimer(tCanvas, {
          progress,
          turbo: runtime.mode === 'turbo',
          slammed: false,
          isBoss: d.isBoss,
          frame: d.frame
        });
      }
    }

    if (d.outcome === 'win') {
      concludeDocketStage(true);
    } else if (d.outcome === 'lose') {
      concludeDocketStage(false);
    } else if (!d.isBoss && d.timeLeft <= 0) {
      d.timeLeft = 0;
      d.objectionHold = runtime.disguiseActive ? 0.35 : 0.72;
      sfx('slam');
      triggerScreenShake();
      if (!runtime.disguiseActive) {
        document.getElementById('rd-objection-burst')?.classList.remove('hidden');
      } else {
        const gStatus = document.getElementById('gdoc-rd-status');
        if (gStatus) gStatus.textContent = 'OBJECTION! — Evaluating Exhibit Result...';
      }
    }
  }

  function concludeDocketStage(won) {
    const d = runtime.docket;
    const turbo = runtime.mode === 'turbo';
    if (runtime.doubleXpGames > 0) runtime.doubleXpGames--;
    updateHallStatusPill();

    if (won) {
      if (!d.isBoss) {
        const rew = awardProgress(30, 8);
        d.runXp += rew.xpGain;
        d.runTokens += rew.tokGain;
      } else {
        if (d.lives < 4) d.lives++;
        if (turbo) save.stats.turboClears++;
        toast('BOSS DOCKET CLEARED! +1 HALL PASS');
      }
      if (d.stage > save.stats.bestDocketStreak) save.stats.bestDocketStreak = d.stage;
      d.stage++;
    } else {
      d.lives = Math.max(0, d.lives - 1);
      sfx('fail');
      triggerScreenShake();
    }

    persistSave();
    updateDocketHUD();

    let kind = won ? 'win' : 'loss';
    let stamp = won ? 'SUSTAINED!' : 'OVERRULED!';
    let sub = won ? `ADVANCING TO DOCKET #${String(d.stage).padStart(2, '0')}` : `HALL PASSES LEFT: ${d.lives}`;

    if (d.lives <= 0) {
      kind = 'loss'; stamp = 'OUT OF PASSES!'; sub = 'CALCULATING FINAL VERDICT...';
    } else if (won && d.stage % 10 === 0) {
      kind = 'boss'; stamp = 'BOSS DOCKET!'; sub = 'DEFEAT THE PROFESSOR FOR +1 HALL PASS!';
    } else if (won && (d.stage - 1) % 4 === 0) {
      kind = 'speed'; stamp = turbo ? 'TURBO SPEED UP!' : 'SPEED UP!'; sub = 'FASTER CHALK RAIL — LOCK IN!';
    }

    d.inIntermission = true;
    d.interKind = kind;
    d.interElapsed = 0;
    d.interDuration = !won ? (turbo ? 1.65 : 2.1) : (turbo ? 1.35 : 1.85);

    if (runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) gStatus.textContent = `Updating Exhibit #${String(d.stage).padStart(2, '0')}... [${stamp}]`;
    } else {
      const inter = document.getElementById('rd-intermission');
      const stampEl = document.getElementById('rd-inter-stamp');
      const subEl = document.getElementById('rd-inter-sub');
      const lostBanner = document.getElementById('rd-life-lost-alert');
      const lostRem = document.getElementById('rd-life-lost-rem');

      if (stampEl) { stampEl.textContent = stamp; stampEl.className = `rd-inter-stamp ${kind}`; }
      if (subEl) subEl.textContent = sub;

      if (lostBanner) {
        if (!won) {
          if (lostRem) {
            lostRem.textContent = d.lives > 0
              ? `${d.lives} HALL ${d.lives === 1 ? 'PASS' : 'PASSES'} REMAINING`
              : '0 HALL PASSES LEFT — CASE DISMISSED!';
          }
          lostBanner.classList.remove('hidden');
        } else {
          lostBanner.classList.add('hidden');
        }
      }
      inter?.classList.remove('hidden');
    }
  }

  function showDocketLoseScreen() {
    const d = runtime.docket;
    d.gameOverScreen = true;
    const cleared = Math.max(0, d.stage - 1);
    const wasTurbo = runtime.mode === 'turbo';
    if (runtime.disguiseActive) exitDisguiseMode();

    document.getElementById('rd-go-kicker').textContent = `${wasTurbo ? 'TURBO DOCKET' : 'ROCKET DOCKET'} • CASE DISMISSED`;
    document.getElementById('rd-go-stages').textContent = String(cleared);
    document.getElementById('rd-go-best').textContent = String(save.stats.bestDocketStreak);
    document.getElementById('rd-go-score').textContent = String(d.runScore);
    document.getElementById('rd-go-rewards').textContent = `+${d.runXp} XP / ★${d.runTokens}`;
    document.getElementById('rd-gameover-overlay')?.classList.remove('hidden');
  }

  /* ========================================================================
     SUSPICION, COLD CALLS & SECRET B-E-N-O UNLOCK
     ======================================================================== */
  function tickSuspicion(dt) {
    if (isMobileViewport() || !save.schoolMode || !save.profInRoom) return;
    if (!runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;

    if (runtime.glancingUp) {
      runtime.suspicion = Math.max(0, runtime.suspicion - 19 * dt);
    } else if (runtime.disguiseActive && runtime.fakeTyping) {
      runtime.suspicion = Math.max(0, runtime.suspicion - 15 * dt);
    } else {
      let rate = runtime.disguiseActive ? 1.05 : 2.35;
      if (input.action || input.left || input.right) rate *= 1.35;
      runtime.suspicion = Math.min(100, runtime.suspicion + rate * dt);
    }
    updateSuspicionUI();

    if (runtime.suspicion >= 100) {
      runtime.suspicion = 100;
      updateSuspicionUI();
      handleSuspicionMaxed();
    }
  }

  function updateSuspicionUI() {
    const pct = Math.round(runtime.suspicion);
    const pctEl = document.getElementById('hud-suspicion-pct');
    const barEl = document.getElementById('suspicion-bar-fill');
    const gPill = document.getElementById('gdoc-stealth-pill');
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    document.body.classList.toggle('suspicion-warn', pct >= 50 && pct < 80);
    document.body.classList.toggle('suspicion-danger', pct >= 80);
    if (gPill) {
      const stageWord = pct >= 85 ? 'Comment Pending' : pct >= 55 ? 'Viewing' : pct >= 25 ? 'Reviewing' : 'Editing';
      gPill.textContent = `${runtime.fakeTypeWordCount.toLocaleString()} words • ${stageWord} (${pct}%)`;
    }
    if (window.PixelStudio) {
      window.PixelStudio.setHallTelemetry({
        suspicion: runtime.suspicion,
        glancingUp: runtime.glancingUp,
        inClass: !!save.inClassValue,
        dayMode: save.dayMode,
        profInRoom: !!save.profInRoom && !!save.schoolMode,
        schoolMode: !!save.schoolMode
      });
    }
  }

  function updateHallStatusPill() {
    const pill = document.getElementById('hall-status-pill');
    if (!pill) return;
    if (runtime.doubleXpGames > 0) {
      pill.textContent = `DOUBLE-OR-NOTHING (${runtime.doubleXpGames} LEFT • 2× XP & TOKENS)`;
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }

  function handleSuspicionMaxed() {
    resetHeldInputs();
    if (save.inClassValue) triggerColdCall();
    else triggerRecoveryRoulette('100% SUSPICION • LAPTOP CONFISCATED!');
  }

  function checkSecretBypassCombo() {
    const comboHeld = heldKeyCodes.has('KeyB') && heldKeyCodes.has('KeyE') && heldKeyCodes.has('KeyN') && heldKeyCodes.has('KeyO');
    if (!comboHeld) return;

    if (runtime.paused && runtime.activePadTab === 'games' && !save.devBossUnlock) {
      save.devBossUnlock = true;
      persistSave();
      renderNotepadTab('games');
      sfx('win');
      toast('BENO OVERRIDE — ALL 20 BOSSES UNLOCKED!');
    }

    if (runtime.coldCallActive || save.lockoutUntil > Date.now()) {
      clearInterval(ccCountdownId);
      clearInterval(runtime.lockoutInterval);
      save.lockoutUntil = 0;
      persistSave();
      runtime.coldCallActive = false;
      runtime.activeColdCall = null;
      runtime.suspicion = 0;
      document.getElementById('coldcall-modal')?.classList.add('hidden');
      document.getElementById('gdoc-coldcall-card')?.classList.add('hidden');
      document.getElementById('gdoc-diagram-figure')?.classList.remove('hidden');
      if (runtime.docket.active) runtime.docket.readyPause = 1.0;
      updateSuspicionUI();
      sfx('win');
      toast('BENO OVERRIDE — COLD CALL LOCK BYPASSED!');
    }
  }

  let ccCountdownId = null;

  function getCustomProfName() {
    const raw = window.PixelStudio && window.PixelStudio.getState().professor.name;
    return (raw || 'PROF. STERLING').trim().toUpperCase();
  }

  function triggerColdCall() {
    if (runtime.coldCallActive || !window.ColdCallBank) return;
    runtime.coldCallActive = true;
    const board = window.PixelStudio ? window.PixelStudio.getActiveBoardSlide() : { subject: 'Torts', subtopic: 'Proximate Cause' };
    const question = window.ColdCallBank.pickQuestion(board, save.recentColdCalls);
    save.recentColdCalls.push(question.id);
    if (save.recentColdCalls.length > 20) save.recentColdCalls.shift();
    persistSave();

    runtime.activeColdCall = { question, profName: getCustomProfName(), timeLeft: 22, stage: 'question' };
    renderColdCallUI();

    clearInterval(ccCountdownId);
    ccCountdownId = setInterval(() => {
      if (!runtime.activeColdCall || runtime.activeColdCall.stage !== 'question') {
        clearInterval(ccCountdownId);
        return;
      }
      runtime.activeColdCall.timeLeft -= 0.1;
      const pct = Math.max(0, (runtime.activeColdCall.timeLeft / 22) * 100);
      const fill = document.getElementById('cc-timer-fill');
      if (fill) fill.style.width = `${pct}%`;
      const gTimer = document.getElementById('gdoc-cc-timer');
      if (gTimer) gTimer.textContent = `Resolves in ${Math.max(0, Math.ceil(runtime.activeColdCall.timeLeft))}s`;
      if (runtime.activeColdCall.timeLeft <= 0) {
        clearInterval(ccCountdownId);
        resolveColdCallAnswer(-1);
      }
    }, 100);
  }

  function renderColdCallUI() {
    const cc = runtime.activeColdCall;
    if (!cc) return;
    const profName = getCustomProfName();
    cc.profName = profName;
    const portrait = document.getElementById('coldcall-prof-canvas');
    if (window.PixelStudio && portrait) window.PixelStudio.drawPortrait(portrait, 'professor', window.PixelStudio.getState().professor, 'coldcall');
    const ccHead = document.getElementById('cc-prof-heading');
    if (ccHead) ccHead.textContent = `${profName} CALLED ON YOU!`;
    const lockLine = document.getElementById('cc-lockout-prof-line');
    if (lockLine) lockLine.textContent = `${profName} LOCKED YOUR ARCADE — PAY ATTENTION!`;

    const modal = document.getElementById('coldcall-modal');
    const gCard = document.getElementById('gdoc-coldcall-card');
    const gFig = document.getElementById('gdoc-diagram-figure');

    if (runtime.disguiseActive) {
      modal?.classList.add('hidden');
      renderStealthColdCallCard(cc);
      gCard?.classList.remove('hidden');
      if (cc.stage === 'lockout') gFig?.classList.add('hidden');
    } else {
      gCard?.classList.add('hidden');
      gFig?.classList.remove('hidden');
      renderDesktopColdCallModal(cc);
      modal?.classList.remove('hidden');
    }
  }

  function renderDesktopColdCallModal(cc) {
    const qStage = document.getElementById('cc-question-stage');
    const dStage = document.getElementById('cc-don-stage');
    const lStage = document.getElementById('cc-lockout-stage');
    qStage.classList.toggle('hidden', cc.stage !== 'question');
    dStage.classList.toggle('hidden', cc.stage !== 'don');
    lStage.classList.toggle('hidden', cc.stage !== 'lockout');

    if (cc.stage === 'question' && cc.question) {
      document.getElementById('cc-subject-tag').textContent = `COLD CALL • ${cc.question.subject.toUpperCase()} (${cc.question.rule})`;
      document.getElementById('cc-question-text').textContent = cc.question.q;
      const choicesEl = document.getElementById('cc-choices');
      choicesEl.innerHTML = '';
      const letters = ['A', 'B', 'C', 'D'];
      cc.question.choices.forEach((choiceText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cc-choice-btn';
        btn.textContent = `[ ${letters[idx]} ] ${choiceText}`;
        btn.onclick = () => resolveColdCallAnswer(idx);
        choicesEl.appendChild(btn);
      });
    } else if (cc.stage === 'don') {
      document.getElementById('btn-cc-safe').onclick = finishColdCallSafeReset;
      document.getElementById('btn-cc-double').onclick = finishColdCallDoubleOrNothing;
    } else if (cc.stage === 'lockout') {
      bindDesktopLockoutNotes();
    }
  }

  function renderStealthColdCallCard(cc) {
    const author = document.getElementById('gdoc-cc-author');
    const timer = document.getElementById('gdoc-cc-timer');
    const body = document.getElementById('gdoc-cc-body');
    if (!body) return;
    if (cc.stage === 'question' && cc.question) {
      author.textContent = `Comment from ${cc.profName} — ${cc.question.subject} (${cc.question.rule})`;
      timer.textContent = `Resolves in ${Math.max(0, Math.ceil(cc.timeLeft))}s`;
      body.innerHTML = `<p style="margin:0 0 8px;"><strong>Question:</strong> ${escapeHtml(cc.question.q)}</p>`;
      const letters = ['A', 'B', 'C', 'D'];
      cc.question.choices.forEach((choiceText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gdoc-comment-choice';
        btn.textContent = `${letters[idx]}. ${choiceText}`;
        btn.onclick = () => resolveColdCallAnswer(idx);
        body.appendChild(btn);
      });
    } else if (cc.stage === 'don') {
      author.textContent = `Comment from ${cc.profName} — Verified`;
      timer.textContent = 'Resolved';
      body.innerHTML = `
        <p style="margin:0 0 6px;"><strong>Correct:</strong> ${escapeHtml(cc.question ? cc.question.explanation : '')}</p>
        <button type="button" class="gdoc-comment-btn" id="gdoc-btn-safe">Keep Safe Reset (50%)</button>
        <button type="button" class="gdoc-comment-btn" id="gdoc-btn-don">Double or Nothing (Spin Heist Wheel)</button>
      `;
      body.querySelector('#gdoc-btn-safe').onclick = finishColdCallSafeReset;
      body.querySelector('#gdoc-btn-don').onclick = finishColdCallDoubleOrNothing;
    } else if (cc.stage === 'lockout') {
      author.textContent = `${cc.profName} — Document Temporarily Read-Only`;
      body.innerHTML = `
        <p style="margin:0 0 6px;">Paste 60+ words of class notes to re-enable Figure 2.1:</p>
        <textarea id="gdoc-lock-notes" rows="4" style="width:100%;font-family:Georgia,serif;font-size:12px;padding:6px;border:1px solid #94a3b8;"></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
          <span id="gdoc-lock-status" style="font-size:11px;color:#5f6368;">Review timer active...</span>
          <button type="button" class="gdoc-comment-btn" id="gdoc-lock-btn" disabled>Verify &amp; Resume</button>
        </div>
      `;
      bindStealthLockoutNotes();
    }
  }

  function resolveColdCallAnswer(pickedIdx) {
    clearInterval(ccCountdownId);
    const cc = runtime.activeColdCall;
    if (!cc || !cc.question) return;
    if (pickedIdx === cc.question.answer) {
      save.stats.coldCallsSurvived++;
      awardProgress(65, 20);
      persistSave();
      cc.stage = 'don';
      renderColdCallUI();
    } else {
      save.stats.coldCallsMissed++;
      save.lockoutUntil = Date.now() + 20 * 60 * 1000;
      persistSave();
      cc.stage = 'lockout';
      startLockoutTicker();
      renderColdCallUI();
    }
  }

  function finishColdCallSafeReset() {
    runtime.suspicion = 50; runtime.coldCallActive = false; runtime.activeColdCall = null;
    document.getElementById('coldcall-modal')?.classList.add('hidden');
    document.getElementById('gdoc-coldcall-card')?.classList.add('hidden');
    if (runtime.docket.active) runtime.docket.readyPause = 1.0;
    updateSuspicionUI();
    toast('COLD CALL SURVIVED — SUSPICION RESET TO 50%');
  }

  function finishColdCallDoubleOrNothing() {
    runtime.suspicion = 0; runtime.doubleXpGames = 3; runtime.coldCallActive = false; runtime.activeColdCall = null;
    document.getElementById('coldcall-modal')?.classList.add('hidden');
    document.getElementById('gdoc-coldcall-card')?.classList.add('hidden');
    if (runtime.disguiseActive) exitDisguiseMode();
    updateSuspicionUI(); updateHallStatusPill();
    triggerRecoveryRoulette('DOUBLE-OR-NOTHING • WIN HEIST FOR 0% + 2× XP!');
  }

  function startLockoutTicker() {
    clearInterval(runtime.lockoutInterval);
    runtime.lockoutInterval = setInterval(updateLockoutDisplay, 1000);
  }

  function updateLockoutDisplay() {
    const rem = Math.max(0, Math.ceil((save.lockoutUntil - Date.now()) / 1000));
    const clockEl = document.getElementById('cc-lockout-clock');
    if (clockEl) clockEl.textContent = formatMMSS(rem);
    const gTimer = document.getElementById('gdoc-cc-timer');
    if (gTimer && runtime.activeColdCall && runtime.activeColdCall.stage === 'lockout') gTimer.textContent = `Read-Only (${formatMMSS(rem)})`;

    const deskNotes = document.getElementById('cc-notes-input');
    const deskStatus = document.getElementById('cc-notes-status');
    const deskBtn = document.getElementById('btn-cc-unlock');
    if (deskNotes && deskStatus && deskBtn) {
      const res = window.ColdCallBank.verifyClassNotes(deskNotes.value);
      deskStatus.textContent = rem > 0 ? `Wait out timer (${formatMMSS(rem)}). Notes: ${res.wordCount}/60 words.` : res.message;
      deskBtn.disabled = rem > 0 || !res.ok;
    }
  }

  function completeLockoutUnlock() {
    save.lockoutUntil = 0; persistSave(); clearInterval(runtime.lockoutInterval);
    runtime.suspicion = 0; runtime.coldCallActive = false; runtime.activeColdCall = null;
    document.getElementById('coldcall-modal')?.classList.add('hidden');
    document.getElementById('gdoc-coldcall-card')?.classList.add('hidden');
    document.getElementById('gdoc-diagram-figure')?.classList.remove('hidden');
    if (runtime.docket.active) runtime.docket.readyPause = 1.0;
    updateSuspicionUI();
    toast('CLASS NOTES VERIFIED — LAPTOP UNLOCKED!');
  }

  function bindDesktopLockoutNotes() {
    const notesEl = document.getElementById('cc-notes-input');
    const unlockBtn = document.getElementById('btn-cc-unlock');
    if (notesEl) notesEl.oninput = updateLockoutDisplay;
    if (unlockBtn) unlockBtn.onclick = completeLockoutUnlock;
    updateLockoutDisplay();
  }

  function bindStealthLockoutNotes() {
    const notesEl = document.getElementById('gdoc-lock-notes');
    const unlockBtn = document.getElementById('gdoc-lock-btn');
    if (notesEl) notesEl.oninput = () => {
      const res = window.ColdCallBank.verifyClassNotes(notesEl.value);
      const rem = Math.max(0, Math.ceil((save.lockoutUntil - Date.now()) / 1000));
      if (unlockBtn) unlockBtn.disabled = rem > 0 || !res.ok;
    };
    if (unlockBtn) unlockBtn.onclick = completeLockoutUnlock;
  }

  const RECOVERY_HEISTS = [
    { key: 'swipe', short: 'DESK SWIPE', label: 'DESK SWIPE HEIST', col: '#ef4444', desc: 'Mash [SPACE] ONLY while the professor faces the board!' },
    { key: 'chalk', short: 'CHALK DODGE', label: 'CHALK STORM DODGE', col: '#f59e0b', desc: 'Dodge chalk with [A / D] for 5.5s!' },
    { key: 'stealth', short: 'AISLE SNEAK', label: 'HALLWAY GAZE SNEAK', col: '#22c55e', desc: 'Hold [W / SPACE] between sweeping beams!' },
    { key: 'locker', short: 'LOCKER CRACK', label: 'CONFISCATION LOCKER', col: '#3b82f6', desc: 'Lock all 3 tumblers in gold with [SPACE]!' },
    { key: 'decoy', short: 'DECOY TOSS', label: 'PAPER BALL DECOY', col: '#a855f7', desc: 'Stop cursor in green with [SPACE]!' }
  ];

  function drawRouletteWheel(canvas, angle) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - 12;
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
    const slice = (Math.PI * 2) / RECOVERY_HEISTS.length;
    RECOVERY_HEISTS.forEach((h, i) => {
      ctx.fillStyle = h.col;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * slice, (i + 1) * slice); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }

  function triggerRecoveryRoulette(kickerText) {
    if (runtime.detentionActive) return;
    if (runtime.disguiseActive) exitDisguiseMode();
    runtime.detentionActive = true;
    const chosenIdx = Math.floor(Math.random() * RECOVERY_HEISTS.length);
    const chosen = RECOVERY_HEISTS[chosenIdx];
    const modal = document.getElementById('detention-modal');
    document.getElementById('det-kicker').textContent = kickerText || '100% SUSPICION • LAPTOP CONFISCATED!';
    document.getElementById('det-title').textContent = chosen.label;
    document.getElementById('det-desc').textContent = chosen.desc;
    const wheelCanvas = document.getElementById('det-wheel-canvas');
    const startBtn = document.getElementById('btn-det-start-game');
    document.getElementById('det-wheel-wrap').classList.remove('hidden');
    document.getElementById('det-stage-wrap').classList.add('hidden');
    startBtn.classList.add('hidden');
    document.getElementById('btn-det-continue').classList.add('hidden');
    modal.classList.remove('hidden');

    const startTs = performance.now();
    function spin(now) {
      const u = Math.min(1, (now - startTs) / 1400);
      drawRouletteWheel(wheelCanvas, (1 - Math.pow(1 - u, 3)) * Math.PI * 8);
      if (u < 1) requestAnimationFrame(spin);
      else {
        startBtn.textContent = `PLAY: ${chosen.short}`;
        startBtn.classList.remove('hidden');
        startBtn.onclick = () => {
          document.getElementById('det-wheel-wrap').classList.add('hidden');
          startBtn.classList.add('hidden');
          finishRecoveryHeist(true);
        };
      }
    }
    requestAnimationFrame(spin);
  }

  function finishRecoveryHeist(won) {
    const contBtn = document.getElementById('btn-det-continue');
    if (won) {
      save.stats.heistsWon++;
      awardProgress(55, 18);
      persistSave();
      contBtn.textContent = 'CLAIM LAPTOP & RETURN TO DESK';
      contBtn.classList.remove('hidden');
      contBtn.onclick = () => {
        runtime.detentionActive = false; runtime.suspicion = 0;
        document.getElementById('detention-modal')?.classList.add('hidden');
        if (runtime.docket.active) runtime.docket.readyPause = 1.0;
        updateSuspicionUI(); updateHallStatusPill();
      };
    }
  }

  function toggleDisguiseMode() {
    if (isMobileViewport() || !save.schoolMode || runtime.detentionActive) return;
    if (runtime.disguiseActive) exitDisguiseMode();
    else enterDisguiseMode();
  }

  function enterDisguiseMode() {
    closeNotepad(); hideTitleScreen();
    runtime.disguiseActive = true; runtime.fakeTyping = false;
    document.body.classList.add('disguise-active');
    document.getElementById('disguise-shell')?.classList.remove('hidden');
    syncDisguiseOutlineWithBoard();
    mountCanvasIntoDisguise();
    if (runtime.coldCallActive && runtime.activeColdCall) renderColdCallUI();
    document.title = 'Class_Outline_Notes - Google Docs';
    const fav = document.getElementById('dynamic-favicon');
    if (fav) fav.href = GDOC_FAVICON;
  }

  function exitDisguiseMode() {
    runtime.disguiseActive = false; runtime.fakeTyping = false;
    document.body.classList.remove('disguise-active');
    document.getElementById('disguise-shell')?.classList.add('hidden');
    restoreCanvasFromDisguise();
    if (runtime.coldCallActive && runtime.activeColdCall) renderColdCallUI();
    document.title = ORIGINAL_TITLE;
    const fav = document.getElementById('dynamic-favicon');
    if (fav) fav.href = ARCADE_FAVICON;
  }

  function mountCanvasIntoDisguise() {
    const slot = document.getElementById('disguise-game-slot');
    if (!slot) return;
    slot.innerHTML = ''; slot.appendChild(sharedGameCanvas); syncCanvasSize(sharedGameCanvas);
  }

  function restoreCanvasFromDisguise() {
    if (runtime.activeSlide && sharedGameCanvas.parentElement !== runtime.activeSlide) {
      runtime.activeSlide.appendChild(sharedGameCanvas); syncCanvasSize(sharedGameCanvas);
    }
  }

  function syncDisguiseOutlineWithBoard() {
    if (!window.ColdCallBank) return;
    const subject = runtime.currentBoardSlide ? runtime.currentBoardSlide.subject : 'Torts';
    const prose = window.ColdCallBank.getOutlineProse(subject);
    const topEl = document.getElementById('gdoc-outline-top');
    const botEl = document.getElementById('gdoc-outline-bottom');
    if (topEl) topEl.innerHTML = prose.topHtml;
    if (botEl) botEl.innerHTML = prose.bottomHtml;
  }

  function toggleFakeTyping() {
    runtime.fakeTyping = !runtime.fakeTyping;
    document.getElementById('gdoc-faketype-box')?.classList.toggle('hidden', !runtime.fakeTyping);
  }

  function advanceFakeTyping() {
    if (!window.ColdCallBank) return;
    const stream = window.ColdCallBank.getFakeTypeText(runtime.currentBoardSlide?.subject || 'Torts');
    const target = document.getElementById('gdoc-faketype-output');
    if (!target) return;
    const chunk = stream.slice(runtime.fakeTypeCursor, runtime.fakeTypeCursor + 6);
    runtime.fakeTypeCursor = (runtime.fakeTypeCursor + 6) % stream.length;
    target.textContent += chunk;
    runtime.fakeTypeWordCount += (chunk.match(/\s/g) || []).length;
    runtime.suspicion = Math.max(0, runtime.suspicion - 1.6);
    updateSuspicionUI();
  }

  function openNotepad(tabKey) {
    if (runtime.coldCallActive || runtime.detentionActive) return;
    runtime.paused = true;
    runtime.activePadTab = tabKey || runtime.activePadTab || 'games';
    resetHeldInputs();
    document.getElementById('notepad-modal')?.classList.remove('hidden');
    if (window.PixelStudio) window.PixelStudio.renderMarginDoodles(isUnlocked);
    updateRankUI();
    renderNotepadTab(runtime.activePadTab);
  }

  function closeNotepad() {
    runtime.paused = false;
    document.getElementById('notepad-modal')?.classList.add('hidden');
  }

  function updateRankUI() {
    const info = getRankInfo(save.xp);
    const rankEl = document.getElementById('pad-rank-title');
    const fillEl = document.getElementById('pad-xp-fill');
    const xpEl = document.getElementById('pad-xp-text');
    const tokEl = document.getElementById('pad-tokens-text');
    if (rankEl) rankEl.textContent = `RANK ${info.level}: ${info.title}`;
    if (fillEl) fillEl.style.width = `${Math.round(info.progress * 100)}%`;
    if (xpEl) xpEl.textContent = `${info.xp} / ${info.nextXp} XP`;
    if (tokEl) tokEl.textContent = `★ ${save.tokens} TOKENS`;
  }

  function renderNotepadTab(tab) {
    runtime.activePadTab = tab;
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-pad-tab') === tab);
    });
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
      const box = page.querySelector('#save-code-box');
      box.value = code;
      navigator.clipboard?.writeText(code).catch(() => {});
      toast('SAVE CODE COPIED TO CLIPBOARD!');
    };

    page.querySelector('#btn-import-save').onclick = () => {
      const box = page.querySelector('#save-code-box');
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(box.value.trim()))));
        if (decoded.save) { save = Object.assign(cloneObj(DEFAULT_SAVE), decoded.save); persistSave(); }
        if (decoded.avatars && window.PixelStudio) window.PixelStudio.setState(decoded.avatars);
        applyEnvironmentClasses();
        toast('SAVE CODE IMPORTED!');
        renderStatsTab(page);
      } catch (e) { toast('INVALID SAVE CODE'); }
    };

    page.querySelector('#btn-launch-daily-stats').onclick = () => startDailySeed();
  }

  function renderDocketTab(page) {
    page.innerHTML = `
      <div class="ink-grid-2">
        <div class="ink-box">
          <h3>ROCKET DOCKET</h3>
          <button type="button" class="ink-btn active" id="btn-start-rocket">LAUNCH ROCKET DOCKET</button>
        </div>
        <div class="ink-box">
          <h3>TURBO DOCKET (2.5× XP)</h3>
          <button type="button" class="ink-btn active" id="btn-start-turbo">LAUNCH TURBO DOCKET</button>
        </div>
      </div>
    `;
    page.querySelector('#btn-start-rocket').onclick = () => startDocketMode(false);
    page.querySelector('#btn-start-turbo').onclick = () => startDocketMode(true);
  }

  function renderGameSelectTab(page) {
    const orderedPacks = getOrderedPacks();
    const allGames = getOrderedAllGames();
    const allBosses = getAllBosses();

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

    page.querySelectorAll('[data-gs-mode]').forEach((btn) => {
      btn.onclick = () => {
        runtime.gsFilterMode = btn.getAttribute('data-gs-mode');
        renderGameSelectTab(page);
      };
    });

    page.querySelector('#gs-pack-dropdown').addEventListener('change', (e) => {
      runtime.gsSelectedPack = e.target.value;
      if (runtime.gsSelectedPack !== 'ALL') runtime.gsFilterMode = 'pack';
      populateGameSelectBody(page.querySelector('#gs-results-body'));
    });

    page.querySelector('#gs-search-input').addEventListener('input', (e) => {
      runtime.gsSearch = e.target.value;
      populateGameSelectBody(page.querySelector('#gs-results-body'));
    });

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
      const bosses = getAllBosses().filter((b) => !q || `${b.title} ${b.packName} ${b.packNum}`.toLowerCase().includes(q));
      const grid = document.createElement('div');
      grid.className = 'gs-card-grid';
      bosses.forEach((b) => grid.appendChild(createGameSelectCard(b, true)));
      body.appendChild(grid);
      return;
    }

    const matches = (g) => {
      if (runtime.gsFilterMode === 'fav' && !save.favorites.includes(g.id)) return false;
      if (runtime.gsSelectedPack !== 'ALL' && g.packId !== runtime.gsSelectedPack) return false;
      if (!q) return true;
      return `${g.title} ${g.desc} ${g.packName} ${g.packNum}`.toLowerCase().includes(q);
    };

    if (runtime.gsFilterMode === 'pack') {
      const packs = getOrderedPacks().filter((p) => runtime.gsSelectedPack === 'ALL' || p.id === runtime.gsSelectedPack);
      packs.forEach((pack) => {
        const games = pack.games.filter(matches);
        if (!games.length) return;
        const sec = document.createElement('section');
        sec.className = 'gs-pack-section';
        sec.innerHTML = `<div class="gs-pack-head"><h3>${escapeHtml(pack.num)}: ${escapeHtml(pack.name)}</h3></div>`;
        const grid = document.createElement('div');
        grid.className = 'gs-card-grid';
        games.forEach((g) => grid.appendChild(createGameSelectCard(g, false)));
        sec.appendChild(grid);
        body.appendChild(sec);
      });
    } else {
      const grid = document.createElement('div');
      grid.className = 'gs-card-grid';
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

  // Games Tab selections ALWAYS open in TikTok/single-game replay mode (never Rocket Docket, 0 boss XP)
  function launchSpecificGame(gameId) {
    closeNotepad();
    hideTitleScreen();
    runtime.dailySeedActive = false;
    exitDocketMode();
    runtime.launchSource = 'games_tab';

    const boss = window.DeweyBossRegistry?.getBossById(gameId);
    if (boss) {
      const rest = shuffleArray(getEnabledGamesPool());
      buildFeed([boss, ...rest], boss.id);
      return;
    }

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
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.gap = '6px';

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
        save.tokens -= item.cost;
        save.unlocked.push(item.id);
        persistSave();
        sfx('win');
        toast(`UNLOCKED: ${item.name}!`);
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
    c.width = 160;
    c.height = 90;
    c.className = 'shop-thumb-canvas';
    wrap.appendChild(c);
    if (window.PixelStudio && typeof window.PixelStudio.renderShopPreview === 'function') {
      window.PixelStudio.renderShopPreview(c, item);
    }
  }

  function startDailySeed() {
    closeNotepad(); hideTitleScreen(); exitDocketMode();
    runtime.dailySeedActive = true;
    const rng = seededRandom(getDailySeedNumber());
    buildFeed(shuffleArray(getOrderedAllGames(), rng).slice(0, 5));
  }

  function hideTitleScreen() {
    runtime.started = true;
    document.getElementById('arcade-title-screen')?.classList.add('hidden');
  }

  function toggleFavorite() {
    if (!runtime.activeGame) return;
    const id = runtime.activeGame.id;
    const idx = save.favorites.indexOf(id);
    if (idx >= 0) save.favorites.splice(idx, 1);
    else save.favorites.push(id);
    persistSave();
    updateFavoriteButtonUI();
  }

  function updateFavoriteButtonUI() {
    const btn = document.getElementById('btn-action-fav');
    if (!btn || !runtime.activeGame) return;
    btn.classList.toggle('favorited', save.favorites.includes(runtime.activeGame.id));
  }

  function shareCurrentGame() {
    if (!runtime.activeGame) return;
    const url = new URL(window.location.href);
    url.searchParams.set('game', runtime.activeGame.id);
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    toast('CHALLENGE LINK COPIED!');
  }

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

    document.getElementById('btn-inclass-yes')?.addEventListener('click', () => {
      save.inClassDate = todayStr(); save.inClassValue = true;
      configureAudioForClassStatus(true); persistSave();
      document.getElementById('inclass-modal')?.classList.add('hidden');
    });
    document.getElementById('btn-inclass-no')?.addEventListener('click', () => {
      save.inClassDate = todayStr(); save.inClassValue = false;
      configureAudioForClassStatus(false); persistSave();
      document.getElementById('inclass-modal')?.classList.add('hidden');
      unlockAudioGesture();
    });

    document.getElementById('btn-boot-regular')?.addEventListener('click', () => { hideTitleScreen(); exitDocketMode(); startCurrentGameInstance(); });
    document.getElementById('btn-boot-docket')?.addEventListener('click', () => startDocketMode(false));
    document.getElementById('btn-boot-select')?.addEventListener('click', () => openNotepad('games'));
    document.getElementById('btn-boot-daily')?.addEventListener('click', startDailySeed);
    document.getElementById('btn-boot-notepad')?.addEventListener('click', () => openNotepad('avatars'));

    document.getElementById('btn-rd-replay')?.addEventListener('click', () => startDocketMode(runtime.mode === 'turbo'));
    document.getElementById('btn-rd-select')?.addEventListener('click', () => { exitDocketMode(); openNotepad('games'); });
    document.getElementById('btn-rd-feed')?.addEventListener('click', () => { exitDocketMode(); buildFeed(shuffleArray(getEnabledGamesPool())); });

    document.getElementById('btn-action-fav')?.addEventListener('click', toggleFavorite);
    document.getElementById('btn-action-retry')?.addEventListener('click', () => {
      if (runtime.mode !== 'regular') startDocketMode(runtime.mode === 'turbo');
      else startCurrentGameInstance(true);
    });
    document.getElementById('btn-action-sound')?.addEventListener('click', toggleMute);
    document.getElementById('btn-action-share')?.addEventListener('click', shareCurrentGame);
    document.getElementById('btn-mobile-menu')?.addEventListener('click', () => openNotepad('games'));

    document.getElementById('desk-notepad')?.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-open-pad]');
      openNotepad(tabBtn ? tabBtn.getAttribute('data-open-pad') : 'games');
    });
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderNotepadTab(btn.getAttribute('data-pad-tab')));
    });
    document.getElementById('btn-close-notepad')?.addEventListener('click', closeNotepad);
    document.getElementById('btn-exit-disguise')?.addEventListener('click', toggleDisguiseMode);

    window.addEventListener('keydown', (e) => {
      heldKeyCodes.add(e.code);
      lightKeycap(e.code, true);
      checkSecretBypassCombo();

      const tag = document.activeElement && document.activeElement.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.code === 'Tab' || e.code === 'Backquote') && !runtime.detentionActive && (!isEditing || runtime.coldCallActive)) {
        e.preventDefault(); toggleDisguiseMode(); return;
      }
      if (runtime.coldCallActive) return;
      if (runtime.disguiseActive && runtime.fakeTyping) {
        if (e.code === 'Escape') { e.preventDefault(); toggleFakeTyping(); }
        else if (e.key.length === 1) { e.preventDefault(); advanceFakeTyping(); }
        return;
      }
      if (isEditing) { if (e.code === 'Escape' && runtime.paused) closeNotepad(); return; }
      if (e.code === 'Escape') {
        e.preventDefault();
        if (runtime.disguiseActive) toggleFakeTyping();
        else if (runtime.paused) closeNotepad();
        else openNotepad(runtime.activePadTab);
        return;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!isMobileViewport() && save.schoolMode && save.profInRoom && !runtime.disguiseActive && !runtime.paused) {
          runtime.glancingUp = true; document.body.classList.add('glancing-up');
          document.getElementById('glance-banner')?.classList.remove('hidden');
        }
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
      if (runtime.awaitingStart && ['Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault(); dismissPreGameBanner(); return;
      }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { e.preventDefault(); if (!input.left) input.leftJustPressed = true; input.left = true; }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') { e.preventDefault(); if (!input.right) input.rightJustPressed = true; input.right = true; }
      if (e.code === 'KeyW') { e.preventDefault(); if (!input.up) input.upJustPressed = true; input.up = true; }
      if (e.code === 'KeyS') { e.preventDefault(); if (!input.down) input.downJustPressed = true; input.down = true; }
      if (e.code === 'Space') {
        e.preventDefault();
        if (runtime.gameOver && runtime.mode === 'regular') { if (runtime.gameOverLock <= 0) startCurrentGameInstance(true); return; }
        if (runtime.activeBossEngine && !runtime.bossDefeated) runtime.activeBossEngine.onPointerDown();
        if (!input.action) input.actionJustPressed = true;
        input.action = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      heldKeyCodes.delete(e.code);
      lightKeycap(e.code, false);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        runtime.glancingUp = false; document.body.classList.remove('glancing-up');
        document.getElementById('glance-banner')?.classList.add('hidden');
      }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') input.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') input.right = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') input.up = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') input.down = false;
      if (e.code === 'Space') {
        input.action = false;
        if (runtime.activeBossEngine) runtime.activeBossEngine.onPointerUp();
      }
    });

    window.addEventListener('blur', () => { heldKeyCodes.clear(); resetHeldInputs(); });

    const screenEl = document.getElementById('laptop-screen');
    const disguiseSlot = document.getElementById('disguise-game-slot');
    let touchStartX = 0, touchStartY = 0, lastDragX = 0, horizLocked = false;

    function attachPointerSurface(el) {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, textarea, select, #arcade-title-screen, #rd-gameover-overlay')) return;
        if (!runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;
        if (runtime.awaitingStart) { dismissPreGameBanner(); return; }
        if (runtime.gameOver && runtime.mode === 'regular') { if (runtime.gameOverLock <= 0) startCurrentGameInstance(true); return; }

        if (runtime.activeBossEngine && !runtime.bossDefeated) {
          runtime.activeBossEngine.onPointerDown();
          return;
        }

        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        input.pointerX = Math.max(0, Math.min(1, nx));
        input.pointerY = Math.max(0, Math.min(1, ny));
        input.pointerDown = true; input.pointerJustDown = true;
        touchStartX = lastDragX = e.clientX; touchStartY = e.clientY; horizLocked = false;

        // Mobile strictly tap/hold only (no drag zones); desktop preserves per-game mobileControl
        const profile = isMobileViewport() ? 'tap-anywhere' : ((runtime.activeGame && runtime.activeGame.mobileControl) || 'tap-anywhere');
        if (profile === 'tap-zones') {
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
          const dxTotal = Math.abs(e.clientX - touchStartX);
          const dyTotal = Math.abs(e.clientY - touchStartY);
          if (!horizLocked && dxTotal > 10 && dxTotal > dyTotal * 1.25) horizLocked = true;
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

    attachPointerSurface(screenEl);
    attachPointerSurface(disguiseSlot);

    window.addEventListener('resize', () => { applyEnvironmentClasses(); syncCanvasSize(sharedGameCanvas); });
  }

  function lightKeycap(code, down) {
    const cap = document.querySelector(`#laptop-keyboard .keycap[data-key="${code}"]`);
    if (cap) cap.classList.toggle('pressed', down);
  }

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
      if (runtime.docket.active) tickDocket(dt);

      const docketRunning = !runtime.docket.active ||
        (!runtime.docket.inIntermission && !runtime.docket.gameOverScreen &&
         runtime.docket.introHold <= 0 && runtime.docket.objectionHold <= 0 && runtime.docket.readyPause <= 0);
      const canStepGame = !runtime.gameOver && !runtime.awaitingStart && docketRunning;

      if (runtime.activeBossEngine) {
        if (canStepGame) {
          try { runtime.activeBossEngine.update(dt); } catch (e) {}
        }
        ctx.save();
        try { runtime.activeBossEngine.render(ctx, w, h); } catch (e) {}
        ctx.restore();
      } else if (runtime.activeInstance) {
        if (canStepGame && typeof runtime.activeInstance.update === 'function') {
          try { runtime.activeInstance.update(dt, input, w, h); } catch (e) {}
        }
        ctx.save();
        try { runtime.activeInstance.draw(ctx, w, h); } catch (e) {}
        ctx.restore();
      }

      if (runtime.gameOver && runtime.mode === 'regular') {
        ctx.fillStyle = 'rgba(8, 11, 18, 0.80)';
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';
        ctx.fillStyle = runtime.bossDefeated ? '#f87171' : '#ef4444';
        ctx.font = 'bold 48px "Jersey 10", monospace';
        ctx.fillText(runtime.bossDefeated ? 'DEFEATED!' : 'YOU LOSE!', w / 2, h / 2 - 28);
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
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-msg'; el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escapeAttr(str) { return escapeHtml(str).replace(/"/g, '&quot;'); }

  async function boot() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
    bindEvents(); applyEnvironmentClasses();

    if (window.PixelStudio) {
      window.PixelStudio.setUnlockChecker(isUnlocked);
      window.PixelStudio.renderMarginDoodles(isUnlocked);
      window.PixelStudio.initLectureHall({
        onBoardChange(slide) { runtime.currentBoardSlide = slide; syncDisguiseOutlineWithBoard(); }
      });
    }

    updateRankUI();
    if (window.DeweyArcade) await window.DeweyArcade.loadAllAvailablePacks();

    const pool = shuffleArray(getEnabledGamesPool());
    buildFeed(pool);

    if (!isMobileViewport() && save.schoolMode && save.lockoutUntil > Date.now()) {
      hideTitleScreen();
      runtime.coldCallActive = true;
      runtime.activeColdCall = { question: null, profName: getCustomProfName(), timeLeft: 0, stage: 'lockout' };
      startLockoutTicker(); renderColdCallUI();
    }

    if (save.inClassDate !== todayStr()) document.getElementById('inclass-modal')?.classList.remove('hidden');
    else configureAudioForClassStatus(save.inClassValue);

    runtime.lastTs = performance.now();
    requestAnimationFrame(mainLoop);
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
