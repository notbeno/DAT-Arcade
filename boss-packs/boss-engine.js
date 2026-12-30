(function () {
  'use strict';

  class BossEncounterEngine {
    constructor(bossConfig, { onVictory, onDefeat, getAsset, isNightMode = false, drawProf, drawAvatar }) {
      this.cfg = bossConfig;
      this.onVictory = onVictory;
      this.onDefeat = onDefeat;
      this.getAsset = getAsset || (() => null);
      this.isNightMode = !!isNightMode;
      this.drawProf = drawProf || null;
      this.drawAvatar = drawAvatar || null;

      this.strikesLeft = bossConfig.maxStrikes || 3;
      this.progress = 0;
      this.phase = 1;
      this.state = 'active'; // 'active' | 'victory' | 'defeated'

      this.isHolding = false;
      this.holdTime = 0;
      this.tapQueued = false;
      this.feedbackText = '';
      this.feedbackTimer = 0;

      const profSpeed = (bossConfig.professor && bossConfig.professor.speed) || 1.2;
      this.prof = {
        x: 0.5,
        y: 0.31,
        vx: 0.24 * profSpeed,
        action: 'idle', // 'idle' | 'telegraph_tap' | 'telegraph_hold' | 'feint' | 'stunned'
        timer: 1.0,
        baseWindow: Math.max(0.45, 1.02 - profSpeed * 0.2)
      };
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
      const speedMult = this.phase === 2 ? 1.25 : 1.0;

      this.prof.x += this.prof.vx * speedMult * dt;
      if (this.prof.x < 0.16) { this.prof.x = 0.16; this.prof.vx = Math.abs(this.prof.vx); }
      if (this.prof.x > 0.84) { this.prof.x = 0.84; this.prof.vx = -Math.abs(this.prof.vx); }

      this.prof.timer -= dt;

      if (this.prof.action === 'telegraph_tap' && this.tapQueued) {
        this._scoreHit('CLEAN COUNTER!');
      } else if (this.prof.action === 'telegraph_hold' && this.isHolding && this.holdTime >= 0.26) {
        this._scoreHit('GUARD HELD!');
      } else if (this.prof.action === 'feint' && this.tapQueued) {
        this._takeStrike('BAITED BY FEINT!');
      }

      this.tapQueued = false;

      if (this.prof.timer <= 0) {
        if (this.prof.action === 'telegraph_tap' || this.prof.action === 'telegraph_hold') {
          this._takeStrike('MISSED CUE!');
        } else {
          this._spawnNextCue();
        }
      }
    }

    _spawnNextCue() {
      const profCfg = this.cfg.professor || {};
      const feintRate = (profCfg.feintRate ?? 0.3) + (this.phase === 2 ? 0.08 : 0);
      const winDur = this.phase === 2 ? this.prof.baseWindow * 0.85 : this.prof.baseWindow;
      const roll = Math.random();

      if (roll < feintRate) {
        this.prof.action = 'feint';
        this.prof.timer = 0.65;
      } else if (roll < 0.62) {
        this.prof.action = 'telegraph_tap';
        this.prof.timer = winDur;
      } else {
        this.prof.action = 'telegraph_hold';
        this.prof.timer = winDur + 0.38;
      }
    }

    _scoreHit(label) {
      this.progress = Math.min(this.cfg.goalTarget, this.progress + 1);
      this.prof.action = 'stunned';
      this.prof.timer = 0.45;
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
      this.prof.timer = 0.6;
      this.feedbackText = label;
      this.feedbackTimer = 0.75;

      if (this.strikesLeft <= 0) {
        this.strikesLeft = 0;
        this.state = 'defeated';
        if (typeof this.onDefeat === 'function') this.onDefeat(this.cfg);
      }
    }

    render(ctx, w, h) {
      // 1. Arena backdrop (optional loaded image, procedural fallback)
      const arenaKey = this.isNightMode && this.cfg.nightArenaKey ? this.cfg.nightArenaKey : this.cfg.arenaKey;
      const arenaImg = this.getAsset(arenaKey);
      if (arenaImg) {
        ctx.drawImage(arenaImg, 0, 0, w, h);
      } else {
        ctx.fillStyle = this.phase === 2 ? '#230b18' : '#111827';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        for (let x = 0; x < w; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, h * 0.76, w, h * 0.24);
      }

      // 2. Professor Rival
      const px = this.prof.x * w;
      const py = this.prof.y * h;
      if (typeof this.drawProf === 'function') {
        const mood = this.prof.action === 'stunned' ? 'squint' : 'coldcall';
        this.drawProf(ctx, px, py + 44, 2.2, mood);
      } else {
        ctx.fillStyle = this.prof.action === 'stunned' ? '#facc15' : '#ef4444';
        ctx.fillRect(px - 26, py - 32, 52, 64);
      }

      // 3. Player Avatar (bottom center)
      if (typeof this.drawAvatar === 'function') {
        this.drawAvatar(ctx, w * 0.5, h * 0.88, 2.0, this.isHolding ? 'turbo' : 'calm');
      }

      // 4. Telegraph Cue
      ctx.textAlign = 'center';
      ctx.font = 'bold 18px "Silkscreen", monospace';
      if (this.prof.action === 'telegraph_tap') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('TAP NOW!', px, py - 68);
      } else if (this.prof.action === 'telegraph_hold') {
        ctx.fillStyle = '#facc15';
        ctx.fillText('HOLD TO BRACE!', px, py - 68);
      } else if (this.prof.action === 'feint') {
        ctx.fillStyle = '#f87171';
        ctx.fillText('FEINT — HANDS OFF!', px, py - 68);
      }

      // 5. 3-Strike HP Bar + Objective (No Timer)
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Silkscreen", monospace';
      const maxS = this.cfg.maxStrikes || 3;
      const hearts = '♥'.repeat(this.strikesLeft) + '♡'.repeat(maxS - this.strikesLeft);
      ctx.fillText(`HP ${hearts}  P${this.phase}`, 14, 96);
      ctx.fillText(`${this.progress}/${this.cfg.goalTarget} ${this.cfg.goalType.toUpperCase()}`, 14, 116);

      if (this.feedbackTimer > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText(this.feedbackText, w / 2, h * 0.62);
      }
      ctx.textAlign = 'left';
    }
  }

  window.BossEncounterEngine = BossEncounterEngine;
})();
