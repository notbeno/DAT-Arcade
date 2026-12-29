/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PLUG-AND-PLAY PACK MANIFEST & REGISTRY
   To add Pack 21+ in the future:
     1. Drop `pack-21.js` into your repo root calling window.DeweyArcade.registerPack({...})
     2. Add one entry to PACK_MANIFEST below. Nothing in the core engine needs editing.
   ========================================================================== */

(function () {
  const PACK_MANIFEST = [
    { id: 'pack-01', num: 'P01', file: 'pack-01.js', name: 'Core Arcade & Reflex', accent: '#2dd4bf' },
    { id: 'pack-02', num: 'P02', file: 'pack-02.js', name: 'Back-Row Stealth', accent: '#38bdf8' },
    { id: 'pack-03', num: 'P03', file: 'pack-03.js', name: 'Courtroom Chaos', accent: '#f59e0b' },
    { id: 'pack-04', num: 'P04', file: 'pack-04.js', name: 'Hoops & Slow-Pitch', accent: '#fb923c' },
    { id: 'pack-05', num: 'P05', file: 'pack-05.js', name: 'Flag Football & Pro Sports', accent: '#22c55e' },
    { id: 'pack-06', num: 'P06', file: 'pack-06.js', name: 'Survivor & Big Brother', accent: '#eab308' },
    { id: 'pack-07', num: 'P07', file: 'pack-07.js', name: 'Nintendo Microgames', accent: '#ef4444' },
    { id: 'pack-08', num: 'P08', file: 'pack-08.js', name: 'Anime Arena', accent: '#a855f7' },
    { id: 'pack-09', num: 'P09', file: 'pack-09.js', name: 'TCG & Card Chaos', accent: '#facc15' },
    { id: 'pack-10', num: 'P10', file: 'pack-10.js', name: 'Beats, Ink, PSP & Wildcards', accent: '#ec4899' },
    { id: 'pack-11', num: 'P11', file: 'pack-11.js', name: 'Legend of Zelda: Hyrule', accent: '#10b981' },
    { id: 'pack-12', num: 'P12', file: 'pack-12.js', name: 'Super Smash Bros. Arena', accent: '#f97316' },
    { id: 'pack-13', num: 'P13', file: 'pack-13.js', name: 'GTA 6: Leonida Chaos', accent: '#f43f5e' },
    { id: 'pack-14', num: 'P14', file: 'pack-14.js', name: 'Baseball Diamond Vol. 2', accent: '#0ea5e9' },
    { id: 'pack-15', num: 'P15', file: 'pack-15.js', name: 'Fast-Food & Kitchen Rush', accent: '#fbbf24' },
    { id: 'pack-16', num: 'P16', file: 'pack-16.js', name: 'Retro Arcade Classics', accent: '#818cf8' },
    { id: 'pack-17', num: 'P17', file: 'pack-17.js', name: 'Blue Rally Drift Night', accent: '#2563eb' },
    { id: 'pack-18', num: 'P18', file: 'pack-18.js', name: 'Casino & High-Roller', accent: '#14b8a6' },
    { id: 'pack-19', num: 'P19', file: 'pack-19.js', name: 'Combat Arena (UFC & WWE)', accent: '#dc2626' },
    { id: 'pack-20', num: 'P20', file: 'pack-20.js', name: 'Winter & Extreme Sports', accent: '#67e8f9' }
  ];

  const registry = {
    manifest: PACK_MANIFEST,
    packs: new Map(),
    games: [],
    gamesById: new Map(),
    loadedFiles: new Set(),
    listeners: [],

    registerPack(packDef) {
      if (!packDef || !packDef.id || !Array.isArray(packDef.games)) return;
      const meta = PACK_MANIFEST.find((p) => p.id === packDef.id) || {};
      const normalized = {
        id: packDef.id,
        num: packDef.num || meta.num || packDef.id.toUpperCase(),
        name: packDef.name || meta.name || packDef.id,
        accent: packDef.accent || meta.accent || '#2dd4bf',
        games: []
      };

      packDef.games.forEach((g, idx) => {
        const game = Object.assign({
          id: `${normalized.id}-g${idx + 1}`,
          packId: normalized.id,
          packNum: normalized.num,
          packName: normalized.name,
          accent: normalized.accent,
          title: `Game ${idx + 1}`,
          desc: 'Beat the arcade challenge!',
          command: 'WIN IT!',
          mobileControl: 'tap-zones', // 'tap-zones' | 'horiz-drag' | 'tap-anywhere'
          controlsHint: 'A/D MOVE • W/SPACE ACTION'
        }, g);
        normalized.games.push(game);
        if (!this.gamesById.has(game.id)) {
          this.games.push(game);
        } else {
          const existingIdx = this.games.findIndex((item) => item.id === game.id);
          if (existingIdx >= 0) this.games[existingIdx] = game;
        }
        this.gamesById.set(game.id, game);
      });

      this.packs.set(normalized.id, normalized);
      this.listeners.forEach((fn) => {
        try { fn(normalized); } catch (e) {}
      });
    },

    onPackRegistered(fn) {
      this.listeners.push(fn);
    },

    loadPackScript(file) {
      if (this.loadedFiles.has(file)) return Promise.resolve(true);
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = file;
        script.async = true;
        script.onload = () => {
          this.loadedFiles.add(file);
          resolve(true);
        };
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    },

    async loadAllAvailablePacks() {
      const results = await Promise.all(PACK_MANIFEST.map((p) => this.loadPackScript(p.file)));
      return results.filter(Boolean).length;
    }
  };

  window.DeweyArcade = Object.assign(window.DeweyArcade || {}, registry);
})();
