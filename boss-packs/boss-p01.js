(function () {
  'use strict';

  class BossP01ArcadeCore {
    constructor(cfg, { onVictory, onDefeat, fx, drawProf, drawAvatar }) {
      this.cfg = cfg;
      this.onVictory = onVictory;
      this.onDefeat = onDefeat;
      this.fx = fx || null;
      this.drawProf = drawProf || null;
      this.drawAvatar = drawAvatar || null;

      this.strikesLeft = 3;
      this.coreHp = 9; // 3 hits per phase
      this.maxHp = 9;
      this.state = 'active';
      this.isHolding = false;
      this.tapQueued = false;

      // Phase 1: Shield Break
      this.shieldAng = 0;
      this.shots = [];

      // Phase 2: Pulse Overload
      this.orbs = [];
      this.orbT = 0.6;

      // Phase 3: Shockwave Jump + Core Lock
      this.py = 0;
      this.vy = 0;
      this.waves = [];
      this.waveT = 0.8;
      this.lockCharge = 0;

      this.hurtFlash = 0;
      this.winAnimT = 0;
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
        this.winAnimT = 0.01;
        this.fx?.confetti(w, h);
        this.fx?.burst(w / 2, h * 0.3, ['#facc15', '#2dd4bf', '#f43f5e', '#ffffff'], 42, 260);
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
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4);

      // Exaggerated 1.5s victory animation (2x longer!)
      if (this.state === 'victory') {
        this.winAnimT += dt;
        if (Math.random() < 0.35) {
          this.fx?.burst(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.4), ['#facc15', '#2dd4bf', '#f43f5e'], 10, 180);
        }
        return;
      }
      if (this.state !== 'active') return;

      const ph = this.phase;

      if (ph === 1) {
        this.shieldAng = (this.shieldAng + 2.3 * dt) % (Math.PI * 2);
        if (this.tapQueued) this.shots.push({ y: h * 0.82 });
        for (let i = this.shots.length - 1; i >= 0; i--) {
          this.shots[i].y -= 440 * dt;
          if (this.shots[i].y <= h * 0.3 + 46) {
            const rel = ((Math.PI / 2 - this.shieldAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const inGap = rel < 0.95 || rel > Math.PI * 2 - 0.95;
            this.shots.splice(i, 1);
            if (inGap) this._damageCore(w, h);
            else this._takeStrike(w, h, 'BLOCKED!');
          }
        }
      } else if (ph === 2) {
        this.orbT -= dt;
        if (this.orbT <= 0) {
          this.orbT = 1.02;
          this.orbs.push({ y: h * 0.35, bad: Math.random() < 0.35 });
        }
        for (let i = this.orbs.length - 1; i >= 0; i--) {
          const o = this.orbs[i];
          o.y += 235 * dt;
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
        if (this.tapQueued && this.py === 0) this.vy = 415;
        this.py += this.vy * dt;
        if (this.py > 0) this.vy -= 1150 * dt;
        if (this.py < 0) { this.py = 0; this.vy = 0; }

        if (this.isHolding) {
          this.lockCharge += 78 * dt;
          if (this.lockCharge >= 100) {
            this.lockCharge = 0;
            this._damageCore(w, h);
          }
        }

        this.waveT -= dt;
        if (this.waveT <= 0) { this.waveT = 1.12; this.waves.push({ r: 24 }); }
        for (let i = this.waves.length - 1; i >= 0; i--) {
          this.waves[i].r += 245 * dt;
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
      ctx.fillStyle = this.state === 'victory' ? '#0b2920' : (this.phase === 3 ? '#1c0818' : '#090d1a');
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(45, 212, 191, 0.1)';
      for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }

      const cx = w / 2, cy = h * 0.32;
      const jx = this.hurtFlash > 0 ? (Math.random() - 0.5) * 10 : 0;

      // Professor Boss (spins & blasts off screen during victory!)
      ctx.save();
      if (this.state === 'victory') {
        const fly = this.winAnimT;
        ctx.translate(cx + Math.sin(fly * 14) * 35, cy - fly * 190);
        ctx.rotate(fly * 9);
        ctx.scale(Math.max(0.15, 1 - fly * 0.55), Math.max(0.15, 1 - fly * 0.55));
        if (this.drawProf) this.drawProf(ctx, 0, 38, 2.2, 'squint');
      } else {
        ctx.translate(cx + jx, cy);
        if (this.drawProf) this.drawProf(ctx, 0, 38, 2.2, this.hurtFlash > 0 ? 'squint' : 'coldcall');
      }
      ctx.restore();

      if (this.state === 'victory') {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 46px "Jersey 10", monospace';
        ctx.fillText('BOSS DEFEATED!!', w / 2, h * 0.54);
        ctx.textAlign = 'left';
        return;
      }

      if (this.phase === 1) {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 58, this.shieldAng + 0.95, this.shieldAng + Math.PI * 2 - 0.95);
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        this.shots.forEach((s) => ctx.fillRect(cx - 4, s.y - 12, 8, 18));
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(cx - 16, h * 0.82, 32, 16);
      } else if (this.phase === 2) {
        ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, h * 0.78, 24, 0, Math.PI * 2); ctx.stroke();
        this.orbs.forEach((o) => {
          ctx.fillStyle = o.bad ? '#ef4444' : '#facc15';
          ctx.beginPath(); ctx.arc(cx, o.y, 14, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        this.waves.forEach((wv) => {
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, wv.r, 0, Math.PI * 2); ctx.stroke();
        });
        if (this.drawAvatar) this.drawAvatar(ctx, cx, h * 0.82 - this.py, 1.5, this.isHolding ? 'turbo' : 'squint');
        ctx.fillStyle = '#0f172a'; ctx.fillRect(w * 0.25, h * 0.9, w * 0.5, 10);
        ctx.fillStyle = '#facc15'; ctx.fillRect(w * 0.25, h * 0.9, w * 0.5 * (this.lockCharge / 100), 10);
      }

      // Dynamic Phase Control Hint
      const phaseHint = this.phase === 1 ? 'P1: TAP TO SHOOT THROUGH SHIELD GAP' : (this.phase === 2 ? 'P2: TAP GOLD ORBS IN RING (IGNORE RED)' : 'P3: TAP TO JUMP WAVES • HOLD TO CHARGE');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Silkscreen", monospace';
      ctx.fillText(`HP ${'♥'.repeat(this.strikesLeft)}${'♡'.repeat(3 - this.strikesLeft)}`, 14, 88);
      ctx.fillText(`BOSS: ${this.coreHp}/${this.maxHp}  P${this.phase}`, 14, 106);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#2dd4bf';
      ctx.font = 'bold 9px "Silkscreen", monospace';
      ctx.fillText(phaseHint, w / 2, h - 18);
      ctx.textAlign = 'left';
    }
  }

  window.BossP01ArcadeCore = BossP01ArcadeCore;
})();
