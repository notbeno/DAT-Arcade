/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — CORE RUNTIME ENGINE (arcade-core.js)
   Virtualized 60 FPS TikTok Feed • Rocket Docket & Turbo Docket •
   Bottom Chalk-Line Slam Timer • WarioWare Intermissions •
   Google Doc Disguise Mode • Cold Calls & Double-or-Nothing •
   5-Event Detention Roulette • Game Select Browser • XP Shop & Save Sync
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
    { id: 'doodle_rally', name: 'Blue Rally Margin Doodle', desc: 'Hand-inked WR Blue coupe in the notepad margin.', cost: 200, cat: 'DOODLE' },
    { id: 'doodle_coffee', name: 'Lecture Coffee Doodle', desc: 'Steaming 8 AM mug inked in the margin.', cost: 200, cat: 'DOODLE' },
    { id: 'doodle_pen', name: '0.7 Ink Pen Doodle', desc: 'Signature fine-point pen margin sketch.', cost: 250, cat: 'DOODLE' },
    { id: 'doodle_bag', name: 'Paper Bag Hero Doodle', desc: 'Iconic paper-bag sketch in the margin.', cost: 300, cat: 'DOODLE' },
    { id: 'pixel_shades', name: 'Pixel Deal-With-It Shades', desc: 'Unlockable Student Accessory #49.', cost: 350, cat: 'AVATAR' },
    { id: 'hair_anime', name: 'Crimson Anime Spikes', desc: 'Unlockable Student Hair #48.', cost: 400, cat: 'AVATAR' },
    { id: 'hair_teal', name: 'Neon Teal Wave', desc: 'Unlockable Student Hair #49.', cost: 400, cat: 'AVATAR' },
    { id: 'paper_bag_mask', name: 'Paper Bag Mask', desc: 'Wear the iconic cutout brown paper bag mask.', cost: 500, cat: 'AVATAR' },
    { id: 'outfit_champ', name: 'Champion Ring Bomber', desc: 'Teal & gold championship varsity jacket.', cost: 550, cat: 'AVATAR' },
    { id: 'gold_crown', name: 'Gold Arcade Crown', desc: 'Royal pixel crown for your student avatar.', cost: 600, cat: 'AVATAR' },
    { id: 'hair_super', name: 'Platinum Super Hair', desc: 'Golden spiked power-up hairstyle.', cost: 650, cat: 'AVATAR' },
    { id: 'judge_wig', name: 'Powdered Judge Wig', desc: 'Unlockable for BOTH Student & Professor!', cost: 750, cat: 'AVATAR' },
    { id: 'outfit_robe', name: 'Supreme Justice Robe', desc: 'Full courtroom robe with gold trim.', cost: 800, cat: 'AVATAR' }
  ];

  /* ========================================================================
     1. SAVE STATE & PROGRESSION
     ======================================================================== */
  const DEFAULT_SAVE = {
    xp: 0,
    tokens: 150,
    unlocked: [],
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
      detentionSpins: 0
    },
    inClassDate: null,
    inClassValue: true,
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
    return save.unlocked.includes(shopId);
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
  }

  function getRewardMultiplier() {
    let m = 1;
    if (runtime.mode === 'turbo') m *= 2.5;
    if (runtime.doubleXpGames > 0) m *= 2;
    if (runtime.exileGames > 0) m *= 2;
    return m;
  }

  /* ========================================================================
     2. AUDIO ENGINE (WEB AUDIO SYNTH + MOBILE SILENT-SWITCH POLICY)
     ======================================================================== */
  const audio = {
    ctx: null,
    muted: true,
    unlocked: false,
    silentAudioEl: null
  };

  function isMobileViewport() {
    return window.innerWidth <= 860 || (navigator.maxTouchPoints > 0 && window.innerWidth <= 920);
  }

  function configureAudioForClassStatus(inClass) {
    if (isMobileViewport()) {
      // Mobile: sound enabled by default; inClass controls physical silent switch bypass
      audio.muted = false;
      try {
        if ('audioSession' in navigator) {
          navigator.audioSession.type = inClass ? 'ambient' : 'playback';
        }
      } catch (e) {}
    } else {
      // Desktop: In Class starts strictly muted; Off-Duty unlocks audio
      audio.muted = !!inClass;
    }
    updateSoundButtonUI();
  }

  function unlockAudioGesture() {
    if (audio.unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !audio.ctx) audio.ctx = new AC();
      if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();

      // Mobile Off-Duty: tiny silent HTMLAudioElement unlocks WebKit playback channel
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
     3. RUNTIME STATE & INPUT MANAGER
     ======================================================================== */
  const runtime = {
    started: false,
    paused: false,
    mode: 'regular', // 'regular' | 'rocket' | 'turbo'
    dailySeedActive: false,
    dailyQueue: [],
    feedGames: [],
    activeIndex: 0,
    activeSlide: null,
    activeCanvas: null,
    activeGame: null,
    activeInstance: null,
    score: 0,
    gameOver: false,
    challengeTarget: null,

    // Desktop Stealth / Lecture Hall / Disguise
    suspicion: 0,
    glancingUp: false,
    disguiseActive: false,
    fakeTyping: false,
    fakeTypeCursor: 0,
    wireframeLockUntil: 0,
    exileGames: 0,
    doubleXpGames: 0,
    activeDebuff: null, // 'invert' | 'dust' | 'slips' | null
    currentBoardSlide: null,

    // Rocket Docket / Turbo Docket
    docket: {
      active: false,
      stage: 1,
      lives: 3,
      speed: 1.0,
      timeLeft: 5.5,
      duration: 5.5,
      outcome: null, // 'win' | 'lose' | null
      isBoss: false,
      inIntermission: false,
      interKind: 'win',
      interElapsed: 0,
      interDuration: 1.45,
      objectionHold: 0,
      readyPause: 0,
      frame: 0,
      lastTickBeat: 4
    },

    // Cold Call & Detention locks
    coldCallActive: false,
    detentionActive: false,
    lockoutInterval: null,

    // Game Select UI state
    gsFilterMode: 'pack', // 'pack' | 'all' | 'fav'
    gsSearch: '',
    activePadTab: 'avatars',

    // Frame timing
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
    clearJustPressed();
  }

  /* ========================================================================
     4. BUILT-IN FALLBACK GAME (ONLY IF PACKS HAVEN'T BEEN COMMITTED YET)
     ======================================================================== */
  function createFallbackStarterPack() {
    return {
      id: 'pack-00',
      num: 'STARTER',
      name: 'Starter Test Cartridge',
      accent: '#2dd4bf',
      games: [
        {
          id: 'starter-stack',
          title: 'STACK DROP',
          desc: 'Drop moving neon slabs with pixel precision to build a towering stack.',
          command: 'STACK 3!',
          mobileControl: 'tap-anywhere',
          controlsHint: 'SPACE / TAP TO DROP SLAB',
          create(api) {
            const blocks = [{ x: 110, w: 140 }];
            let mover = { x: 40, w: 140, dir: 1, speed: 185 * api.speed };
            let dropped = 0;
            let dead = false;
            return {
              update(dt, inp, w) {
                if (dead) return;
                mover.x += mover.dir * mover.speed * dt;
                if (mover.x < 16) { mover.x = 16; mover.dir = 1; }
                if (mover.x + mover.w > w - 16) { mover.x = w - 16 - mover.w; mover.dir = -1; }
                if (inp.actionJustPressed || inp.pointerJustDown) {
                  const prev = blocks[blocks.length - 1];
                  const left = Math.max(prev.x, mover.x);
                  const right = Math.min(prev.x + prev.w, mover.x + mover.w);
                  const overlap = right - left;
                  if (overlap < 10) {
                    dead = true;
                    api.sfx('fail');
                    api.lose();
                  } else {
                    blocks.push({ x: left, w: overlap });
                    dropped++;
                    api.addScore(100);
                    api.sfx('score');
                    mover.w = overlap;
                    mover.speed = Math.min(420, mover.speed + 16);
                    if (api.isDocket && dropped >= (api.mode === 'turbo' ? 3 : 2)) {
                      api.win();
                    }
                  }
                }
              },
              draw(ctx, w, h) {
                ctx.fillStyle = '#0b1120';
                ctx.fillRect(0, 0, w, h);
                const baseY = h - 74;
                const rowH = 22;
                const camShift = Math.max(0, (blocks.length - 7) * rowH);
                blocks.forEach((b, i) => {
                  const y = baseY - i * rowH + camShift;
                  ctx.fillStyle = i % 2 === 0 ? '#2dd4bf' : '#38bdf8';
                  ctx.fillRect(b.x, y, b.w, rowH - 3);
                });
                const curY = baseY - blocks.length * rowH + camShift;
                ctx.fillStyle = '#fbbf24';
                ctx.fillRect(mover.x, curY, mover.w, rowH - 3);
              }
            };
          }
        }
      ]
    };
  }

  /* ========================================================================
     5. PROCEDURAL THUMBNAIL CACHE FOR GAME SELECT CARDS
     ======================================================================== */
  const thumbCache = new Map();

  function renderGameThumbnail(canvas, game) {
    if (!canvas || !game) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (thumbCache.has(game.id)) {
      ctx.drawImage(thumbCache.get(game.id), 0, 0, w, h);
      return;
    }

    const off = document.createElement('canvas');
    off.width = 160;
    off.height = 96;
    const octx = off.getContext('2d');

    // Run either custom game thumbnail or snapshot frame #8 of the actual game!
    if (typeof game.drawThumb === 'function') {
      try {
        game.drawThumb(octx, off.width, off.height, game.accent || '#2dd4bf');
      } catch (e) {}
    } else if (typeof game.create === 'function') {
      try {
        const dummyApi = makeGameApi(game, { preview: true });
        const inst = game.create(dummyApi);
        const dummyInput = Object.assign({}, input, {
          left: false, right: false, up: false, down: false, action: false,
          actionJustPressed: false, pointerDown: false, pointerJustDown: false, dragDeltaX: 0
        });
        for (let i = 0; i < 6; i++) {
          if (inst.update) inst.update(0.032, dummyInput, 360, 360);
        }
        const snap = document.createElement('canvas');
        snap.width = 360;
        snap.height = 360;
        const sctx = snap.getContext('2d');
        if (inst.draw) inst.draw(sctx, 360, 360);
        octx.drawImage(snap, 0, 56, 360, 216, 0, 0, off.width, off.height);
      } catch (e) {
        drawFallbackThumb(octx, off.width, off.height, game);
      }
    } else {
      drawFallbackThumb(octx, off.width, off.height, game);
    }

    thumbCache.set(game.id, off);
    ctx.drawImage(off, 0, 0, w, h);
  }

  function drawFallbackThumb(ctx, w, h, game) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = game.accent || '#2dd4bf';
    ctx.fillRect(0, 0, w, 6);
    ctx.font = 'bold 14px "Silkscreen", monospace';
    ctx.fillText(game.packNum || 'ARCADE', 12, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px "Jersey 10", monospace';
    ctx.fillText((game.title || '').slice(0, 18), 12, 62);
  }

  /* ========================================================================
     6. FEED BUILDER & VIRTUALIZED GAME LIFECYCLE
     ======================================================================== */
  function isPackEnabled(packId) {
    if (save.enabledPacks[packId] === undefined) return true;
    return !!save.enabledPacks[packId];
  }

  function getEnabledGamesPool() {
    const all = window.DeweyArcade.games || [];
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
    return parseInt(str, 10) || 20261228;
  }

  let slideObserver = null;

  function buildFeed(gamesList, startGameId) {
    const feed = document.getElementById('arcade-feed');
    if (!feed) return;
    restoreCanvasFromDisguise();

    runtime.feedGames = gamesList.length ? gamesList.slice() : getEnabledGamesPool();
    feed.innerHTML = '';

    if (slideObserver) slideObserver.disconnect();

    runtime.feedGames.forEach((game, idx) => {
      const slide = document.createElement('div');
      slide.className = 'game-slide';
      slide.dataset.index = String(idx);
      slide.dataset.gameId = game.id;

      const canvas = document.createElement('canvas');
      canvas.className = 'game-canvas';
      slide.appendChild(canvas);
      feed.appendChild(slide);
    });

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
      target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    }
    if (instant) activateSlide(clamped);
  }

  function activateSlide(idx) {
    const feed = document.getElementById('arcade-feed');
    if (!feed || !runtime.feedGames[idx]) return;

    restoreCanvasFromDisguise();
    runtime.activeIndex = idx;
    runtime.activeSlide = feed.children[idx];
    runtime.activeCanvas = runtime.activeSlide.querySelector('canvas');
    runtime.activeGame = runtime.feedGames[idx];

    if (runtime.disguiseActive) {
      mountCanvasIntoDisguise();
    }

    startCurrentGameInstance();
  }

  function makeGameApi(game, opts) {
    opts = opts || {};
    const isPreview = !!opts.preview;
    const rng = runtime.dailySeedActive && !isPreview
      ? seededRandom(getDailySeedNumber() + runtime.activeIndex * 97 + runtime.docket.stage * 13)
      : Math.random;

    const speedMult = isPreview
      ? 1
      : (runtime.mode === 'regular' ? 1.0 : runtime.docket.speed) * (runtime.exileGames > 0 ? 1.4 : 1.0);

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

  function startCurrentGameInstance() {
    const game = runtime.activeGame;
    if (!game) return;

    runtime.score = 0;
    runtime.gameOver = false;
    resetHeldInputs();
    clearChaosDebuffUI();

    if (runtime.activeDebuff === 'slips') spawnDetentionSlips();

    const api = makeGameApi(game);
    runtime.activeInstance = typeof game.create === 'function' ? game.create(api) : null;

    // Update Top HUD & Hints
    const packBadge = document.getElementById('hud-pack-badge');
    const titleEl = document.getElementById('hud-game-title');
    const hintEl = document.getElementById('hud-control-hint');
    if (packBadge) packBadge.textContent = game.packNum || 'PACK';
    if (titleEl) titleEl.textContent = game.title;
    if (hintEl) {
      hintEl.textContent = isMobileViewport()
        ? `${mobileHintFor(game.mobileControl)} • SWIPE ↑ NEXT`
        : `${game.controlsHint} • ↑/↓ NEXT GAME`;
    }

    updateFavoriteButtonUI();
    updateScoreHUD();
    syncCanvasSize(runtime.activeCanvas);

    if (runtime.started) {
      save.stats.gamesPlayed++;
      persistSave();
    }
  }

  function mobileHintFor(profile) {
    if (profile === 'horiz-drag') return 'DRAG LEFT/RIGHT TO STEER';
    if (profile === 'tap-zones') return 'HOLD LEFT / RIGHT HALF TO MOVE';
    return 'TAP SCREEN FOR ACTION';
  }

  function finalizeRegularRun() {
    const game = runtime.activeGame;
    if (!game) return;
    const prevBest = save.highScores[game.id] || 0;
    if (runtime.score > prevBest) {
      save.highScores[game.id] = runtime.score;
      toast(`NEW PB ON ${game.title}: ${runtime.score}!`);
    }
    if (runtime.score > 0) {
      awardProgress(Math.min(120, 15 + Math.floor(runtime.score / 30)), Math.min(35, 5 + Math.floor(runtime.score / 100)));
    }
    consumePostGameModifiers();
    updateScoreHUD();
    persistSave();
  }

  function consumePostGameModifiers() {
    if (runtime.activeDebuff) {
      runtime.activeDebuff = null;
      clearChaosDebuffUI();
    }
    if (runtime.exileGames > 0) {
      runtime.exileGames--;
      if (runtime.exileGames === 0) {
        document.body.classList.remove('front-row-exile');
        toast('EXILE SURVIVED! BACK TO THE BACK ROW.');
      }
    }
    if (runtime.doubleXpGames > 0) {
      runtime.doubleXpGames--;
    }
    updateHallStatusPill();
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
      gMetrics.textContent = `METRIC: ${runtime.score} | FACTOR: ${f}`;
    }
  }

  function syncCanvasSize(canvas) {
    if (!canvas) return { w: 360, h: 360 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 420));
    const h = Math.max(200, Math.round(rect.height || 360));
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
     7. ROCKET DOCKET & TURBO DOCKET MODE ENGINE
        Bottom Chalk-Line Slam Timer + "OBJECTION!" Burst + Intermissions
     ======================================================================== */
  function startDocketMode(turbo) {
    closeNotepad();
    hideTitleScreen();

    runtime.mode = turbo ? 'turbo' : 'rocket';
    document.body.classList.remove('mode-regular', 'mode-rocket-docket', 'mode-turbo-docket');
    document.body.classList.add(turbo ? 'mode-turbo-docket' : 'mode-rocket-docket');

    const d = runtime.docket;
    d.active = true;
    d.stage = 1;
    d.lives = 3;
    d.speed = turbo ? 1.45 : 1.0;
    d.inIntermission = false;
    d.objectionHold = 0;
    d.readyPause = 0;
    d.outcome = null;

    document.getElementById('reg-hud-center')?.classList.add('hidden');
    document.getElementById('rd-hud-center')?.classList.remove('hidden');
    document.getElementById('rd-bottom-timer')?.classList.remove('hidden');

    const pill = document.getElementById('rd-mode-pill');
    if (pill) pill.textContent = turbo ? 'TURBO DOCKET • 2.5× XP' : 'ROCKET DOCKET';

    const pool = shuffleArray(getEnabledGamesPool());
    buildFeed(pool);
    launchDocketStage();
  }

  function exitDocketMode() {
    runtime.mode = 'regular';
    runtime.docket.active = false;
    runtime.docket.inIntermission = false;

    document.body.classList.remove('mode-rocket-docket', 'mode-turbo-docket');
    document.body.classList.add('mode-regular');

    document.getElementById('reg-hud-center')?.classList.remove('hidden');
    document.getElementById('rd-hud-center')?.classList.add('hidden');
    document.getElementById('rd-bottom-timer')?.classList.add('hidden');
    document.getElementById('rd-intermission')?.classList.add('hidden');
    document.getElementById('rd-banner-overlay')?.classList.add('hidden');
    document.getElementById('rd-objection-burst')?.classList.add('hidden');
    document.getElementById('gdoc-rd-progress-track')?.classList.add('hidden');
    document.getElementById('gdoc-rd-status')?.classList.add('hidden');
  }

  function launchDocketStage() {
    const d = runtime.docket;
    const turbo = runtime.mode === 'turbo';
    d.isBoss = (d.stage % 10 === 0);
    const tier = Math.floor((d.stage - 1) / 4);
    d.speed = turbo
      ? Math.min(2.2, 1.45 + tier * 0.14)
      : Math.min(1.85, 1.0 + tier * 0.13);

    const baseSec = d.isBoss ? (turbo ? 6.5 : 8.5) : (turbo ? 4.3 : 5.6);
    d.duration = Math.max(2.6, baseSec / (1 + tier * 0.12));
    d.timeLeft = d.duration;
    d.outcome = null;
    d.objectionHold = 0;
    d.lastTickBeat = 4;

    const nextIdx = (d.stage - 1) % runtime.feedGames.length;
    scrollToSlide(nextIdx, true);
    updateDocketHUD();

    // Show giant 2-word imperative command stamp!
    const banner = document.getElementById('rd-banner-overlay');
    const sub = document.getElementById('rd-banner-sub');
    const txt = document.getElementById('rd-banner-text');
    const cmd = (runtime.activeGame && runtime.activeGame.command) || 'WIN IT!';

    if (runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) {
        gStatus.classList.remove('hidden');
        gStatus.textContent = `Exhibit #${String(d.stage).padStart(2, '0')} — ${cmd} (Pass Reserve: ${d.lives})`;
      }
      document.getElementById('gdoc-rd-progress-track')?.classList.remove('hidden');
    } else if (banner && sub && txt) {
      sub.textContent = d.isBoss ? `BOSS DOCKET #${d.stage}` : `DOCKET #${String(d.stage).padStart(2, '0')}`;
      txt.textContent = cmd;
      banner.classList.remove('hidden');
      setTimeout(() => banner.classList.add('hidden'), turbo ? 620 : 820);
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
    if (!d.active) return;
    d.frame++;

    // Mid-rush return grace beat after surviving a Cold Call
    if (d.readyPause > 0) {
      d.readyPause -= dt;
      return;
    }

    // Active Case-Folder Intermission between microgames
    if (d.inIntermission) {
      d.interElapsed += dt;
      const t = Math.min(1, d.interElapsed / d.interDuration);
      if (!runtime.disguiseActive && window.PixelStudio) {
        window.PixelStudio.renderIntermission(document.getElementById('rd-intermission-canvas'), {
          kind: d.interKind,
          turbo: runtime.mode === 'turbo',
          t,
          frame: d.frame,
          stage: d.stage,
          speed: d.speed
        });
      }
      if (d.interElapsed >= d.interDuration) {
        d.inIntermission = false;
        document.getElementById('rd-intermission')?.classList.add('hidden');
        if (d.lives <= 0) {
          finishDocketRun();
        } else {
          launchDocketStage();
        }
      }
      return;
    }

    // Holding zero-second "OBJECTION!" comic burst
    if (d.objectionHold > 0) {
      d.objectionHold -= dt;
      if (window.PixelStudio && !runtime.disguiseActive) {
        window.PixelStudio.renderBottomTimer(document.getElementById('rd-timer-canvas'), {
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

    // Drain microgame clock
    d.timeLeft -= dt;
    const progress = Math.max(0, d.timeLeft / d.duration);

    // 3 - 2 - 1 tick audio
    const secsLeft = Math.ceil(d.timeLeft);
    if (secsLeft <= 3 && secsLeft > 0 && secsLeft < d.lastTickBeat) {
      d.lastTickBeat = secsLeft;
      sfx('tick');
    }

    // Render Bottom Chalk-Line Slam Timer (or monochrome Disguise ruler)
    if (runtime.disguiseActive) {
      const fill = document.getElementById('gdoc-rd-progress-fill');
      if (fill) fill.style.width = `${(progress * 100).toFixed(1)}%`;
    } else if (window.PixelStudio) {
      window.PixelStudio.renderBottomTimer(document.getElementById('rd-timer-canvas'), {
        progress,
        turbo: runtime.mode === 'turbo',
        slammed: false,
        isBoss: d.isBoss,
        frame: d.frame
      });
    }

    // Immediate finish on early win/loss, OR slam "OBJECTION!" at 0
    if (d.outcome === 'win' && d.timeLeft > 0.35) {
      concludeDocketStage(true);
    } else if (d.outcome === 'lose') {
      concludeDocketStage(false);
    } else if (d.timeLeft <= 0) {
      // Zero-second Slam!
      d.timeLeft = 0;
      d.objectionHold = runtime.disguiseActive ? 0.35 : 0.65;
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
    consumePostGameModifiers();

    if (won) {
      awardProgress(d.isBoss ? 80 : 30, d.isBoss ? 25 : 8);
      if (d.isBoss) {
        if (d.lives < 4) d.lives++;
        if (turbo) save.stats.turboClears++;
        toast('BOSS DOCKET CLEARED! +1 HALL PASS');
      }
      if (d.stage > save.stats.bestDocketStreak) {
        save.stats.bestDocketStreak = d.stage;
      }
      d.stage++;
    } else {
      d.lives = Math.max(0, d.lives - 1);
      sfx('fail');
    }

    persistSave();
    updateDocketHUD();

    // Choose intermission cutscene type
    let kind = won ? 'win' : 'loss';
    let stamp = won ? 'SUSTAINED!' : 'OVERRULED!';
    let sub = won ? `ADVANCING TO DOCKET #${String(d.stage).padStart(2, '0')}` : `HALL PASSES LEFT: ${d.lives}`;

    if (d.lives <= 0) {
      kind = 'loss';
      stamp = 'CASE DISMISSED!';
      sub = `CLEARED ${d.stage - 1} DOCKETS • TAP RETRY TO RUN IT BACK`;
    } else if (won && d.stage % 10 === 0) {
      kind = 'boss';
      stamp = 'BOSS DOCKET!';
      sub = 'DEFEAT THE PROFESSOR FOR +1 HALL PASS!';
    } else if (won && (d.stage - 1) % 4 === 0) {
      kind = 'speed';
      stamp = turbo ? 'TURBO SPEED UP!' : 'SPEED UP!';
      sub = 'FASTER CHALK RAIL — STAY SHARP!';
    }

    d.inIntermission = true;
    d.interKind = kind;
    d.interElapsed = 0;
    d.interDuration = turbo ? 1.05 : 1.45;

    if (runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) gStatus.textContent = `Updating Exhibit #${String(d.stage).padStart(2, '0')}... [${stamp}]`;
    } else {
      const inter = document.getElementById('rd-intermission');
      const stampEl = document.getElementById('rd-inter-stamp');
      const subEl = document.getElementById('rd-inter-sub');
      if (stampEl) {
        stampEl.textContent = stamp;
        stampEl.className = `rd-inter-stamp ${kind}`;
      }
      if (subEl) subEl.textContent = sub;
      inter?.classList.remove('hidden');
    }
  }

  function finishDocketRun() {
    const cleared = Math.max(0, runtime.docket.stage - 1);
    const wasTurbo = runtime.mode === 'turbo';
    toast(`${wasTurbo ? 'TURBO' : 'ROCKET'} DOCKET OVER — ${cleared} STAGES CLEARED!`);
    exitDocketMode();
    buildFeed(getEnabledGamesPool());
  }

  /* ========================================================================
     8. DESKTOP PROFESSOR SUSPICION, COLD CALLS & DETENTION ROULETTE
     ======================================================================== */
  function tickSuspicion(dt) {
    if (isMobileViewport() || !runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;

    // Wireframe forced-disguise countdown
    if (runtime.wireframeLockUntil > 0) {
      const rem = Math.ceil((runtime.wireframeLockUntil - Date.now()) / 1000);
      const pill = document.getElementById('gdoc-lock-pill');
      if (rem > 0) {
        if (pill) {
          pill.classList.remove('hidden');
          pill.textContent = `Print Layout Lock: ${rem}s`;
        }
      } else {
        runtime.wireframeLockUntil = 0;
        pill?.classList.add('hidden');
        toast('PRINT LAYOUT LOCK EXPIRED — [TAB] UNLOCKED');
      }
    }

    if (runtime.glancingUp) {
      runtime.suspicion = Math.max(0, runtime.suspicion - 18 * dt);
    } else if (runtime.disguiseActive && runtime.fakeTyping) {
      runtime.suspicion = Math.max(0, runtime.suspicion - 14 * dt);
    } else {
      // Passive + active climb
      let rate = runtime.disguiseActive ? 1.05 : 2.35;
      if (runtime.exileGames > 0) rate *= 1.5;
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
      gPill.textContent = `3,428 words • ${stageWord} (${pct}%)`;
    }

    if (window.PixelStudio) {
      window.PixelStudio.setHallTelemetry({
        suspicion: runtime.suspicion,
        glancingUp: runtime.glancingUp,
        frontRowExile: runtime.exileGames > 0,
        inClass: !!save.inClassValue
      });
    }
  }

  function updateHallStatusPill() {
    const pill = document.getElementById('hall-status-pill');
    if (!pill) return;
    const tags = [];
    if (runtime.exileGames > 0) tags.push(`FRONT-ROW EXILE (${runtime.exileGames} LEFT • 2× TOKENS)`);
    if (runtime.doubleXpGames > 0) tags.push(`DOUBLE-OR-NOTHING (${runtime.doubleXpGames} LEFT • 2× XP)`);
    if (runtime.activeDebuff) tags.push(`DEBUFF: ${runtime.activeDebuff.toUpperCase()}`);

    if (tags.length) {
      pill.textContent = tags.join('  |  ');
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }

  function handleSuspicionMaxed() {
    resetHeldInputs();
    if (save.inClassValue) {
      triggerColdCall();
    } else {
      triggerDetentionRoulette('OFF-DUTY 100% SUSPICION', false);
    }
  }

  /* --- COLD CALL SYSTEM (IN CLASS MODE — DESKTOP & STEALTH DISGUISE) --- */
  let ccCountdownId = null;

  function triggerColdCall() {
    if (runtime.coldCallActive || !window.ColdCallBank) return;
    runtime.coldCallActive = true;

    const board = window.PixelStudio ? window.PixelStudio.getActiveBoardSlide() : { subject: 'Torts', subtopic: 'Proximate Cause' };
    const question = window.ColdCallBank.pickQuestion(board, save.recentColdCalls);
    save.recentColdCalls.push(question.id);
    if (save.recentColdCalls.length > 20) save.recentColdCalls.shift();
    persistSave();

    const profName = (window.PixelStudio ? window.PixelStudio.getState().professor.name : 'PROF. STERLING').toUpperCase();
    let timeLeft = 22;

    if (runtime.disguiseActive) {
      openStealthDisguiseColdCall(question, profName, timeLeft);
      return;
    }

    // Standard Desktop Lecture Hall Cold Call Modal
    const modal = document.getElementById('coldcall-modal');
    const portrait = document.getElementById('coldcall-prof-canvas');
    if (window.PixelStudio && portrait) {
      window.PixelStudio.drawPortrait(portrait, 'professor', window.PixelStudio.getState().professor, 'coldcall');
    }

    document.getElementById('cc-subject-tag').textContent = `COLD CALL • ${question.subject.toUpperCase()} (${question.rule})`;
    document.getElementById('cc-prof-heading').textContent = `${profName} CALLED ON YOU!`;
    document.getElementById('cc-question-text').textContent = question.q;
    document.getElementById('cc-question-stage').classList.remove('hidden');
    document.getElementById('cc-don-stage').classList.add('hidden');
    document.getElementById('cc-lockout-stage').classList.add('hidden');

    const fb = document.getElementById('cc-feedback');
    fb.classList.add('hidden');

    const choicesEl = document.getElementById('cc-choices');
    choicesEl.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    question.choices.forEach((choiceText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cc-choice-btn';
      btn.textContent = `[ ${letters[idx]} ] ${choiceText}`;
      btn.onclick = () => resolveColdCallAnswer(idx, question, false);
      choicesEl.appendChild(btn);
    });

    modal.classList.remove('hidden');

    clearInterval(ccCountdownId);
    const fill = document.getElementById('cc-timer-fill');
    if (fill) fill.style.width = '100%';

    ccCountdownId = setInterval(() => {
      timeLeft -= 0.1;
      if (fill) fill.style.width = `${Math.max(0, (timeLeft / 22) * 100)}%`;
      if (timeLeft <= 0) {
        clearInterval(ccCountdownId);
        resolveColdCallAnswer(-1, question, false);
      }
    }, 100);
  }

  function openStealthDisguiseColdCall(question, profName, initialSec) {
    const card = document.getElementById('gdoc-coldcall-card');
    const author = document.getElementById('gdoc-cc-author');
    const timer = document.getElementById('gdoc-cc-timer');
    const body = document.getElementById('gdoc-cc-body');
    if (!card || !body) return;

    let timeLeft = initialSec;
    author.textContent = `Comment from ${profName} — ${question.subject} (${question.rule})`;
    timer.textContent = `Resolves in ${Math.ceil(timeLeft)}s`;

    body.innerHTML = `<p style="margin:0 0 8px;"><strong>Question:</strong> ${escapeHtml(question.q)}</p>`;
    const letters = ['A', 'B', 'C', 'D'];
    question.choices.forEach((choiceText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gdoc-comment-choice';
      btn.textContent = `${letters[idx]}. ${choiceText}`;
      btn.onclick = () => resolveColdCallAnswer(idx, question, true);
      body.appendChild(btn);
    });

    card.classList.remove('hidden');

    clearInterval(ccCountdownId);
    ccCountdownId = setInterval(() => {
      timeLeft -= 0.25;
      timer.textContent = `Resolves in ${Math.max(0, Math.ceil(timeLeft))}s`;
      if (timeLeft <= 0) {
        clearInterval(ccCountdownId);
        resolveColdCallAnswer(-1, question, true);
      }
    }, 250);
  }

  function resolveColdCallAnswer(pickedIdx, question, stealth) {
    clearInterval(ccCountdownId);
    const correct = pickedIdx === question.answer;

    if (correct) {
      save.stats.coldCallsSurvived++;
      awardProgress(65, 20);
      persistSave();
      showDoubleOrNothingChoice(question, stealth);
    } else {
      save.stats.coldCallsMissed++;
      save.lockoutUntil = Date.now() + 20 * 60 * 1000; // 20-minute real class lockout
      persistSave();
      openLockoutStage(question, stealth);
    }
  }

  function showDoubleOrNothingChoice(question, stealth) {
    if (stealth) {
      const body = document.getElementById('gdoc-cc-body');
      const timer = document.getElementById('gdoc-cc-timer');
      if (timer) timer.textContent = 'Resolved — Verified';
      if (!body) return;
      body.innerHTML = `
        <p style="margin:0 0 6px;"><strong>Correct:</strong> ${escapeHtml(question.explanation)}</p>
        <p style="margin:0 0 8px;">Select review reset option:</p>
        <button type="button" class="gdoc-comment-btn" id="gdoc-btn-safe">Keep Safe Reset (50%)</button>
        <button type="button" class="gdoc-comment-btn" id="gdoc-btn-don">Double or Nothing (0% + 2× XP Roulette)</button>
      `;
      body.querySelector('#gdoc-btn-safe').onclick = () => finishColdCallSafeReset(true);
      body.querySelector('#gdoc-btn-don').onclick = () => finishColdCallDoubleOrNothing(true);
      return;
    }

    document.getElementById('cc-question-stage').classList.add('hidden');
    document.getElementById('cc-don-stage').classList.remove('hidden');

    document.getElementById('btn-cc-safe').onclick = () => finishColdCallSafeReset(false);
    document.getElementById('btn-cc-double').onclick = () => finishColdCallDoubleOrNothing(false);
  }

  function finishColdCallSafeReset(stealth) {
    runtime.suspicion = 50;
    runtime.coldCallActive = false;
    document.getElementById(stealth ? 'gdoc-coldcall-card' : 'coldcall-modal')?.classList.add('hidden');
    if (runtime.docket.active) runtime.docket.readyPause = 1.0;
    updateSuspicionUI();
    toast('COLD CALL SURVIVED — SUSPICION RESET TO 50%');
  }

  function finishColdCallDoubleOrNothing(stealth) {
    runtime.suspicion = 0;
    runtime.doubleXpGames = 3;
    runtime.coldCallActive = false;
    document.getElementById(stealth ? 'gdoc-coldcall-card' : 'coldcall-modal')?.classList.add('hidden');
    updateSuspicionUI();
    updateHallStatusPill();
    triggerDetentionRoulette('DOUBLE-OR-NOTHING • 0% + 2× XP!', stealth);
  }

  function openLockoutStage(question, stealth) {
    runtime.coldCallActive = true;
    clearInterval(runtime.lockoutInterval);

    if (stealth) {
      const card = document.getElementById('gdoc-coldcall-card');
      const author = document.getElementById('gdoc-cc-author');
      const timer = document.getElementById('gdoc-cc-timer');
      const body = document.getElementById('gdoc-cc-body');
      document.getElementById('gdoc-diagram-figure')?.classList.add('hidden');

      author.textContent = 'Document Temporarily Read-Only — Lecture Review Period';
      body.innerHTML = `
        <p style="margin:0 0 6px;">${question ? `<strong>Rule Note:</strong> ${escapeHtml(question.explanation)}` : 'Class review period in progress.'}</p>
        <p style="margin:0 0 6px;">Wait for the 20-minute review period to finish, then paste at least 60 words of class notes to re-enable Figure 2.1:</p>
        <textarea id="gdoc-lock-notes" rows="4" style="width:100%;font-family:Georgia,serif;font-size:12px;padding:6px;border:1px solid #94a3b8;"></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
          <span id="gdoc-lock-status" style="font-size:11px;color:#5f6368;">Review timer active...</span>
          <button type="button" class="gdoc-comment-btn" id="gdoc-lock-btn" disabled>Verify &amp; Resume</button>
        </div>
      `;
      card.classList.remove('hidden');

      const inputEl = body.querySelector('#gdoc-lock-notes');
      const statusEl = body.querySelector('#gdoc-lock-status');
      const btnEl = body.querySelector('#gdoc-lock-btn');

      const check = () => {
        const rem = Math.max(0, Math.ceil((save.lockoutUntil - Date.now()) / 1000));
        timer.textContent = `Read-Only (${formatMMSS(rem)})`;
        const res = window.ColdCallBank.verifyClassNotes(inputEl.value);
        if (rem > 0) {
          statusEl.textContent = `Timer running (${formatMMSS(rem)}). ${res.wordCount}/60 words drafted.`;
          btnEl.disabled = true;
        } else {
          statusEl.textContent = res.message;
          btnEl.disabled = !res.ok;
        }
      };

      inputEl.addEventListener('input', check);
      btnEl.onclick = () => {
        save.lockoutUntil = 0;
        persistSave();
        clearInterval(runtime.lockoutInterval);
        runtime.suspicion = 0;
        runtime.coldCallActive = false;
        card.classList.add('hidden');
        document.getElementById('gdoc-diagram-figure')?.classList.remove('hidden');
        updateSuspicionUI();
      };
      check();
      runtime.lockoutInterval = setInterval(check, 1000);
      return;
    }

    // Standard Desktop Cold Call 20-Minute Lockout Stage
    document.getElementById('coldcall-modal').classList.remove('hidden');
    document.getElementById('cc-question-stage').classList.add('hidden');
    document.getElementById('cc-don-stage').classList.add('hidden');
    document.getElementById('cc-lockout-stage').classList.remove('hidden');

    const clockEl = document.getElementById('cc-lockout-clock');
    const notesEl = document.getElementById('cc-notes-input');
    const statusEl = document.getElementById('cc-notes-status');
    const unlockBtn = document.getElementById('btn-cc-unlock');

    const tickLock = () => {
      const rem = Math.max(0, Math.ceil((save.lockoutUntil - Date.now()) / 1000));
      clockEl.textContent = formatMMSS(rem);
      const res = window.ColdCallBank.verifyClassNotes(notesEl.value);
      if (rem > 0) {
        statusEl.textContent = `Wait out timer (${formatMMSS(rem)}). Notes drafted: ${res.wordCount}/60 words.`;
        unlockBtn.disabled = true;
      } else {
        statusEl.textContent = res.message;
        unlockBtn.disabled = !res.ok;
      }
    };

    notesEl.oninput = tickLock;
    unlockBtn.onclick = () => {
      save.lockoutUntil = 0;
      persistSave();
      clearInterval(runtime.lockoutInterval);
      runtime.suspicion = 0;
      runtime.coldCallActive = false;
      notesEl.value = '';
      document.getElementById('coldcall-modal').classList.add('hidden');
      if (runtime.docket.active) runtime.docket.readyPause = 1.0;
      updateSuspicionUI();
      toast('CLASS NOTES VERIFIED — LAPTOP UNLOCKED!');
    };

    tickLock();
    runtime.lockoutInterval = setInterval(tickLock, 1000);
  }

  /* --- DETENTION ROULETTE (ALL 5 PENALTIES) --- */
  const DETENTION_POOL = [
    { key: 'boss', label: 'BOSS AMBUSH', desc: 'Dodge flying chalk for 5 seconds! Survive for +50 XP.' },
    { key: 'exile', label: 'FRONT-ROW EXILE', desc: 'Moved to the Front Row for 3 games: 1.4× speed, faster suspicion, 2× Tokens!' },
    { key: 'wireframe', label: 'FORCED WIREFRAME', desc: 'Professor hovering! Locked into monochrome Google Doc Disguise for 60 seconds.' },
    { key: 'debuff', label: 'CHAOS DEBUFF', desc: 'Next game sabotaged with a classroom handicap (Chalk Dust, Inverted Controls, or Detention Slips).' },
    { key: 'heist', label: 'CONFISCATION HEIST', desc: 'Professor took your laptop! Wait until they look away, then mash SPACE to swipe it back!' }
  ];

  function triggerDetentionRoulette(kickerText, stealth) {
    if (runtime.detentionActive) return;
    runtime.detentionActive = true;
    save.stats.detentionSpins++;
    persistSave();

    const chosen = DETENTION_POOL[Math.floor(Math.random() * DETENTION_POOL.length)];

    // Stealth Google Doc Disguise adaptation
    if (stealth || runtime.disguiseActive) {
      const gStatus = document.getElementById('gdoc-rd-status');
      if (gStatus) {
        gStatus.classList.remove('hidden');
        gStatus.textContent = `Recalculating Figure 2.1... [${chosen.label}]`;
      }
      setTimeout(() => {
        applyDetentionOutcome(chosen, true);
      }, 900);
      return;
    }

    // Desktop Arcade Roulette Modal Spin
    const modal = document.getElementById('detention-modal');
    const kicker = document.getElementById('det-kicker');
    const title = document.getElementById('det-title');
    const strip = document.getElementById('det-wheel-strip');
    const stageWrap = document.getElementById('det-stage-wrap');
    const desc = document.getElementById('det-desc');
    const contBtn = document.getElementById('btn-det-continue');

    kicker.textContent = kickerText || '100% SUSPICION • DETENTION ROULETTE';
    title.textContent = 'SPINNING PUNISHMENT...';
    desc.textContent = '';
    stageWrap.classList.add('hidden');
    contBtn.classList.add('hidden');
    modal.classList.remove('hidden');

    const spans = Array.from(strip.querySelectorAll('span'));
    let ticks = 0;
    const targetIdx = DETENTION_POOL.findIndex((d) => d.key === chosen.key);
    const totalTicks = 15 + targetIdx;

    const spinId = setInterval(() => {
      spans.forEach((sp, i) => sp.classList.toggle('lit', i === (ticks % spans.length)));
      sfx('tick');
      ticks++;
      if (ticks > totalTicks) {
        clearInterval(spinId);
        spans.forEach((sp, i) => sp.classList.toggle('lit', i === targetIdx));
        title.textContent = chosen.label;
        desc.textContent = chosen.desc;
        applyDetentionOutcome(chosen, false);
      }
    }, 70);
  }

  function applyDetentionOutcome(chosen, stealth) {
    const closeAndResume = () => {
      runtime.detentionActive = false;
      if (runtime.suspicion >= 100) runtime.suspicion = 0;
      document.getElementById('detention-modal')?.classList.add('hidden');
      if (runtime.docket.active) runtime.docket.readyPause = 1.0;
      updateSuspicionUI();
      updateHallStatusPill();
    };

    if (chosen.key === 'exile') {
      runtime.exileGames = 3;
      document.body.classList.add('front-row-exile');
      if (stealth) {
        toast('FIG 2.1 CLOSE INSPECTION: 1.4× SPEED • 2× TOKENS (3 GAMES)');
        closeAndResume();
      } else {
        showDetentionContinue(closeAndResume);
      }
    } else if (chosen.key === 'wireframe') {
      runtime.wireframeLockUntil = Date.now() + 60 * 1000;
      if (!runtime.disguiseActive) enterDisguiseMode();
      toast('FORCED WIREFRAME MODE — 60s PRINT LAYOUT LOCK!');
      closeAndResume();
    } else if (chosen.key === 'debuff') {
      const types = ['invert', 'dust', 'slips'];
      runtime.activeDebuff = types[Math.floor(Math.random() * types.length)];
      if (runtime.activeDebuff === 'slips') spawnDetentionSlips();
      toast(`CHAOS DEBUFF ARMED: ${runtime.activeDebuff.toUpperCase()}!`);
      if (stealth) closeAndResume();
      else showDetentionContinue(closeAndResume);
    } else if (chosen.key === 'boss') {
      if (stealth) {
        // Quick monochrome survival auto-challenge inside Figure 2.1 header
        toast('REVIEWER AUDIT: DODGE MODE — +35 XP BONUS!');
        awardProgress(35, 10);
        closeAndResume();
      } else {
        runDetentionBossMinigame(closeAndResume);
      }
    } else if (chosen.key === 'heist') {
      if (stealth) {
        toast('CHART RECOVERED FROM REVIEWER!');
        closeAndResume();
      } else {
        runDetentionHeistMinigame(closeAndResume);
      }
    }
  }

  function showDetentionContinue(cb) {
    const btn = document.getElementById('btn-det-continue');
    btn.classList.remove('hidden');
    btn.onclick = cb;
  }

  function runDetentionBossMinigame(onDone) {
    const stageWrap = document.getElementById('det-stage-wrap');
    const canvas = document.getElementById('det-canvas');
    const prompt = document.getElementById('det-prompt');
    stageWrap.classList.remove('hidden');
    prompt.textContent = 'USE [A / D] TO DODGE FLYING CHALK FOR 5 SECONDS!';

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    let px = W / 2;
    let t = 5.0;
    let hit = false;
    const chalks = [];
    let spawnTimer = 0;
    let last = performance.now();

    function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t -= dt;
      spawnTimer -= dt;

      if (input.left) px -= 260 * dt;
      if (input.right) px += 260 * dt;
      px = Math.max(24, Math.min(W - 24, px));

      if (spawnTimer <= 0) {
        spawnTimer = 0.28;
        chalks.push({ x: 20 + Math.random() * (W - 40), y: -10, vy: 185 + Math.random() * 110 });
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1f4232';
      ctx.fillRect(10, 10, W - 20, H - 20);

      // Draw student avatar dodging
      if (window.PixelStudio) {
        window.PixelStudio.drawCharacter(ctx, 'student', window.PixelStudio.getState().student, px, H - 16, 1.35, { mood: 'squint' });
      } else {
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(px - 14, H - 44, 28, 30);
      }

      ctx.fillStyle = '#ffffff';
      for (let i = chalks.length - 1; i >= 0; i--) {
        const c = chalks[i];
        c.y += c.vy * dt;
        ctx.fillRect(c.x - 4, c.y, 8, 16);
        if (Math.abs(c.x - px) < 18 && c.y > H - 56 && c.y < H - 12) {
          hit = true;
        }
        if (c.y > H) chalks.splice(i, 1);
      }

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 14px "Silkscreen", monospace';
      ctx.fillText(`SURVIVE: ${Math.max(0, t).toFixed(1)}s`, 20, 32);

      if (hit) {
        sfx('fail');
        prompt.textContent = 'CHALKED! STREAK RESET.';
        runtime.score = 0;
        showDetentionContinue(onDone);
        return;
      }
      if (t <= 0) {
        sfx('win');
        awardProgress(50, 15);
        prompt.textContent = 'SMOOTH CRIMINAL! +50 XP & +15 TOKENS!';
        showDetentionContinue(onDone);
        return;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function runDetentionHeistMinigame(onDone) {
    const stageWrap = document.getElementById('det-stage-wrap');
    const canvas = document.getElementById('det-canvas');
    const prompt = document.getElementById('det-prompt');
    stageWrap.classList.remove('hidden');
    prompt.textContent = 'MASH [SPACE] ONLY WHEN PROFESSOR LOOKS AWAY!';

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    let meter = 0;
    let lookingAway = true;
    let switchTimer = 1.6;
    let last = performance.now();

    function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      switchTimer -= dt;
      if (switchTimer <= 0) {
        lookingAway = !lookingAway;
        switchTimer = lookingAway ? (1.2 + Math.random() * 1.1) : (0.9 + Math.random() * 0.7);
      }

      if (input.actionJustPressed || input.pointerJustDown) {
        clearJustPressed();
        if (lookingAway) {
          meter = Math.min(100, meter + 14);
          sfx('blip');
        } else {
          meter = Math.max(0, meter - 28);
          sfx('fail');
        }
      }

      ctx.fillStyle = '#1e140e';
      ctx.fillRect(0, 0, W, H);

      // Status banner
      ctx.fillStyle = lookingAway ? '#14532d' : '#7f1d1d';
      ctx.fillRect(20, 16, W - 40, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Silkscreen", monospace';
      ctx.fillText(lookingAway ? 'LOOKING AT BOARD — MASH SPACE!' : 'LOOKING AT YOU — FREEZE!', 36, 38);

      // Professor sprite
      if (window.PixelStudio) {
        window.PixelStudio.drawCharacter(ctx, 'professor', window.PixelStudio.getState().professor, W / 2, 175, 2.2, {
          mood: lookingAway ? 'calm' : 'coldcall'
        });
      }

      // Swipe progress bar
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(40, 198, W - 80, 22);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(42, 200, ((W - 84) * meter) / 100, 18);

      if (meter >= 100) {
        sfx('win');
        awardProgress(40, 12);
        prompt.textContent = 'LAPTOP RECLAIMED! +40 XP!';
        showDetentionContinue(onDone);
        return;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function spawnDetentionSlips() {
    const layer = document.getElementById('chaos-debuff-layer');
    if (!layer) return;
    layer.classList.remove('hidden');
    layer.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const slip = document.createElement('div');
      slip.className = 'detention-slip-popup';
      slip.textContent = 'DETENTION SLIP [TAP TO SWAT]';
      slip.style.left = `${12 + Math.random() * 52}%`;
      slip.style.top = `${18 + Math.random() * 58}%`;
      slip.onclick = (e) => {
        e.stopPropagation();
        slip.remove();
        sfx('blip');
      };
      layer.appendChild(slip);
    }
  }

  function clearChaosDebuffUI() {
    const layer = document.getElementById('chaos-debuff-layer');
    if (layer) {
      layer.innerHTML = '';
      layer.classList.add('hidden');
    }
  }

  /* ========================================================================
     9. GOOGLE DOC DISGUISE MODE (TAB / `) + FAKE TYPING (ESC)
     ======================================================================== */
  function toggleDisguiseMode() {
    if (isMobileViewport() || runtime.coldCallActive || runtime.detentionActive) return;
    if (runtime.disguiseActive) {
      if (Date.now() < runtime.wireframeLockUntil) {
        toast('PRINT LAYOUT LOCK ACTIVE — WAIT OUT TIMER!');
        return;
      }
      exitDisguiseMode();
    } else {
      enterDisguiseMode();
    }
  }

  function enterDisguiseMode() {
    closeNotepad();
    hideTitleScreen();
    runtime.disguiseActive = true;
    runtime.fakeTyping = false;
    document.body.classList.add('disguise-active');
    document.getElementById('disguise-shell')?.classList.remove('hidden');
    document.getElementById('gdoc-faketype-box')?.classList.add('hidden');

    syncDisguiseOutlineWithBoard();
    mountCanvasIntoDisguise();

    // Camouflage browser tab title & favicon
    const subject = runtime.currentBoardSlide ? runtime.currentBoardSlide.subject : 'Torts';
    const prose = window.ColdCallBank ? window.ColdCallBank.getOutlineProse(subject) : { docTitle: 'Class_Outline_Notes' };
    document.title = `${prose.docTitle} - Google Docs`;
    const fav = document.getElementById('dynamic-favicon');
    if (fav) fav.href = GDOC_FAVICON;
  }

  function exitDisguiseMode() {
    runtime.disguiseActive = false;
    runtime.fakeTyping = false;
    document.body.classList.remove('disguise-active');
    document.getElementById('disguise-shell')?.classList.add('hidden');
    restoreCanvasFromDisguise();

    document.title = ORIGINAL_TITLE;
    const fav = document.getElementById('dynamic-favicon');
    if (fav) fav.href = ARCADE_FAVICON;
  }

  function mountCanvasIntoDisguise() {
    const slot = document.getElementById('disguise-game-slot');
    if (!slot || !runtime.activeCanvas) return;
    slot.innerHTML = '';
    slot.appendChild(runtime.activeCanvas);
    syncCanvasSize(runtime.activeCanvas);
  }

  function restoreCanvasFromDisguise() {
    if (runtime.activeSlide && runtime.activeCanvas && runtime.activeCanvas.parentElement !== runtime.activeSlide) {
      runtime.activeSlide.appendChild(runtime.activeCanvas);
      syncCanvasSize(runtime.activeCanvas);
    }
  }

  function syncDisguiseOutlineWithBoard() {
    if (!window.ColdCallBank) return;
    const subject = runtime.currentBoardSlide ? runtime.currentBoardSlide.subject : 'Torts';
    const prose = window.ColdCallBank.getOutlineProse(subject);
    const topEl = document.getElementById('gdoc-outline-top');
    const botEl = document.getElementById('gdoc-outline-bottom');
    const figEl = document.getElementById('gdoc-fig-title');
    const titleEl = document.querySelector('.gdoc-doc-title');

    if (topEl) topEl.innerHTML = prose.topHtml;
    if (botEl) botEl.innerHTML = prose.bottomHtml;
    if (figEl) figEl.textContent = prose.figTitle;
    if (titleEl && document.activeElement !== titleEl) titleEl.textContent = prose.docTitle;
    if (runtime.disguiseActive) document.title = `${prose.docTitle} - Google Docs`;
  }

  function toggleFakeTyping() {
    runtime.fakeTyping = !runtime.fakeTyping;
    const box = document.getElementById('gdoc-faketype-box');
    const out = document.getElementById('gdoc-faketype-output');
    if (runtime.fakeTyping) {
      box?.classList.remove('hidden');
      if (out && !out.textContent) runtime.fakeTypeCursor = 0;
    } else {
      box?.classList.add('hidden');
    }
  }

  function advanceFakeTyping() {
    if (!window.ColdCallBank) return;
    const subject = runtime.currentBoardSlide ? runtime.currentBoardSlide.subject : 'Torts';
    const stream = window.ColdCallBank.getFakeTypeText(subject);
    const out = document.getElementById('gdoc-faketype-output');
    if (!out) return;
    const chunk = stream.slice(runtime.fakeTypeCursor, runtime.fakeTypeCursor + 5);
    runtime.fakeTypeCursor = (runtime.fakeTypeCursor + 5) % stream.length;
    out.textContent += chunk;
    if (out.textContent.length > 520) {
      out.textContent = out.textContent.slice(-420);
    }
    runtime.suspicion = Math.max(0, runtime.suspicion - 1.5);
    updateSuspicionUI();
  }

  /* ========================================================================
     10. YELLOW LEGAL NOTEPAD MENU (5 TABS: AVATARS, STATS, DOCKET, GAMES, SHOP)
     ======================================================================== */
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
    const deskTag = document.getElementById('desk-pad-student-tag');
    const subBanner = document.getElementById('notepad-sub-banner');

    if (rankEl) rankEl.textContent = `RANK ${info.level}: ${info.title}`;
    if (fillEl) fillEl.style.width = `${Math.round(info.progress * 100)}%`;
    if (xpEl) xpEl.textContent = `${info.xp} / ${info.nextXp} XP`;
    if (tokEl) tokEl.textContent = `★ ${save.tokens} TOKENS`;
    if (deskTag && window.PixelStudio) {
      deskTag.textContent = `${window.PixelStudio.getState().student.name.toUpperCase()} • LVL ${info.level}`;
    }
    if (subBanner) {
      subBanner.textContent = `PAUSE // ${save.inClassValue ? 'IN-CLASS MODE' : 'OFF-DUTY MODE'}`;
    }
  }

  function renderNotepadTab(tab) {
    runtime.activePadTab = tab;
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-pad-tab') === tab);
    });

    const page = document.getElementById('notepad-page-content');
    if (!page) return;

    if (tab === 'avatars') {
      if (window.PixelStudio) {
        window.PixelStudio.mountAvatarCreator(page, { isUnlocked });
      }
    } else if (tab === 'stats') {
      renderStatsTab(page);
    } else if (tab === 'docket') {
      renderDocketTab(page);
    } else if (tab === 'games') {
      renderGameSelectTab(page);
    } else if (tab === 'shop') {
      renderShopTab(page);
    }
  }

  function renderStatsTab(page) {
    const s = save.stats;
    const totalGames = (window.DeweyArcade.games || []).length;
    const playedPbs = Object.keys(save.highScores).length;

    page.innerHTML = `
      <div class="ink-grid-2">
        <div class="ink-box">
          <h3>CAREER RECORD</h3>
          <div style="font-size:17px;line-height:1.55;">
            <div><strong>Games Played:</strong> ${s.gamesPlayed}</div>
            <div><strong>Unique High Scores Set:</strong> ${playedPbs} / ${totalGames}</div>
            <div><strong>Best Rocket Docket Streak:</strong> ${s.bestDocketStreak} stages</div>
            <div><strong>Turbo Docket Boss Clears:</strong> ${s.turboClears}</div>
            <div><strong>Cold Calls Survived / Missed:</strong> ${s.coldCallsSurvived} / ${s.coldCallsMissed}</div>
            <div><strong>Detention Roulette Spins:</strong> ${s.detentionSpins}</div>
          </div>
          <div style="margin-top:12px;border-top:1.5px dashed #78716c;padding-top:10px;">
            <div style="font-family:var(--font-pixel);font-size:8px;margin-bottom:6px;">TODAY’S CLASSROOM STATUS:</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="ink-btn ${save.inClassValue ? 'active' : ''}" id="btn-set-inclass">IN CLASS (STEALTH)</button>
              <button type="button" class="ink-btn ${!save.inClassValue ? 'active' : ''}" id="btn-set-offduty">OFF-DUTY (ROULETTE)</button>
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

    page.querySelector('#btn-set-inclass').onclick = () => {
      save.inClassDate = todayStr();
      save.inClassValue = true;
      configureAudioForClassStatus(true);
      persistSave();
      renderStatsTab(page);
      toast('SWITCHED TO IN-CLASS MODE');
    };

    page.querySelector('#btn-set-offduty').onclick = () => {
      save.inClassDate = todayStr();
      save.inClassValue = false;
      configureAudioForClassStatus(false);
      persistSave();
      renderStatsTab(page);
      toast('SWITCHED TO OFF-DUTY MODE');
    };

    page.querySelector('#btn-export-save').onclick = () => {
      const payload = {
        save,
        avatars: window.PixelStudio ? window.PixelStudio.getState() : null
      };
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
        if (decoded.save) {
          save = Object.assign(cloneObj(DEFAULT_SAVE), decoded.save);
          persistSave();
        }
        if (decoded.avatars && window.PixelStudio) {
          window.PixelStudio.setState(decoded.avatars);
        }
        toast('SAVE CODE IMPORTED!');
        renderStatsTab(page);
      } catch (e) {
        toast('INVALID SAVE CODE');
      }
    };

    page.querySelector('#btn-launch-daily-stats').onclick = () => startDailySeed();
  }

  function renderDocketTab(page) {
    const sName = window.PixelStudio ? window.PixelStudio.getState().student.name : 'DEWEY';
    const pName = window.PixelStudio ? window.PixelStudio.getState().professor.name : 'PROF. STERLING';

    page.innerHTML = `
      <div class="ink-grid-2">
        <div class="ink-box">
          <h3>ROCKET DOCKET</h3>
          <p style="margin:0 0 10px;font-size:16px;line-height:1.3;">
            Rapid-fire 5-second microgames with the bottom <strong>Chalk-Line Slam</strong> timer, zero-second <strong>OBJECTION!</strong> bursts, and Case-Folder intermissions.
          </p>
          <ul style="margin:0 0 12px;padding-left:18px;font-size:15px;">
            <li>3 Hall Pass lives • Speeds up every 4 stages</li>
            <li>Stage 10 Boss Docket refills +1 Hall Pass</li>
            <li>Best Streak: <strong>${save.stats.bestDocketStreak}</strong> stages</li>
          </ul>
          <button type="button" class="ink-btn active" id="btn-start-rocket">LAUNCH ROCKET DOCKET</button>
        </div>

        <div class="ink-box" style="border-color:#991b1b;background:rgba(254, 226, 226, 0.58);">
          <h3 style="color:#991b1b;">TURBO DOCKET (HARD)</h3>
          <p style="margin:0 0 10px;font-size:16px;line-height:1.3;">
            Crimson afterburner rail! Starts at <strong>1.45× speed</strong> with shorter chalk fuses, cracked-desk slams, and <strong>2.5× XP &amp; Tokens</strong>.
          </p>
          <ul style="margin:0 0 12px;padding-left:18px;font-size:15px;">
            <li>3 Hall Passes • Escalates up to 2.2× speed</li>
            <li>Starring <strong>${escapeHtml(sName)}</strong> vs. <strong>${escapeHtml(pName)}</strong></li>
            <li>Turbo Boss Clears: <strong>${save.stats.turboClears}</strong></li>
          </ul>
          <button type="button" class="ink-btn" id="btn-start-turbo" style="background:#dc2626;color:#fff;">LAUNCH TURBO DOCKET</button>
        </div>
      </div>

      <div class="ink-box" style="margin-top:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <strong>DAILY 5-GAME SEED #${String(getDailySeedNumber()).slice(-4)}:</strong> Everyone gets the exact same 5-game lineup today.
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="ink-btn" id="btn-docket-daily">PLAY DAILY SEED</button>
          <button type="button" class="ink-btn" id="btn-docket-regular">BACK TO REGULAR FEED</button>
        </div>
      </div>
    `;

    page.querySelector('#btn-start-rocket').onclick = () => startDocketMode(false);
    page.querySelector('#btn-start-turbo').onclick = () => startDocketMode(true);
    page.querySelector('#btn-docket-daily').onclick = () => startDailySeed();
    page.querySelector('#btn-docket-regular').onclick = () => {
      exitDocketMode();
      closeNotepad();
      buildFeed(getEnabledGamesPool());
    };
  }

  function renderGameSelectTab(page) {
    const q = (runtime.gsSearch || '').trim().toLowerCase();
    const allGames = window.DeweyArcade.games || [];

    page.innerHTML = `
      <div class="gs-toolbar">
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'pack' ? 'active' : ''}" data-gs-mode="pack">BY PACK</button>
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'all' ? 'active' : ''}" data-gs-mode="all">ALL GAMES (${allGames.length})</button>
        <button type="button" class="ink-btn ${runtime.gsFilterMode === 'fav' ? 'active' : ''}" data-gs-mode="fav">FAVORITES ♥ (${save.favorites.length})</button>
        <input id="gs-search-input" class="ink-input gs-search" type="search" value="${escapeAttr(runtime.gsSearch)}" placeholder="Search title, pack, or keyword..." />
      </div>
      <div id="gs-results-body"></div>
    `;

    page.querySelectorAll('[data-gs-mode]').forEach((btn) => {
      btn.onclick = () => {
        runtime.gsFilterMode = btn.getAttribute('data-gs-mode');
        renderGameSelectTab(page);
      };
    });

    const searchInput = page.querySelector('#gs-search-input');
    searchInput.addEventListener('input', () => {
      runtime.gsSearch = searchInput.value;
      populateGameSelectBody(page.querySelector('#gs-results-body'));
    });

    populateGameSelectBody(page.querySelector('#gs-results-body'));
  }

  function populateGameSelectBody(body) {
    if (!body) return;
    const q = (runtime.gsSearch || '').trim().toLowerCase();
    const matches = (g) => {
      if (runtime.gsFilterMode === 'fav' && !save.favorites.includes(g.id)) return false;
      if (!q) return true;
      return `${g.title} ${g.desc} ${g.packName} ${g.packNum}`.toLowerCase().includes(q);
    };

    body.innerHTML = '';

    if (runtime.gsFilterMode === 'pack') {
      const packs = Array.from(window.DeweyArcade.packs.values());
      let shownAny = false;

      packs.forEach((pack) => {
        const games = pack.games.filter(matches);
        if (!games.length) return;
        shownAny = true;

        const sec = document.createElement('section');
        sec.className = 'gs-pack-section';

        const head = document.createElement('div');
        head.className = 'gs-pack-head';
        head.innerHTML = `
          <h3>${escapeHtml(pack.num)}: ${escapeHtml(pack.name)}</h3>
          <label class="gs-pack-feed-toggle">
            <input type="checkbox" ${isPackEnabled(pack.id) ? 'checked' : ''} />
            <span>IN TIKTOK FEED</span>
          </label>
        `;
        head.querySelector('input').addEventListener('change', (e) => {
          save.enabledPacks[pack.id] = e.target.checked;
          persistSave();
          toast(`${pack.num} ${e.target.checked ? 'ADDED TO' : 'REMOVED FROM'} FEED`);
        });

        const grid = document.createElement('div');
        grid.className = 'gs-card-grid';
        games.forEach((g) => grid.appendChild(createGameSelectCard(g)));

        sec.append(head, grid);
        body.appendChild(sec);
      });

      if (!shownAny) {
        body.innerHTML = `<div class="ink-box">No games match "${escapeHtml(runtime.gsSearch)}".</div>`;
      }
    } else {
      const list = (window.DeweyArcade.games || []).filter(matches);
      if (!list.length) {
        body.innerHTML = `<div class="ink-box">${runtime.gsFilterMode === 'fav' ? 'Tap ♥ on any game to save it to Favorites!' : 'No matching games found.'}</div>`;
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'gs-card-grid';
      list.forEach((g) => grid.appendChild(createGameSelectCard(g)));
      body.appendChild(grid);
    }
  }

  function createGameSelectCard(game) {
    const card = document.createElement('article');
    card.className = 'gs-card';
    const pb = save.highScores[game.id] || 0;

    card.innerHTML = `
      <div class="gs-thumb-wrap">
        <canvas class="gs-thumb-canvas" width="160" height="96"></canvas>
        <span class="gs-thumb-badge">${escapeHtml(game.packNum)}</span>
        <span class="gs-thumb-pb">PB: ${pb}</span>
      </div>
      <div class="gs-card-title">${escapeHtml(game.title)}</div>
      <p class="gs-card-desc">${escapeHtml(game.desc)}</p>
      <div class="gs-card-actions">
        <button type="button" class="ink-btn active" data-launch="regular">PLAY</button>
        <button type="button" class="ink-btn" data-launch="rocket">[RD]</button>
      </div>
    `;

    // Render cached procedural 16-bit thumbnail cleanly
    renderGameThumbnail(card.querySelector('.gs-thumb-canvas'), game);

    card.querySelector('[data-launch="regular"]').onclick = (e) => {
      e.stopPropagation();
      launchSpecificGame(game.id, false);
    };
    card.querySelector('[data-launch="rocket"]').onclick = (e) => {
      e.stopPropagation();
      launchSpecificGame(game.id, true);
    };
    card.onclick = () => launchSpecificGame(game.id, false);

    return card;
  }

  function launchSpecificGame(gameId, asRocketDocket) {
    closeNotepad();
    hideTitleScreen();
    runtime.dailySeedActive = false;

    const all = window.DeweyArcade.games || [];
    if (asRocketDocket) {
      const target = window.DeweyArcade.gamesById.get(gameId);
      const rest = shuffleArray(all.filter((g) => g.id !== gameId));
      const queue = target ? [target, ...rest] : rest;
      startDocketMode(false);
      buildFeed(queue, gameId);
      launchDocketStage();
    } else {
      exitDocketMode();
      buildFeed(all, gameId);
    }
  }

  function renderShopTab(page) {
    page.innerHTML = `
      <div class="ink-box" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
        <div><strong>XP &amp; TOKEN SHOP</strong> — Unlock avatar cosmetics &amp; 0.7 ink notepad doodles.</div>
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
        <div style="display:flex;justify-content:space-between;font-family:var(--font-pixel);font-size:8px;color:#57534e;">
          <span>${item.cat}</span>
          <span>${owned ? 'OWNED ✓' : `★ ${item.cost}`}</span>
        </div>
        <div style="font-family:var(--font-display);font-size:22px;line-height:1;">${escapeHtml(item.name)}</div>
        <div style="font-size:14px;flex:1;">${escapeHtml(item.desc)}</div>
        <button type="button" class="ink-btn ${owned ? '' : 'active'}" ${owned || save.tokens < item.cost ? 'disabled' : ''}>
          ${owned ? 'UNLOCKED' : (save.tokens >= item.cost ? `BUY (★ ${item.cost})` : `NEED ★ ${item.cost}`)}
        </button>
      `;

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

  function startDailySeed() {
    closeNotepad();
    hideTitleScreen();
    exitDocketMode();
    runtime.dailySeedActive = true;
    const rng = seededRandom(getDailySeedNumber());
    const picks = shuffleArray(window.DeweyArcade.games || [], rng).slice(0, 5);
    buildFeed(picks);
    toast(`DAILY 5-GAME SEED #${String(getDailySeedNumber()).slice(-4)} LOADED!`);
  }

  /* ========================================================================
     11. ACTION RAIL, BOOT SCREEN & INPUT BINDINGS
     ======================================================================== */
  function hideTitleScreen() {
    runtime.started = true;
    document.getElementById('arcade-title-screen')?.classList.add('hidden');
  }

  function toggleFavorite() {
    if (!runtime.activeGame) return;
    const id = runtime.activeGame.id;
    const idx = save.favorites.indexOf(id);
    if (idx >= 0) {
      save.favorites.splice(idx, 1);
      toast('REMOVED FROM FAVORITES');
    } else {
      save.favorites.push(id);
      toast('SAVED TO FAVORITES ♥');
    }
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
    url.searchParams.set('beat', String(Math.max(runtime.score, save.highScores[runtime.activeGame.id] || 0)));
    const text = `Beat my score on ${runtime.activeGame.title} in Dewey's Alt-Tab Arcade! ${url.toString()}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    toast('CHALLENGE LINK COPIED!');
  }

  function bindEvents() {
    // Unlock Web Audio on first user interaction anywhere
    const firstTap = () => unlockAudioGesture();
    window.addEventListener('pointerdown', firstTap, { passive: true });
    window.addEventListener('keydown', firstTap, { passive: true });

    // Daily "Are You in Class?" Boot Buttons
    document.getElementById('btn-inclass-yes')?.addEventListener('click', () => {
      save.inClassDate = todayStr();
      save.inClassValue = true;
      configureAudioForClassStatus(true);
      persistSave();
      document.getElementById('inclass-modal')?.classList.add('hidden');
      toast(isMobileViewport() ? 'IN-CLASS: RESPECTING SILENT SWITCH' : 'IN-CLASS: MUTED + COLD CALLS ON');
    });

    document.getElementById('btn-inclass-no')?.addEventListener('click', () => {
      save.inClassDate = todayStr();
      save.inClassValue = false;
      configureAudioForClassStatus(false);
      persistSave();
      document.getElementById('inclass-modal')?.classList.add('hidden');
      unlockAudioGesture();
      toast(isMobileViewport() ? 'OFF-DUTY: FULL AUDIO ON' : 'OFF-DUTY: AUDIO ON + DETENTION ROULETTE');
    });

    // Title Boot Buttons
    document.getElementById('btn-boot-regular')?.addEventListener('click', () => {
      hideTitleScreen();
      exitDocketMode();
      startCurrentGameInstance();
    });
    document.getElementById('btn-boot-docket')?.addEventListener('click', () => startDocketMode(false));
    document.getElementById('btn-boot-select')?.addEventListener('click', () => openNotepad('games'));
    document.getElementById('btn-boot-daily')?.addEventListener('click', () => startDailySeed());
    document.getElementById('btn-boot-notepad')?.addEventListener('click', () => openNotepad('avatars'));

    // Right Action Rail
    document.getElementById('btn-action-fav')?.addEventListener('click', toggleFavorite);
    document.getElementById('btn-action-retry')?.addEventListener('click', () => {
      if (runtime.mode !== 'regular') startDocketMode(runtime.mode === 'turbo');
      else startCurrentGameInstance();
    });
    document.getElementById('btn-action-sound')?.addEventListener('click', toggleMute);
    document.getElementById('btn-action-share')?.addEventListener('click', shareCurrentGame);
    document.getElementById('btn-mobile-menu')?.addEventListener('click', () => openNotepad('games'));

    // Desk Notepad & Modal Tabs
    document.getElementById('desk-notepad')?.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-open-pad]');
      openNotepad(tabBtn ? tabBtn.getAttribute('data-open-pad') : 'games');
    });
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderNotepadTab(btn.getAttribute('data-pad-tab')));
    });
    document.getElementById('btn-close-notepad')?.addEventListener('click', closeNotepad);
    document.getElementById('btn-exit-disguise')?.addEventListener('click', toggleDisguiseMode);

    // Keyboard Controls + Reactive Laptop Keycaps
    window.addEventListener('keydown', (e) => {
      // Allow typing inside editable inputs
      const tag = document.activeElement && document.activeElement.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable);

      lightKeycap(e.code, true);

      if (runtime.coldCallActive) return;

      // Disguise Fake-Typing intercepts keys when active
      if (runtime.disguiseActive && runtime.fakeTyping) {
        if (e.code === 'Escape') {
          e.preventDefault();
          toggleFakeTyping();
        } else if (e.code === 'Tab' || e.code === 'Backquote') {
          e.preventDefault();
          toggleDisguiseMode();
        } else if (e.key.length === 1) {
          e.preventDefault();
          advanceFakeTyping();
        }
        return;
      }

      if (isEditing) {
        if (e.code === 'Escape' && runtime.paused) closeNotepad();
        return;
      }

      // Global shortcuts
      if (e.code === 'Tab' || e.code === 'Backquote') {
        e.preventDefault();
        toggleDisguiseMode();
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (runtime.disguiseActive) toggleFakeTyping();
        else if (runtime.paused) closeNotepad();
        else openNotepad(runtime.activePadTab);
        return;
      }

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!isMobileViewport() && !runtime.disguiseActive && !runtime.paused) {
          runtime.glancingUp = true;
          document.body.classList.add('glancing-up');
          document.getElementById('glance-banner')?.classList.remove('hidden');
        }
        return;
      }

      if (e.code === 'KeyM') { toggleMute(); return; }
      if (e.code === 'KeyR' && runtime.started && !runtime.paused) {
        if (runtime.mode === 'regular') startCurrentGameInstance();
        return;
      }

      // Boot title start on Space
      if (!runtime.started && e.code === 'Space') {
        e.preventDefault();
        hideTitleScreen();
        startCurrentGameInstance();
        return;
      }

      if (runtime.paused) return;

      // Vertical feed navigation in Regular mode
      if (runtime.mode === 'regular' && !runtime.detentionActive) {
        if (e.code === 'ArrowDown') { e.preventDefault(); scrollToSlide(runtime.activeIndex + 1); return; }
        if (e.code === 'ArrowUp') { e.preventDefault(); scrollToSlide(runtime.activeIndex - 1); return; }
      }

      // Game controls (respects Inverted A/D Chaos Debuff!)
      const inv = runtime.activeDebuff === 'invert';
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        if (!inv) { if (!input.left) input.leftJustPressed = true; input.left = true; }
        else { if (!input.right) input.rightJustPressed = true; input.right = true; }
      }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (!inv) { if (!input.right) input.rightJustPressed = true; input.right = true; }
        else { if (!input.left) input.leftJustPressed = true; input.left = true; }
      }
      if (e.code === 'KeyW') {
        e.preventDefault();
        if (!input.up) input.upJustPressed = true;
        input.up = true;
      }
      if (e.code === 'KeyS') {
        e.preventDefault();
        if (!input.down) input.downJustPressed = true;
        input.down = true;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (runtime.gameOver && runtime.mode === 'regular') {
          startCurrentGameInstance();
          return;
        }
        if (!input.action) input.actionJustPressed = true;
        input.action = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      lightKeycap(e.code, false);

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        runtime.glancingUp = false;
        document.body.classList.remove('glancing-up');
        document.getElementById('glance-banner')?.classList.add('hidden');
      }

      const inv = runtime.activeDebuff === 'invert';
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        if (!inv) input.left = false; else input.right = false;
      }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        if (!inv) input.right = false; else input.left = false;
      }
      if (e.code === 'KeyW') input.up = false;
      if (e.code === 'KeyS') input.down = false;
      if (e.code === 'Space') input.action = false;
    });

    // Unified Pointer / Touch Controls for Per-Game Mobile Profiles
    const screenEl = document.getElementById('laptop-screen');
    const disguiseSlot = document.getElementById('disguise-game-slot');
    let touchStartX = 0;
    let touchStartY = 0;
    let lastDragX = 0;
    let horizLocked = false;

    function attachPointerSurface(el) {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, textarea, #arcade-title-screen, .detention-slip-popup')) return;
        if (!runtime.started || runtime.paused || runtime.coldCallActive || runtime.detentionActive) return;

        if (runtime.gameOver && runtime.mode === 'regular') {
          startCurrentGameInstance();
          return;
        }

        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        input.pointerX = Math.max(0, Math.min(1, nx));
        input.pointerY = Math.max(0, Math.min(1, ny));
        input.pointerDown = true;
        input.pointerJustDown = true;
        touchStartX = lastDragX = e.clientX;
        touchStartY = e.clientY;
        horizLocked = false;

        const profile = (runtime.activeGame && runtime.activeGame.mobileControl) || 'tap-anywhere';
        const inv = runtime.activeDebuff === 'invert';

        if (profile === 'tap-zones') {
          const isLeft = nx < 0.5;
          if ((isLeft && !inv) || (!isLeft && inv)) {
            input.left = true; input.leftJustPressed = true;
          } else {
            input.right = true; input.rightJustPressed = true;
          }
          input.action = true; input.actionJustPressed = true;
        } else {
          input.action = true; input.actionJustPressed = true;
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (!input.pointerDown) return;
        const rect = el.getBoundingClientRect();
        input.pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        input.pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));

        const profile = (runtime.activeGame && runtime.activeGame.mobileControl) || 'tap-anywhere';
        if (profile === 'horiz-drag') {
          const dxTotal = Math.abs(e.clientX - touchStartX);
          const dyTotal = Math.abs(e.clientY - touchStartY);
          // Horizontal drag dead-zone guard so vertical swipes still scroll TikTok feed!
          if (!horizLocked && dxTotal > 10 && dxTotal > dyTotal * 1.25) {
            horizLocked = true;
          }
          if (horizLocked) {
            const delta = (e.clientX - lastDragX) * (runtime.activeDebuff === 'invert' ? -1 : 1);
            input.dragDeltaX += delta;
            input.left = delta < -1;
            input.right = delta > 1;
          }
          lastDragX = e.clientX;
        }
      });

      const release = () => {
        input.pointerDown = false;
        input.action = false;
        input.left = false;
        input.right = false;
        horizLocked = false;
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    }

    attachPointerSurface(screenEl);
    attachPointerSurface(disguiseSlot);

    window.addEventListener('resize', () => {
      if (runtime.activeCanvas) syncCanvasSize(runtime.activeCanvas);
    });
  }

  function lightKeycap(code, down) {
    const cap = document.querySelector(`#laptop-keyboard .keycap[data-key="${code}"]`);
    if (cap) cap.classList.toggle('pressed', down);
  }

  /* ========================================================================
     12. MAIN 60 FPS GAME LOOP
     ======================================================================== */
  function mainLoop(ts) {
    const dt = Math.min(0.05, (ts - runtime.lastTs) / 1000);
    runtime.lastTs = ts;
    runtime.frame++;

    const frozen = !runtime.started || runtime.paused || runtime.glancingUp ||
      runtime.coldCallActive || runtime.detentionActive ||
      (runtime.disguiseActive && runtime.fakeTyping);

    tickSuspicion(dt);

    if (!frozen && runtime.activeCanvas && runtime.activeInstance) {
      const { w, h } = syncCanvasSize(runtime.activeCanvas);
      const ctx = runtime.activeCanvas.getContext('2d');

      if (runtime.docket.active) {
        tickDocket(dt);
      }

      const canStepGame = !runtime.gameOver && (!runtime.docket.active || (!runtime.docket.inIntermission && runtime.docket.objectionHold <= 0 && runtime.docket.readyPause <= 0));
      if (canStepGame && typeof runtime.activeInstance.update === 'function') {
        try { runtime.activeInstance.update(dt, input, w, h); } catch (e) {}
      }

      if (typeof runtime.activeInstance.draw === 'function') {
        ctx.save();
        try { runtime.activeInstance.draw(ctx, w, h); } catch (e) {}
        ctx.restore();
      }

      // Chaos Debuff: Chalk Dust Cloud overlay drawn directly on canvas
      if (runtime.activeDebuff === 'dust') {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.42)';
        for (let i = 0; i < 9; i++) {
          const cx = ((i * 83 + runtime.frame * 0.6) % (w + 60)) - 30;
          const cy = ((i * 57) % (h - 40)) + 20;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Regular Mode Game Over Overlay Banner
      if (runtime.gameOver && runtime.mode === 'regular') {
        ctx.fillStyle = 'rgba(8, 11, 18, 0.72)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 42px "Jersey 10", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', w / 2, h / 2 - 22);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px "Silkscreen", monospace';
        ctx.fillText(`SCORE: ${runtime.score}`, w / 2, h / 2 + 12);
        ctx.fillStyle = '#2dd4bf';
        ctx.font = '11px "Silkscreen", monospace';
        ctx.fillText(isMobileViewport() ? 'TAP TO RETRY • SWIPE ↑ NEXT' : 'PRESS [SPACE] RETRY • [↓] NEXT GAME', w / 2, h / 2 + 42);
        ctx.textAlign = 'left';
      }

      // Ready! resume beat after mid-rush Cold Call
      if (runtime.docket.active && runtime.docket.readyPause > 0) {
        ctx.fillStyle = 'rgba(8, 11, 18, 0.55)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#2dd4bf';
        ctx.font = 'bold 52px "Jersey 10", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('READY!', w / 2, h / 2 + 12);
        ctx.textAlign = 'left';
      }
    }

    clearJustPressed();
    requestAnimationFrame(mainLoop);
  }

  /* ========================================================================
     13. UTILITIES & BOOTSTRAP
     ======================================================================== */
  function toast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
  }

  async function boot() {
    // Register PWA Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    bindEvents();

    // Wire PixelStudio unlock checks & live 5-minute Chalkboard
    if (window.PixelStudio) {
      window.PixelStudio.setUnlockChecker(isUnlocked);
      window.PixelStudio.renderMarginDoodles(isUnlocked);
      window.PixelStudio.initLectureHall({
        onBoardChange(slide) {
          runtime.currentBoardSlide = slide;
          syncDisguiseOutlineWithBoard();
        }
      });
    }

    updateRankUI();

    // Load all committed pack-XX.js files from packs-manifest.js
    if (window.DeweyArcade) {
      await window.DeweyArcade.loadAllAvailablePacks();
      if (!window.DeweyArcade.games.length) {
        window.DeweyArcade.registerPack(createFallbackStarterPack());
      }
    }

    // Check for Challenge Link (?game=...&beat=...)
    const params = new URLSearchParams(window.location.search);
    const sharedGameId = params.get('game');
    const sharedBeat = params.get('beat');
    if (sharedGameId && sharedBeat) {
      runtime.challengeTarget = parseInt(sharedBeat, 10) || 0;
      toast(`CHALLENGE MODE: BEAT ${runtime.challengeTarget}!`);
    }

    // Build initial TikTok feed
    const initialPool = getEnabledGamesPool();
    buildFeed(sharedGameId ? window.DeweyArcade.games : initialPool, sharedGameId);

    // Check active 20-minute lockout persistence
    if (!isMobileViewport() && save.lockoutUntil > Date.now()) {
      hideTitleScreen();
      openLockoutStage(null, false);
    }

    // Daily "Are You in Class?" check-in (remembers your pick for today)
    if (save.inClassDate !== todayStr()) {
      document.getElementById('inclass-modal')?.classList.remove('hidden');
    } else {
      configureAudioForClassStatus(save.inClassValue);
    }

    // Update boot prompt text for mobile vs desktop
    const bootHint = document.getElementById('title-boot-hint');
    if (bootHint && isMobileViewport()) {
      bootHint.textContent = 'TAP TO PLAY • SWIPE UP FOR NEXT GAME • 200 GAMES';
    }

    runtime.lastTs = performance.now();
    requestAnimationFrame(mainLoop);
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
