(function () {
  'use strict';

  class BossP01ArcadeCore {
    constructor(cfg, { onVictory, onDefeat, fx }) {
      this.cfg = cfg;
      this.onVictory = onVictory;
      this.onDefeat = onDefeat;
      this.fx = fx || null;

      this.strikesLeft = 3;
      this.coreHp = 9; // 3 hits per phase -> 3 phases!
      this.maxHp = 9;
      this.state = 'active';
      this.isHolding = false;
      this.tapQueued = false;

      // Phase 1: Shield Break
      this.shieldAng = 0;
      this.shots = [];

      // Phase 2: Pulse Overload (Hold to shield red beam, tap gold orb)
      this.orbs = [];
      this.orbT = 0.6;
      this.beamTimer = 1.6;
      this.beamActive = 0;

      // Phase 3: Shockwave Jump + Core Lock
      this.py = 0;
      this.vy = 0;
      this.waves = [];
      this.waveT = 0.8;
      this.lockCharge = 0;

      this.hurtFlash = 0;
      this.glitchT = 0;
    }

    onPointerDown() {
      if (this.state !== 'active') return;
      this.isHolding = true;
      this.tapQueued = true;
    }

    onPointerUp() {
      this.isHolding = false;
    }

    get phase() {
      if (this.coreHp > 6) return 1;
      if (this.coreHp > 3) return 2;
      return 3;
    }

    _damageCore(w, h) {
      this.coreHp = Math.max(0, this.coreHp - 1);
      this.hurtFlash = 1;
      this.fx?.burst(w / 2, h * 0.3, ['#2dd4bf', '#facc15', '#ffffff'], 18, 190);
      this.fx?.ring(w / 2, h * 0.3, '#facc15', 75);
      if (this.coreHp <= 0) {
        this.state = 'victory';
        this.fx?.confetti(w, h);
        this.onVictory?.(this.cfg);
      }
    }

    _takeStrike(w, h, msg) {
      this.strikesLeft = Math.max(0, this.strikesLeft - 1);
      this.fx?.burst(w / 2, h * 0.8, '#ef4444', 20, 180);
      this.fx?.text(w / 2, h * 0.68, msg || 'STRIKE!', '#ef4444');
      if (this.strikesLeft <= 0) {
        this.state = 'defeated';
        this.onDefeat?.(this.cfg);
      }
    }

    update(dt, w, h) {
      this.glitchT += dt * 8;
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4);
      if (this.state !== 'active') return;

      const ph = this.phase;

      if (ph === 1) {
        this.shieldAng = (this.shieldAng + 2.3 * dt) % (Math.PI * 2);
        if (this.tapQueued) this.shots.push({ y: h * 0.82 });
        for (let i = this.shots.length - 1; i >= 0; i--) {
          this.shots[i].y -= 440 * dt;
          if (this.shots[i].y <= h * 0.3 + 46) {
            // Check if shot hits gap (bottom of ring = PI/2)
            const rel = ((Math.PI / 2 - this.shieldAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const inGap = rel < 0.9 || rel > Math.PI * 2 - 0.9;
            this.shots.splice(i, 1);
            if (inGap) this._damageCore(w, h);
            else this._takeStrike(w, h, 'BLOCKED!');
          }
        }
      } else if (ph === 2) {
        this.orbT -= dt;
        if (this.orbT <= 0) {
          this.orbT = 1.05;
          this.orbs.push({ y: h * 0.35, bad: Math.random() < 0.35 });
        }
        for (let i = this.orbs.length - 1; i >= 0; i--) {
          const o = this.orbs[i];
          o.y += 230 * dt;
          const inRing = Math.abs(o.y - h * 0.78) < 28;
          if (inRing && this.tapQueued) {
            this.orbs.splice(i, 1);
            if (!o.bad) this._damageCore(w, h);
            else this._takeStrike(w, h, 'RED GLITCH!');
            continue;
          }
          if (o.y > h * 0.9) {
            if (!o.bad) this._takeStrike(w, h, 'MISSED ORB!');
            this.orbs.splice(i, 1);
          }
        }
      } else {
        // Phase 3: Jump shockwaves + hold in air to overcharge core
        if (this.tapQueued && this.py === 0) this.vy = 410;
        this.py += this.vy * dt;
        if (this.py > 0) this.vy -= 1150 * dt;
        if (this.py < 0) { this.py = 0; this.vy = 0; }

        if (this.isHolding) {
          this.lockCharge += 75 * dt;
          if (this.lockCharge >= 100) {
            this.lockCharge = 0;
            this._damageCore(w, h);
          }
        }

        this.waveT -= dt;
        if (this.waveT <= 0) { this.waveT = 1.15; this.waves.push({ r: 24 }); }
        for (let i = this.waves.length - 1; i >= 0; i--) {
          this.waves[i].r += 240 * dt;
          if (Math.abs(this.waves[i].r - (h * 0.52)) < 16 && this.py < 24) {
            this.waves.splice(i, 1);
            this._takeStrike(w, h, 'SHOCKWAVE!');
            continue;
          }
          if (this.waves[i].r > Math.max(w, h)) this.waves.splice(i, 1);
        }
      }

      this.tapQueued = false;
    }

    render(ctx, w, h) {
      ctx.fillStyle = this.phase === 3 ? '#1c0818' : '#090d1a';
      ctx.fillRect(0, 0, w, h);

      // Animated CRT scanline grid
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.1)';
      for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }

      const cx = w / 2, cy = h * 0.3;
      const jx = this.hurtFlash > 0 ? (Math.random() - 0.5) * 8 : 0;

      // Sentient 80s Arcade CPU Body
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : '#1e293b';
      ctx.fillRect(cx - 40 + jx, cy - 34, 80, 68);
      ctx.strokeStyle = this.phase === 3 ? '#f43f5e' : '#2dd4bf';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 40 + jx, cy - 34, 80, 68);

      // Glowing Pixel Eye
      ctx.fillStyle = this.phase === 3 ? '#ef4444' : '#facc15';
      ctx.fillRect(cx - 20 + jx, cy - 10, 40, 16);
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(cx - 6 + Math.sin(this.glitchT) * 8, cy - 6, 12, 8);

      if (this.phase === 1) {
        // Rotating Shield Ring with open gap
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 56, this.shieldAng + 0.9, this.shieldAng + Math.PI * 2 - 0.9);
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        this.shots.forEach((s) => ctx.fillRect(cx - 4, s.y - 12, 8, 18));
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(cx - 16, h * 0.82, 32, 16);
      } else if (this.phase === 2) {
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, h * 0.78, 24, 0, Math.PI * 2); ctx.stroke();
        this.orbs.forEach((o) => {
          ctx.fillStyle = o.bad ? '#ef4444' : '#facc15';
          ctx.beginPath(); ctx.arc(cx, o.y, 14, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        this.waves.forEach((wv) => {
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, wv.r, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(cx - 14, h * 0.82 - this.py - 28, 28, 28);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(w * 0.25, h * 0.9, w * 0.5, 10);
        ctx.fillStyle = '#facc15'; ctx.fillRect(w * 0.25, h * 0.9, w * 0.5 * (this.lockCharge / 100), 10);
      }

      // HUD: 3-Strike HP & Boss Core HP
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Silkscreen", monospace';
      ctx.fillText(`HP ${'♥'.repeat(this.strikesLeft)}${'♡'.repeat(3 - this.strikesLeft)}`, 14, 88);
      ctx.fillText(`CORE: ${this.coreHp}/${this.maxHp}  P${this.phase}`, 14, 106);
    }
  }

  window.BossP01ArcadeCore = BossP01ArcadeCore;
})();
