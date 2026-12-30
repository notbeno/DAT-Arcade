(function () {
  'use strict';

  class BossP02SupremeBench {
    constructor(cfg, { onVictory, onDefeat, fx, drawProf, drawAvatar }) {
      this.cfg = cfg;
      this.onVictory = onVictory;
      this.onDefeat = onDefeat;
      this.fx = fx || null;
      this.drawProf = drawProf || null;
      this.drawAvatar = drawAvatar || null;

      this.strikesLeft = 3;
      this.bossHp = 9; // 3 hits per phase
      this.maxHp = 9;
      this.state = 'active';
      this.isHolding = false;
      this.tapQueued = false;
      this.hurtFlash = 0;
      this.winAnimT = 0;

      // Phase 1: Socratic Ambush (Hold to type closing brief, release when red eyes flash)
      this.briefProg = 0;
      this.watching = false;
      this.watchWarn = false;
      this.watchT = 1.2;

      // Phase 2: Gavel Shockwaves + Flying Hearsay Exhibits
      this.py = 0;
      this.vy = 0;
      this.waves = [];
      this.waveT = 0.7;

      // Phase 3: Shatter 3 spinning CONTEMPT seals
      this.sealAng = 0;
      this.targetAng = 1.5;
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
      if (this.bossHp > 6) return 1;
      if (this.bossHp > 3) return 2;
      return 3;
    }

    _damageBoss(w, h, msg) {
      this.bossHp = Math.max(0, this.bossHp - 1);
      this.hurtFlash = 1;
      this.fx?.burst(w / 2, h * 0.3, ['#fbbf24', '#38bdf8', '#ffffff'], 20, 190);
      this.fx?.text(w / 2, h * 0.44, msg || 'SUSTAINED!', '#4ade80');
      if (this.bossHp <= 0) {
        this.state = 'victory';
        this.winAnimT = 0.01;
        this.fx?.confetti(w, h);
        this.onVictory?.(this.cfg);
      }
    }

    _takeStrike(w, h, msg) {
      this.strikesLeft = Math.max(0, this.strikesLeft - 1);
      this.fx?.burst(w / 2, h * 0.78, '#ef4444', 20, 180);
      this.fx?.text(w / 2, h * 0.66, msg || 'CONTEMPT!', '#ef4444');
      if (this.strikesLeft <= 0) {
        this.state = 'defeated';
        this.onDefeat?.(this.cfg);
      }
    }

    update(dt, w, h) {
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4);
      if (this.state === 'victory') {
        this.winAnimT += dt;
        return;
      }
      if (this.state !== 'active') return;

      const ph = this.phase;

      if (ph === 1) {
        this.watchT -= dt;
        if (this.watchT <= 0) {
          if (!this.watching && !this.watchWarn) { this.watchWarn = true; this.watchT = 0.5; }
          else if (this.watchWarn) { this.watchWarn = false; this.watching = true; this.watchT = 0.8; }
          else { this.watching = false; this.watchT = 1.15; }
        }
        if (this.isHolding) {
          if (this.watching) {
            this.watching = false; this.watchT = 1.0;
            this._takeStrike(w, h, 'CAUGHT TYPING!');
          } else {
            this.briefProg += 62 * dt;
            if (this.briefProg >= 100) {
              this.briefProg = 0;
              this._damageBoss(w, h, 'BRIEF FILED!');
            }
          }
        }
      } else if (ph === 2) {
        if (this.tapQueued && this.py === 0) this.vy = 420;
        this.py += this.vy * dt;
        if (this.py > 0) this.vy -= 1180 * dt;
        if (this.py < 0) { this.py = 0; this.vy = 0; }

        this.waveT -= dt;
        if (this.waveT <= 0) {
          this.waveT = 1.15;
          this.waves.push({ x: w + 24, counterable: Math.random() < 0.55 });
        }
        const px = w * 0.25;
        for (let i = this.waves.length - 1; i >= 0; i--) {
          const wv = this.waves[i];
          wv.x -= 265 * dt;
          if (Math.abs(wv.x - px) < 24) {
            if (wv.counterable && this.py > 24) {
              this.waves.splice(i, 1);
              this._damageBoss(w, h, 'OBJECTED!');
              continue;
            } else if (!wv.counterable && this.py < 24) {
              this.waves.splice(i, 1);
              this._takeStrike(w, h, 'GAVEL WAVE!');
              continue;
            }
          }
          if (wv.x < -30) this.waves.splice(i, 1);
        }
      } else {
        this.sealAng = (this.sealAng + 3.2 * dt) % (Math.PI * 2);
        if (this.tapQueued) {
          const d = Math.min(Math.abs(this.sealAng - this.targetAng), Math.PI * 2 - Math.abs(this.sealAng - this.targetAng));
          if (d < 0.48) {
            this.targetAng = (this.targetAng + 1.8 + Math.random() * 2.2) % (Math.PI * 2);
            this._damageBoss(w, h, 'SEAL SHATTERED!');
          } else {
            this._takeStrike(w, h, 'OVERRULED!');
          }
        }
      }

      this.tapQueued = false;
    }

    render(ctx, w, h) {
      ctx.fillStyle = this.state === 'victory' ? '#0b2920' : '#1c120d';
      ctx.fillRect(0, 0, w, h);

      // Mahogany Supreme Bench
      ctx.fillStyle = '#472c1b';
      ctx.fillRect(w * 0.14, h * 0.36, w * 0.72, 34);

      const cx = w / 2, cy = h * 0.34;
      const jx = this.hurtFlash > 0 ? (Math.random() - 0.5) * 10 : 0;

      if (this.drawProf) {
        this.drawProf(ctx, cx + jx, cy + 8, 2.1, this.watching || this.hurtFlash > 0 ? 'coldcall' : 'calm');
      }

      // Exaggerated flying Judge Wig on Victory!
      if (this.state === 'victory') {
        const fly = this.winAnimT;
        ctx.save();
        ctx.translate(cx + Math.sin(fly * 12) * 30, cy - 54 - fly * 170);
        ctx.rotate(fly * 8);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-20, -12, 40, 22);
        ctx.restore();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 44px "Jersey 10", monospace';
        ctx.fillText('CASE DISMISSED!!', w / 2, h * 0.56);
        ctx.textAlign = 'left';
        return;
      }

      if (this.phase === 1) {
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px "Silkscreen", monospace';
        ctx.fillStyle = this.watching ? '#ef4444' : (this.watchWarn ? '#facc15' : '#4ade80');
        ctx.fillText(this.watching ? 'WATCHING! HANDS OFF!' : (this.watchWarn ? 'LOOKING UP...' : 'HOLD TO TYPE BRIEF!'), cx, h * 0.54);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(w * 0.2, h * 0.6, w * 0.6, 18);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(w * 0.2 + 2, h * 0.6 + 2, (w * 0.6 - 4) * (this.briefProg / 100), 14);
        if (this.drawAvatar) this.drawAvatar(ctx, cx, h * 0.86, 1.7, this.isHolding ? 'turbo' : 'calm');
      } else if (this.phase === 2) {
        const floorY = h * 0.82;
        if (this.drawAvatar) this.drawAvatar(ctx, w * 0.25, floorY - this.py, 1.6, this.py > 10 ? 'celebrate' : 'patrol');
        this.waves.forEach((wv) => {
          ctx.fillStyle = wv.counterable ? '#facc15' : '#ef4444';
          ctx.fillRect(wv.x - 16, wv.counterable ? floorY - 72 : floorY - 26, 32, 24);
        });
      } else {
        const ry = h * 0.66, r = 56;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, ry, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(cx, ry, r, this.targetAng - 0.36, this.targetAng + 0.36); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(cx + Math.cos(this.sealAng) * r, ry + Math.sin(this.sealAng) * r, 10, 0, Math.PI * 2); ctx.fill();
      }

      const hint = this.phase === 1 ? 'P1: HOLD TO TYPE • RELEASE ON RED' : (this.phase === 2 ? 'P2: TAP TO JUMP RED WAVES & HIT GOLD' : 'P3: TAP INSIDE GOLD CONTEMPT SEAL');
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Silkscreen", monospace';
      ctx.fillText(`HP ${'♥'.repeat(this.strikesLeft)}${'♡'.repeat(3 - this.strikesLeft)}`, 14, 88);
      ctx.fillText(`BENCH: ${this.bossHp}/${this.maxHp}  P${this.phase}`, 14, 106);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 9px "Silkscreen", monospace';
      ctx.fillText(hint, w / 2, h - 18);
      ctx.textAlign = 'left';
    }
  }

  window.BossP02SupremeBench = BossP02SupremeBench;
})();
