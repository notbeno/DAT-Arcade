(function () {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  const MECHANIC_MODE = {
    zone_swing: 'timing', pump_and_flush: 'timing', pocket_read: 'timing', drift_apex: 'timing',
    lane_nitro: 'dodge', hover_reflect: 'dodge', carve_ollie: 'dodge', objection_gavel: 'dodge',
    stealth_coldcall: 'stealth', ember_idol: 'stealth', prep_sear: 'stealth',
    beat_bars: 'rhythm', rhythm_purge: 'rhythm', beat_vault: 'rhythm', trap_chain: 'rhythm',
    guard_counter: 'duel', ki_clash: 'duel', rune_parry: 'duel', reflex_cues: 'duel', micro_commands: 'duel'
  };

  class BossEncounterEngine {
    constructor(bossConfig, { onVictory, onDefeat, getAsset, isNightMode = false, drawProf, drawAvatar }) {
      this.cfg = bossConfig;
      this.mode = MECHANIC_MODE[bossConfig.mechanic] || 'duel';
      this.onVictory = onVictory;
      this.onDefeat = onDefeat;
      this.getAsset = getAsset || (() => null);
      this.isNightMode = !!isNightMode;
      this.drawProf = drawProf || null;
      this.drawAvatar = drawAvatar || null;

      this.strikesLeft = bossConfig.maxStrikes || 3;
      this.progress = 0;
      this.phase = 1;
      this.state = 'active';
      this.isHolding = false;
      this.holdTime = 0;
      this.tapQueued = false;
      this.feedbackText = '';
      this.feedbackTimer = 0;
      this.speed = (bossConfig.professor && bossConfig.professor.speed) || 1.2;

      // Shared Professor state
      this.prof = { x: 0.5, y: 0.28, vx: 0.22 * this.speed, action: 'idle', timer: 0.9 };

      // Mode-specific state
      this.cursor = 0.1; this.cursorDir = 1; this.sweetX = 0.5; this.isFeint = false;
      this.playerY = 0; this.vy = 0; this.hazards = []; this.spawnT = 0.7;
      this.stealthMeter = 0; this.profWatching = false; this.watchWarn = false; this.watchTimer = 1.4;
      this.notes = []; this.noteSpawnT = 0.5;
    }

    onPointerDown() {
      if (this.state !== 'active') return;
      this.isHolding = true;
      this.holdTime = 0;
      this.tapQueued = true;
    }

    onPointerUp() {
      this.isHolding = false;
      this.holdTime = 0;
    }

    update(dt) {
      if (this.state !== 'active') return;
      if (this.isHolding) this.holdTime += dt;
      if (this.feedbackTimer > 0) this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);

      this.phase = this.progress >= this.cfg.goalTarget * 0.5 ? 2 : 1;
      const mult = this.phase === 2 ? 1.22 : 1.0;

      this.prof.x += this.prof.vx * mult * dt;
      if (this.prof.x < 0.16) { this.prof.x = 0.16; this.prof.vx = Math.abs(this.prof.vx); }
      if (this.prof.x > 0.84) { this.prof.x = 0.84; this.prof.vx = -Math.abs(this.prof.vx); }

      if (this.mode === 'timing') this._updateTiming(dt, mult);
      else if (this.mode === 'dodge') this._updateDodge(dt, mult);
      else if (this.mode === 'stealth') this._updateStealth(dt, mult);
      else if (this.mode === 'rhythm') this._updateRhythm(dt, mult);
      else this._updateDuel(dt, mult);

      this.tapQueued = false;
    }

    // 1. TIMING BAR BOSSES (P04, P05, P14, P17)
    _updateTiming(dt, mult) {
      this.cursor += this.cursorDir * (0.95 * this.speed * mult) * dt;
      if (this.cursor <= 0.06) { this.cursor = 0.06; this.cursorDir = 1; }
      if (this.cursor >= 0.94) { this.cursor = 0.94; this.cursorDir = -1; }

      if (this.tapQueued) {
        if (this.isFeint) {
          this._takeStrike('BAITED BY RED FAKE!');
          this.isFeint = false;
        } else if (Math.abs(this.cursor - this.sweetX) <= 0.11) {
          this._scoreHit('SWEET SPOT!');
          this.sweetX = 0.2 + Math.random() * 0.6;
          this.isFeint = Math.random() < 0.22;
        } else {
          this._takeStrike('MISSED TIMING!');
        }
      }
      if (this.isFeint && (this.cursor <= 0.07 || this.cursor >= 0.93)) {
        this.isFeint = false;
      }
    }

    // 2. DODGE & HOVER BOSSES (P03, P12, P13, P20)
    _updateDodge(dt, mult) {
      if (this.tapQueued && this.playerY === 0) this.vy = 420;
      if (this.isHolding && this.playerY > 10) this.vy = Math.max(this.vy, -65); // hold to air-hover
      this.playerY += this.vy * dt;
      if (this.playerY > 0) this.vy -= 1150 * dt;
      if (this.playerY < 0) { this.playerY = 0; this.vy = 0; }

      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = (1.15 / (this.speed * mult));
        const high = Math.random() < 0.35;
        this.hazards.push({ x: 1.05, high, cleared: false });
      }

      for (let i = this.hazards.length - 1; i >= 0; i--) {
        const hz = this.hazards[i];
        hz.x -= (0.55 * this.speed * mult) * dt;
        if (Math.abs(hz.x - 0.25) < 0.06) {
          const hit = hz.high ? (this.playerY > 42) : (this.playerY < 34);
          if (hit) {
            this.hazards.splice(i, 1);
            this._takeStrike('HIT BY HAZARD!');
            continue;
          }
        }
        if (!hz.cleared && hz.x < 0.16) {
          hz.cleared = true;
          this._scoreHit('CLEAN DODGE!');
        }
        if (hz.x < -0.1) this.hazards.splice(i, 1);
      }
    }

    // 3. STEALTH / SUSTAIN BOSSES (P02, P06, P15)
    _updateStealth(dt, mult) {
      this.watchTimer -= dt * mult;
      if (this.watchTimer <= 0) {
        if (!this.profWatching && !this.watchWarn) {
          this.watchWarn = true;
          this.watchTimer = 0.55;
        } else if (this.watchWarn) {
          this.watchWarn = false;
          this.profWatching = true;
          this.watchTimer = 0.8 + Math.random() * 0.5;
        } else {
          this.profWatching = false;
          this.watchTimer = 1.1 + Math.random() * 0.7;
        }
      }

      if (this.isHolding) {
        if (this.profWatching) {
          this.profWatching = false;
          this.watchTimer = 1.0;
          this._takeStrike('CAUGHT IN THE ACT!');
          return;
        }
        this.stealthMeter += 58 * dt;
        if (this.stealthMeter >= 100) {
          this.stealthMeter = 0;
          this._scoreHit('WAVE CLEARED!');
        }
      }
    }

    // 4. RHYTHM / TRACK BOSSES (P09, P10, P16, P18)
    _updateRhythm(dt, mult) {
      this.noteSpawnT -= dt;
      if (this.noteSpawnT <= 0) {
        this.noteSpawnT = 0.85 / (this.speed * mult);
        const roll = Math.random();
        const type = roll < 0.25 ? 'bad' : (roll < 0.55 ? 'hold' : 'tap');
        this.notes.push({ x: 1.05, type, resolved: false });
      }

      for (let i = this.notes.length - 1; i >= 0; i--) {
        const n = this.notes[i];
        n.x -= (0.48 * this.speed * mult) * dt;
        const inZone = Math.abs(n.x - 0.26) < 0.085;

        if (!n.resolved && inZone) {
          if (n.type === 'tap' && this.tapQueued) {
            n.resolved = true; this.notes.splice(i, 1); this._scoreHit('PERFECT BEAT!'); continue;
          } else if (n.type === 'hold' && this.isHolding) {
            n.resolved = true; this.notes.splice(i, 1); this._scoreHit('HELD SUSTAIN!'); continue;
          } else if (n.type === 'bad' && this.tapQueued) {
            n.resolved = true; this.notes.splice(i, 1); this._takeStrike('RIGGED TRAP!'); continue;
          }
        }
        if (n.x < 0.12) {
          if (!n.resolved && n.type !== 'bad') this._takeStrike('MISSED BEAT!');
          this.notes.splice(i, 1);
        }
      }
    }

    // 5. DUEL / TELEGRAPH BOSSES (P01, P07, P08, P11, P19)
    _updateDuel(dt, mult) {
      this.prof.timer -= dt;
      if (this.prof.action === 'telegraph_tap' && this.tapQueued) this._scoreHit('CLEAN COUNTER!');
      else if (this.prof.action === 'telegraph_hold' && this.isHolding && this.holdTime >= 0.25) this._scoreHit('GUARD HELD!');
      else if (this.prof.action === 'feint' && this.tapQueued) this._takeStrike('BAITED BY FEINT!');

      if (this.prof.timer <= 0) {
        if (this.prof.action === 'telegraph_tap' || this.prof.action === 'telegraph_hold') {
          this._takeStrike('MISSED CUE!');
        } else {
          const r = Math.random();
          if (r < 0.28) { this.prof.action = 'feint'; this.prof.timer = 0.65; }
          else if (r < 0.64) { this.prof.action = 'telegraph_tap'; this.prof.timer = Math.max(0.45, 0.85 / mult); }
          else { this.prof.action = 'telegraph_hold'; this.prof.timer = Math.max(0.75, 1.15 / mult); }
        }
      }
    }

    _scoreHit(label) {
      this.progress = Math.min(this.cfg.goalTarget, this.progress + 1);
      this.prof.action = 'stunned';
      this.prof.timer = 0.42;
      this.feedbackText = label;
      this.feedbackTimer = 0.65;
      if (this.progress >= this.cfg.goalTarget) {
        this.state = 'victory';
        if (typeof this.onVictory === 'function') this.onVictory(this.cfg);
      }
    }

    _takeStrike(label) {
      this.strikesLeft -= 1;
      this.prof.action = 'idle';
      this.prof.timer = 0.55;
      this.feedbackText = label;
      this.feedbackTimer = 0.75;
      if (this.strikesLeft <= 0) {
        this.strikesLeft = 0;
        this.state = 'defeated';
        if (typeof this.onDefeat === 'function') this.onDefeat(this.cfg);
      }
    }

    render(ctx, w, h) {
      const arenaKey = this.isNightMode && this.cfg.nightArenaKey ? this.cfg.nightArenaKey : this.cfg.arenaKey;
      const arenaImg = this.getAsset(arenaKey);
      if (arenaImg) {
        ctx.drawImage(arenaImg, 0, 0, w, h);
      } else {
        ctx.fillStyle = this.phase === 2 ? '#230b18' : '#111827';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, h * 0.76, w, h * 0.24);
      }

      const px = this.prof.x * w;
      const py = this.prof.y * h;
      if (typeof this.drawProf === 'function') {
        const mood = (this.prof.action === 'stunned') ? 'squint' : (this.profWatching ? 'coldcall' : 'patrol');
        this.drawProf(ctx, px, py + 44, 2.1, mood);
      }

      // Mode-specific visuals
      if (this.mode === 'timing') {
        const bx = w * 0.12, bw = w * 0.76, by = h * 0.64;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(bx, by, bw, 24);
        ctx.fillStyle = this.isFeint ? '#ef4444' : '#22c55e';
        ctx.fillRect(bx + (this.sweetX - 0.11) * bw, by + 2, 0.22 * bw, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + this.cursor * bw - 4, by - 4, 8, 32);
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.5, h * 0.88, 1.8, 'squint');
      } else if (this.mode === 'dodge') {
        const groundY = h * 0.78;
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.25, groundY - this.playerY, 1.7, this.playerY > 10 ? 'celebrate' : 'patrol');
        this.hazards.forEach((hz) => {
          ctx.fillStyle = hz.high ? '#facc15' : '#ef4444';
          ctx.fillRect(hz.x * w - 14, hz.high ? groundY - 88 : groundY - 30, 28, 28);
        });
      } else if (this.mode === 'stealth') {
        const col = this.profWatching ? '#ef4444' : (this.watchWarn ? '#facc15' : '#22c55e');
        ctx.fillStyle = col;
        ctx.font = 'bold 16px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.profWatching ? 'WATCHING! HANDS OFF!' : (this.watchWarn ? 'TURNING...' : 'HOLD TO BUILD!'), w / 2, h * 0.52);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(w * 0.18, h * 0.58, w * 0.64, 20);
        ctx.fillStyle = '#2dd4bf'; ctx.fillRect(w * 0.18 + 2, h * 0.58 + 2, (w * 0.64 - 4) * clamp(this.stealthMeter / 100, 0, 1), 16);
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.5, h * 0.88, 1.8, this.isHolding ? 'turbo' : 'calm');
      } else if (this.mode === 'rhythm') {
        const ty = h * 0.62;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.fillRect(0, ty - 26, w, 52);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(w * 0.26, ty, 20, 0, Math.PI * 2); ctx.stroke();
        this.notes.forEach((n) => {
          ctx.fillStyle = n.type === 'bad' ? '#ef4444' : (n.type === 'hold' ? '#facc15' : '#38bdf8');
          ctx.beginPath(); ctx.arc(n.x * w, ty, 15, 0, Math.PI * 2); ctx.fill();
        });
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.5, h * 0.88, 1.7, 'calm');
      } else {
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.5, h * 0.88, 1.9, this.isHolding ? 'turbo' : 'calm');
        ctx.textAlign = 'center'; ctx.font = 'bold 18px "Silkscreen", monospace';
        if (this.prof.action === 'telegraph_tap') { ctx.fillStyle = '#38bdf8'; ctx.fillText('TAP NOW!', px, py - 58); }
        else if (this.prof.action === 'telegraph_hold') { ctx.fillStyle = '#facc15'; ctx.fillText('HOLD TO BRACE!', px, py - 58); }
        else if (this.prof.action === 'feint') { ctx.fillStyle = '#f87171'; ctx.fillText('FEINT — HANDS OFF!', px, py - 58); }
      }

      // 3-Strike HP Bar + Goal (No Timer)
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Silkscreen", monospace';
      const maxS = this.cfg.maxStrikes || 3;
      const hearts = '♥'.repeat(this.strikesLeft) + '♡'.repeat(maxS - this.strikesLeft);
      ctx.fillText(`HP ${hearts}  P${this.phase}`, 14, 92);
      ctx.fillText(`${this.progress}/${this.cfg.goalTarget} ${this.cfg.goalType.toUpperCase()}`, 14, 112);

      if (this.feedbackTimer > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText(this.feedbackText, w / 2, h * 0.45);
      }
      ctx.textAlign = 'left';
    }
  }

  window.BossEncounterEngine = BossEncounterEngine;
})();
