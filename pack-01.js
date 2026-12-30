/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 01: CORE ARCADE & REFLEX (REWORKED)
   High-Detail Animations • Win/Loss Payoffs • Mobile Tap/Hold Nativee
   ========================================================================== */

(function () {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function drawCenterText(ctx, text, x, y, font, color) {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawGoalBadge(ctx, w, text, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 23, 0.84)';
    ctx.fillRect(w / 2 - 82, 52, 164, 22);
    ctx.strokeStyle = color || '#2dd4bf';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 82, 52, 164, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#2dd4bf';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. STACK DROP (Speeds up every block + shockwaves & slice physics)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-stack-drop',
      title: 'STACK DROP',
      desc: 'Drop oscillating neon slabs onto the tower—each block speeds up the rail!',
      command: 'STACK IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO DROP SLAB',
      create(api) {
        const targetDrops = api.mode === 'turbo' ? 3 : 2;
        const blocks = [];
        let mover = null;
        let dropped = 0;
        let slices = [];
        let perfectStreak = 0;
        let inited = false;
        let camY = 0;

        function init(w) {
          inited = true;
          const baseW = Math.min(164, w * 0.44);
          blocks.push({ x: (w - baseW) / 2, w: baseW, flash: 0, perfect: false });
          mover = {
            x: 24,
            w: baseW,
            dir: 1,
            speed: (185 + (api.mode === 'turbo' ? 50 : 0)) * api.speed
          };
        }

        return {
          update(dt, inp, w, h) {
            if (!inited) init(w);
            const rowH = 22;
            const targetCam = Math.max(0, (blocks.length - 6) * rowH);
            camY += (targetCam - camY) * Math.min(1, dt * 10);

            blocks.forEach((b) => { b.flash = Math.max(0, b.flash - dt * 3.5); });
            for (let i = slices.length - 1; i >= 0; i--) {
              const s = slices[i];
              s.y += s.vy * dt;
              s.vy += 620 * dt;
              s.rot += s.vrot * dt;
              s.life -= dt;
              if (s.life <= 0) slices.splice(i, 1);
            }

            if (api.payoff) return;

            mover.x += mover.dir * mover.speed * dt;
            if (mover.x < 14) { mover.x = 14; mover.dir = 1; }
            if (mover.x + mover.w > w - 14) { mover.x = w - 14 - mover.w; mover.dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const prev = blocks[blocks.length - 1];
              const left = Math.max(prev.x, mover.x);
              const right = Math.min(prev.x + prev.w, mover.x + mover.w);
              const overlap = right - left;
              const dropY = h - 78 - blocks.length * rowH + camY;

              if (overlap < 10) {
                slices.push({ x: mover.x, w: mover.w, y: dropY, vy: -40, rot: 0, vrot: mover.dir * 3.5, life: 1.0, col: '#f43f5e' });
                api.fx?.burst(mover.x + mover.w / 2, dropY, '#ef4444', 18, 180);
                api.fx?.text(mover.x + mover.w / 2, dropY - 16, 'MISSED!', '#ef4444');
                api.lose();
                return;
              }

              const perfect = Math.abs(mover.x - prev.x) < 6;
              if (!perfect) {
                perfectStreak = 0;
                if (mover.x < prev.x) {
                  slices.push({ x: mover.x, w: prev.x - mover.x, y: dropY, vy: -20, rot: 0, vrot: -4.2, life: 0.85, col: '#f43f5e' });
                } else if (mover.x + mover.w > prev.x + prev.w) {
                  slices.push({ x: prev.x + prev.w, w: (mover.x + mover.w) - (prev.x + prev.w), y: dropY, vy: -20, rot: 0, vrot: 4.2, life: 0.85, col: '#f43f5e' });
                }
              } else {
                perfectStreak++;
                api.fx?.ring(prev.x + prev.w / 2, dropY + 10, '#fbbf24', prev.w * 0.85);
                api.fx?.text(prev.x + prev.w / 2, dropY - 14, perfectStreak > 1 ? `PERFECT x${perfectStreak}!` : 'PERFECT!', '#fbbf24');
              }

              const finalW = perfect ? prev.w : overlap;
              const finalX = perfect ? prev.x : left;
              blocks.push({ x: finalX, w: finalW, perfect, flash: 1 });
              dropped++;
              api.addScore(perfect ? 150 : 100);
              api.fx?.burst(finalX + finalW / 2, dropY + 10, perfect ? '#fbbf24' : '#2dd4bf', perfect ? 18 : 10, 140);
              api.sfx(perfect ? 'win' : 'score');

              mover.w = finalW;
              // Speeds up slightly with every single block placed
              mover.speed = Math.min(540, mover.speed * 1.07 + 14);
              if (api.isDocket && dropped >= targetDrops) api.win();
            }
          },
          draw(ctx, w, h) {
            if (!inited) init(w);
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#070b16');
            grad.addColorStop(1, '#111c33');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Animated parallax grid
            ctx.strokeStyle = 'rgba(45, 212, 191, 0.09)';
            for (let gx = 0; gx < w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
            for (let gy = (camY % 32); gy < h; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

            const rowH = 22;
            const baseY = h - 78;

            blocks.forEach((b, idx) => {
              const y = baseY - idx * rowH + camY;
              ctx.fillStyle = b.flash > 0 ? '#ffffff' : (b.perfect ? '#fbbf24' : (idx % 2 === 0 ? '#2dd4bf' : '#0ea5e9'));
              ctx.fillRect(b.x, y, b.w, rowH - 3);
              ctx.fillStyle = 'rgba(255,255,255,0.28)';
              ctx.fillRect(b.x, y, b.w, 4);
              ctx.fillStyle = 'rgba(0,0,0,0.22)';
              ctx.fillRect(b.x, y + rowH - 7, b.w, 4);
            });

            if (mover && !api.payoff) {
              const my = baseY - blocks.length * rowH + camY;
              // Motion trail
              ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
              ctx.fillRect(mover.x - mover.dir * 14, my, mover.w, rowH - 3);
              ctx.fillStyle = '#f43f5e';
              ctx.fillRect(mover.x, my, mover.w, rowH - 3);
              ctx.fillStyle = '#fecdd3';
              ctx.fillRect(mover.x, my, mover.w, 4);
            }

            slices.forEach((s) => {
              ctx.save();
              ctx.globalAlpha = Math.max(0, s.life);
              ctx.translate(s.x + s.w / 2, s.y + 8);
              ctx.rotate(s.rot);
              ctx.fillStyle = s.col;
              ctx.fillRect(-s.w / 2, -8, s.w, 16);
              ctx.restore();
            });

            if (api.isDocket) drawGoalBadge(ctx, w, `STACK ${dropped}/${targetDrops}`, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. ORBIT LOCK (Starfield, thruster trail, lock pulse & drift-off fail)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-orbit-lock',
      title: 'ORBIT LOCK',
      desc: 'Tap at the exact instant the spinning satellite enters the glowing orbital zone.',
      command: 'LOCK ON!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP INSIDE GREEN ARC',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let angle = 0;
        let dir = 1;
        let speed = 2.6 * api.speed;
        let targetAngle = 1.2 + api.rng() * 3.5;
        let arcSpan = api.mode === 'turbo' ? 0.62 : 0.78;
        let locks = 0;
        let flash = 0;
        let driftDist = 0;
        const trail = [];
        const stars = Array.from({ length: 28 }, () => ({ x: api.rng(), y: api.rng(), s: 1 + api.rng() * 2, tw: api.rng() * 6 }));

        function normAngle(a) { let r = a % (Math.PI * 2); return r < 0 ? r + Math.PI * 2 : r; }
        function angleDist(a, b) { const d = Math.abs(normAngle(a) - normAngle(b)); return Math.min(d, Math.PI * 2 - d); }

        return {
          update(dt, inp, w, h) {
            flash = Math.max(0, flash - dt * 3);
            stars.forEach((st) => { st.tw += dt * 3; });

            if (api.payoff === 'lose') { driftDist += 180 * dt; return; }
            if (api.payoff === 'win') { angle = normAngle(angle + dir * speed * 0.4 * dt); return; }

            angle = normAngle(angle + dir * speed * dt);
            trail.push(angle);
            if (trail.length > 10) trail.shift();

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const cx = w / 2, cy = h / 2 + 6, rad = Math.min(w, h) * 0.28;
              const ox = cx + Math.cos(angle) * rad;
              const oy = cy + Math.sin(angle) * rad;

              if (angleDist(angle, targetAngle) <= arcSpan * 0.55) {
                locks++;
                api.addScore(120);
                api.sfx('score');
                api.fx?.burst(ox, oy, ['#22c55e', '#fbbf24'], 14, 150);
                api.fx?.ring(cx, cy, '#22c55e', rad * 1.25);
                api.fx?.text(ox, oy - 16, 'LOCKED!', '#4ade80');
                flash = 1;
                dir *= -1;
                speed = Math.min(5.8, speed + 0.32);
                arcSpan = Math.max(0.38, arcSpan - 0.04);
                targetAngle = normAngle(angle + dir * (1.5 + api.rng() * 2.8));
                if (api.isDocket && locks >= goal) api.win();
              } else {
                api.fx?.burst(ox, oy, '#ef4444', 18, 170);
                api.fx?.text(ox, oy - 16, 'OFF ORBIT!', '#ef4444');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#070a14';
            ctx.fillRect(0, 0, w, h);

            stars.forEach((st) => {
              ctx.fillStyle = `rgba(226, 232, 240, ${0.35 + Math.sin(st.tw) * 0.35})`;
              ctx.fillRect(st.x * w, st.y * h, st.s, st.s);
            });

            const cx = w / 2, cy = h / 2 + 6, rad = Math.min(w, h) * 0.28;

            // Core planet with glow
            ctx.fillStyle = flash > 0 ? '#2dd4bf' : '#1e293b';
            ctx.beginPath(); ctx.arc(cx, cy, rad * 0.38, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = flash > 0 ? '#ffffff' : '#38bdf8';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Base ring
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();

            // Glowing target arc
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, targetAngle - arcSpan / 2, targetAngle + arcSpan / 2);
            ctx.stroke();

            // Thruster trail
            trail.forEach((ta, i) => {
              const a = (i + 1) / trail.length;
              ctx.fillStyle = `rgba(251, 191, 36, ${a * 0.45})`;
              ctx.beginPath();
              ctx.arc(cx + Math.cos(ta) * rad, cy + Math.sin(ta) * rad, 4 + a * 6, 0, Math.PI * 2);
              ctx.fill();
            });

            // Orbiting satellite
            const curR = rad + driftDist;
            const ox = cx + Math.cos(angle) * curR;
            const oy = cy + Math.sin(angle) * curR;
            ctx.fillStyle = api.payoff === 'lose' ? '#ef4444' : '#fbbf24';
            ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();

            drawCenterText(ctx, `${locks}`, cx, cy + 10, 'bold 30px "Jersey 10", monospace', '#f8fafc');
            if (api.isDocket) drawGoalBadge(ctx, w, `LOCKS ${locks}/${goal}`, '#22c55e');
          }
        };
      }
    },

   /* ----------------------------------------------------------------------
       3. QUICK DRAW (0.2–0.5s Prof Speed, Escalating Odds, Clean Thumbnail)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-quick-draw',
      title: 'QUICK DRAW',
      desc: 'Wait for DRAW!! then fire faster than the Professor (0.2s–0.5s). Fire early and you lose!',
      command: 'WAIT... DRAW!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR YELLOW FLASH, THEN SPACE / TAP',
      create(api) {
        let phase = 'wait'; // 'wait' | 'draw' | 'won' | 'lost'
        let waitTimer = (api.isDocket ? 0.85 : 1.15) + api.rng() * 1.1;
        let drawElapsed = 0;
        let round = 1;

        function rollProfTime(r) {
          // 0.20s to 0.50s; higher rounds skew odds closer to 0.20s
          const bias = 1 + (r - 1) * 0.45;
          return 0.2 + Math.pow(api.rng(), bias) * 0.3;
        }

        let profDrawTime = rollProfTime(round);
        let playerShotTime = null;
        let profShotTime = null;
        let pauseNext = 0;
        let tumbleX = -20;
        let muzzleFlash = 0;
        let playerFall = 0;
        let profFall = 0;

        function nextRound() {
          round++;
          phase = 'wait';
          waitTimer = 0.9 + api.rng() * 1.3;
          drawElapsed = 0;
          profDrawTime = rollProfTime(round);
          playerShotTime = null;
          profShotTime = null;
          playerFall = 0;
          profFall = 0;
        }

        return {
          update(dt, inp, w, h) {
            tumbleX += 48 * dt;
            if (tumbleX > w + 30) tumbleX = -30;
            muzzleFlash = Math.max(0, muzzleFlash - dt * 5);
            if (phase === 'won') profFall = Math.min(1, profFall + dt * 4.5);
            if (phase === 'lost') playerFall = Math.min(1, playerFall + dt * 4.5);

            if (api.payoff) return;
            if (phase === 'won') {
              pauseNext -= dt;
              if (pauseNext <= 0) nextRound();
              return;
            }

            const fired = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'wait') {
              if (fired) {
                phase = 'lost';
                profShotTime = 0;
                api.fx?.text(w * 0.24, h * 0.5, 'FALSE START!', '#ef4444');
                api.fx?.burst(w * 0.24, h * 0.66, '#ef4444', 20, 170);
                api.lose();
                return;
              }
              waitTimer -= dt;
              if (waitTimer <= 0) {
                phase = 'draw';
                api.sfx('blip');
                api.fx?.ring(w / 2, h * 0.3, '#fef08a', 90);
              }
            } else if (phase === 'draw') {
              drawElapsed += dt;
              if (fired) {
                playerShotTime = drawElapsed;
                profShotTime = profDrawTime;
                muzzleFlash = 1;
                phase = 'won';
                api.addScore(Math.max(100, 500 - Math.floor(drawElapsed * 600)));
                api.fx?.burst(w * 0.76, h * 0.64, ['#fbbf24', '#ef4444', '#ffffff'], 24, 200);
                api.sfx('slam');
                if (api.isDocket) api.win();
                else pauseNext = 1.05;
              } else if (drawElapsed >= profDrawTime) {
                profShotTime = profDrawTime;
                muzzleFlash = 1;
                phase = 'lost';
                api.fx?.burst(w * 0.24, h * 0.64, ['#ef4444', '#fbbf24'], 24, 190);
                api.sfx('slam');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            const sky = ctx.createLinearGradient(0, 0, 0, h * 0.66);
            sky.addColorStop(0, phase === 'draw' ? '#7c2d12' : '#1e1018');
            sky.addColorStop(1, phase === 'draw' ? '#f59e0b' : '#9a3412');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = phase === 'draw' ? '#fef08a' : '#fb923c';
            ctx.beginPath(); ctx.arc(w / 2, h * 0.64, 42, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#78350f';
            ctx.fillRect(0, h * 0.66, w, h * 0.34);

            ctx.save();
            ctx.translate(tumbleX, h * 0.68 - Math.abs(Math.sin(tumbleX * 0.08)) * 8);
            ctx.rotate(tumbleX * 0.06);
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.translate(w * 0.24 - playerFall * 24, h * 0.72 + playerFall * 14);
            ctx.rotate(-playerFall * 1.45);
            api.drawAvatar(ctx, 0, 0, 2.2, phase === 'won' ? 'celebrate' : (phase === 'lost' ? 'squint' : 'calm'));
            ctx.restore();

            ctx.save();
            ctx.translate(w * 0.76 + profFall * 24, h * 0.72 + profFall * 14);
            ctx.rotate(profFall * 1.45);
            api.drawProf(ctx, 0, 0, 2.2, phase === 'draw' || phase === 'lost' ? 'coldcall' : 'calm');
            ctx.restore();

            if (muzzleFlash > 0) {
              ctx.strokeStyle = phase === 'won' ? `rgba(254, 240, 138, ${muzzleFlash})` : `rgba(239, 68, 68, ${muzzleFlash})`;
              ctx.lineWidth = 6;
              ctx.beginPath();
              ctx.moveTo(w * 0.28, h * 0.62);
              ctx.lineTo(w * 0.72, h * 0.62);
              ctx.stroke();
            }

            // Only show reaction timers once DRAW starts or a shot is fired (keeps thumbnail clean)
            if (phase !== 'wait') {
              const pTimerTxt = playerShotTime !== null ? `${playerShotTime.toFixed(2)}s` : `${drawElapsed.toFixed(2)}s`;
              const prTimerTxt = profShotTime !== null ? `${profShotTime.toFixed(2)}s` : `${drawElapsed.toFixed(2)}s`;

              ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
              ctx.fillRect(w * 0.24 - 32, h * 0.48, 64, 20);
              ctx.fillRect(w * 0.76 - 32, h * 0.48, 64, 20);
              drawCenterText(ctx, pTimerTxt, w * 0.24, h * 0.48 + 14, 'bold 11px "Silkscreen", monospace', phase === 'won' ? '#4ade80' : '#f8fafc');
              drawCenterText(ctx, prTimerTxt, w * 0.76, h * 0.48 + 14, 'bold 11px "Silkscreen", monospace', phase === 'lost' ? '#ef4444' : '#fbbf24');
            }

            if (phase === 'wait') {
              drawCenterText(ctx, 'HOLD STEADY...', w / 2, h * 0.3, 'bold 34px "Jersey 10", monospace', '#fef3c7');
              drawCenterText(ctx, `DUEL #${round}`, w / 2, h * 0.39, 'bold 11px "Silkscreen", monospace', '#fbbf24');
            } else if (phase === 'draw') {
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(w / 2 - 90, h * 0.2, 180, 54);
              ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
              ctx.strokeRect(w / 2 - 90, h * 0.2, 180, 54);
              drawCenterText(ctx, 'DRAW!!', w / 2, h * 0.2 + 40, 'bold 44px "Jersey 10", monospace', '#dc2626');
            } else if (phase === 'won') {
              drawCenterText(ctx, 'FASTEST DRAW!', w / 2, h * 0.3, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. GRAVITY FLIP (All Variable-Length Spikes + Collectibles Between)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-gravity-flip',
      title: 'GRAVITY FLIP',
      desc: 'Flip at hyper-speed past variable-length spikes and grab gold orbs tucked between them!',
      command: 'GRAB ORBS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLIP GRAVITY',
      create(api) {
        const winGoal = api.mode === 'turbo' ? 4 : 3;
        let onFloor = true;
        let py = 0.74;
        let vy = 0;
        let spikes = [];
        let orbs = [];
        let spawnT = 0.25;
        let collected = 0;
        const trail = [];

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              onFloor = !onFloor;
              api.sfx('jump');
              api.fx?.burst(w * 0.24, py * h, '#38bdf8', 8, 130);
            }

            const targetY = onFloor ? 0.74 : 0.26;
            vy = (targetY - py) * 26;
            py = clamp(py + vy * dt, 0.25, 0.75);

            const speed = (410 + collected * 18) * api.speed;
            trail.push({ x: w * 0.24, y: py * h });
            if (trail.length > 8) trail.shift();
            trail.forEach((tr) => { tr.x -= speed * dt; });

            const ceilY = h * 0.2, floorY = h * 0.8;
            const corridorH = floorY - ceilY;

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.44 + api.rng() * 0.16) / api.speed;
              const top = api.rng() > 0.5;
              // Variable spike lengths: short, medium, and tall (22% to 52% of corridor)
              const lenRatio = 0.22 + api.rng() * 0.30;
              spikes.push({ x: w + 28, top, lenRatio });
              orbs.push({ x: w + 28 + speed * (spawnT * 0.52), top: !top });
            }

            const px = w * 0.24;
            const playerCy = py * h;

            for (let i = orbs.length - 1; i >= 0; i--) {
              const orb = orbs[i];
              orb.x -= speed * dt;
              const oy = orb.top ? 0.3 : 0.7;
              if (Math.abs(orb.x - px) < 24 && Math.abs(py - oy) < 0.16) {
                collected++;
                orbs.splice(i, 1);
                api.addScore(100);
                api.fx?.burst(px, oy * h, '#facc15', 14, 160);
                api.fx?.text(px, oy * h - 18, '+100!', '#facc15');
                api.sfx('score');
                if (api.isDocket && collected >= winGoal) { api.win(); return; }
                continue;
              }
              if (orb.x < -30) orbs.splice(i, 1);
            }

            for (let i = spikes.length - 1; i >= 0; i--) {
              const s = spikes[i];
              s.x -= speed * dt;
              const spikeH = s.lenRatio * corridorH;
              const hitX = Math.abs(s.x - px) < 16;
              const hitY = s.top
                ? (playerCy - 11 < ceilY + spikeH)
                : (playerCy + 11 > floorY - spikeH);

              if (hitX && hitY) {
                api.fx?.burst(px, playerCy, ['#ef4444', '#2dd4bf'], 24, 210);
                api.fx?.text(px, playerCy - 18, 'IMPALED!', '#ef4444');
                api.lose();
                return;
              }
              if (s.x < -40) spikes.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#080c1a';
            ctx.fillRect(0, 0, w, h);

            const ceilY = h * 0.2, floorY = h * 0.8;
            const corridorH = floorY - ceilY;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, ceilY);
            ctx.fillRect(0, floorY, w, h - floorY);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(0, ceilY - 3, w, 3);
            ctx.fillRect(0, floorY, w, 3);

            orbs.forEach((orb) => {
              const oy = (orb.top ? 0.3 : 0.7) * h;
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.arc(orb.x, oy, 11, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
            });

            spikes.forEach((s) => {
              const spikeH = s.lenRatio * corridorH;
              ctx.fillStyle = '#f43f5e';
              ctx.beginPath();
              if (s.top) {
                ctx.moveTo(s.x - 14, ceilY);
                ctx.lineTo(s.x + 14, ceilY);
                ctx.lineTo(s.x, ceilY + spikeH);
              } else {
                ctx.moveTo(s.x - 14, floorY);
                ctx.lineTo(s.x + 14, floorY);
                ctx.lineTo(s.x, floorY - spikeH);
              }
              ctx.closePath();
              ctx.fill();
              // Bright highlight edge
              ctx.fillStyle = '#fda4af';
              ctx.beginPath();
              if (s.top) {
                ctx.moveTo(s.x - 4, ceilY); ctx.lineTo(s.x + 2, ceilY); ctx.lineTo(s.x, ceilY + spikeH * 0.85);
              } else {
                ctx.moveTo(s.x - 4, floorY); ctx.lineTo(s.x + 2, floorY); ctx.lineTo(s.x, floorY - spikeH * 0.85);
              }
              ctx.closePath();
              ctx.fill();
            });

            trail.forEach((tr, i) => {
              ctx.fillStyle = `rgba(45, 212, 191, ${(i / trail.length) * 0.4})`;
              ctx.fillRect(tr.x - 10, tr.y - 10, 20, 20);
            });

            const px = w * 0.24, cy = py * h;
            ctx.fillStyle = api.payoff === 'lose' ? '#ef4444' : '#2dd4bf';
            ctx.fillRect(px - 13, cy - 13, 26, 26);
            ctx.fillStyle = '#042f2e';
            ctx.fillRect(px + 2, cy - 6, 7, 5);

            drawGoalBadge(ctx, w, api.isDocket ? `ORBS ${collected}/${winGoal}` : 'COLLECT GOLD ORBS!', '#facc15');
          }
        };
      }
    },
   
     /* ----------------------------------------------------------------------
       5. BRICK BLITZ (5 Rotating Wave Layouts + Mobile Hold L/R + Debris)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-brick-blitz',
      title: 'BRICK BLITZ',
      desc: 'Deflect the plasma ball to shatter shifting neon brick formations!',
      command: 'SMASH BRICKS!',
      mobileControl: 'hold-lr',
      controlsHint: 'A/D OR HOLD LEFT/RIGHT HALF TO MOVE PADDLE',
      create(api) {
        const winBricks = api.mode === 'turbo' ? 4 : 3;
        let inited = false;
        let padX = 0, padW = 88, padRecoil = 0;
        let ball = null;
        let bricks = [];
        let broken = 0;
        let waveIdx = 0;
        const ballTrail = [];

        function buildWave(w) {
          bricks = [];
          const cols = 6, rows = 4, margin = 20;
          const bw = (w - margin * 2 - (cols - 1) * 6) / cols;
          const colors = ['#f43f5e', '#f59e0b', '#2dd4bf', '#38bdf8'];
          const layout = waveIdx % 5; // 0: Full, 1: Checker, 2: Diamond, 3: V-Wing, 4: Fortress
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              let keep = true;
              if (layout === 1) keep = (r + c) % 2 === 0;
              else if (layout === 2) keep = Math.abs(c - 2.5) + Math.abs(r - 1.5) <= 2.6;
              else if (layout === 3) keep = (c === r || c === cols - 1 - r || r === 0);
              else if (layout === 4) keep = (r === 0 || r === 3 || c === 0 || c === cols - 1);
              if (keep) {
                bricks.push({ x: margin + c * (bw + 6), y: 78 + r * 22, w: bw, h: 16, col: colors[(r + waveIdx) % colors.length], alive: true });
              }
            }
          }
          waveIdx++;
        }

        function init(w, h) {
          inited = true;
          padW = Math.min(96, w * 0.27);
          padX = (w - padW) / 2;
          ball = { x: w / 2, y: h - 108, vx: (api.rng() > 0.5 ? 1 : -1) * 170 * api.speed, vy: -225 * api.speed, r: 7 };
          buildWave(w);
        }

        return {
          update(dt, inp, w, h) {
            if (!inited) init(w, h);
            padRecoil = Math.max(0, padRecoil - dt * 24);
            if (api.payoff) return;

            if (inp.left) padX -= 330 * dt;
            if (inp.right) padX += 330 * dt;
            if (inp.dragDeltaX) padX += inp.dragDeltaX * 1.15;
            padX = clamp(padX, 8, w - padW - 8);

            ball.x += ball.vx * dt;
            ball.y += ball.vy * dt;
            ballTrail.push({ x: ball.x, y: ball.y });
            if (ballTrail.length > 8) ballTrail.shift();

            if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); api.sfx('blip'); }
            if (ball.x > w - ball.r) { ball.x = w - ball.r; ball.vx = -Math.abs(ball.vx); api.sfx('blip'); }
            if (ball.y < 52) { ball.y = 52; ball.vy = Math.abs(ball.vy); api.sfx('blip'); }

            const padY = h - 72;
            if (ball.vy > 0 && ball.y + ball.r >= padY && ball.y - ball.r <= padY + 14 && ball.x >= padX - 4 && ball.x <= padX + padW + 4) {
              const offset = ((ball.x - (padX + padW / 2)) / (padW / 2));
              ball.vx = offset * 245 * api.speed;
              ball.vy = -Math.abs(ball.vy) * 1.03;
              ball.y = padY - ball.r;
              padRecoil = 5;
              api.fx?.burst(ball.x, padY, '#2dd4bf', 8, 110);
              api.sfx('jump');
            }

            let aliveCount = 0;
            bricks.forEach((b) => {
              if (!b.alive) return;
              aliveCount++;
              if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
                b.alive = false;
                aliveCount--;
                broken++;
                ball.vy *= -1;
                api.addScore(60);
                api.fx?.burst(b.x + b.w / 2, b.y + b.h / 2, b.col, 12, 160);
                api.sfx('score');
                if (api.isDocket && broken >= winBricks) api.win();
              }
            });

            if (aliveCount === 0) {
              api.fx?.text(w / 2, h / 2, `WAVE ${waveIdx + 1}!`, '#fbbf24');
              buildWave(w);
            }

            if (ball.y > h - 38) {
              api.fx?.burst(ball.x, h - 42, '#ef4444', 18, 160);
              api.lose();
            }
          },
          draw(ctx, w, h) {
            if (!inited) init(w, h);
            ctx.fillStyle = '#090e1a';
            ctx.fillRect(0, 0, w, h);

            bricks.forEach((b) => {
              if (!b.alive) return;
              ctx.fillStyle = b.col;
              ctx.fillRect(b.x, b.y, b.w, b.h);
              ctx.fillStyle = 'rgba(255,255,255,0.3)';
              ctx.fillRect(b.x, b.y, b.w, 3);
            });

            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(padX, h - 72 + padRecoil, padW, 12);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(padX + 6, h - 72 + padRecoil, padW - 12, 3);

            ballTrail.forEach((bt, i) => {
              ctx.fillStyle = `rgba(254, 240, 138, ${(i / ballTrail.length) * 0.45})`;
              ctx.beginPath(); ctx.arc(bt.x, bt.y, ball.r * 0.8, 0, Math.PI * 2); ctx.fill();
            });

            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();

            if (api.isDocket) drawGoalBadge(ctx, w, `BRICKS ${broken}/${winBricks}`, '#f59e0b');
          }
        };
      }
    },

   /* ----------------------------------------------------------------------
       6. PULSE DODGE (3x5 Grid + Vertical & Horizontal Lasers + Rocket Ship)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-pulse-dodge',
      title: 'PULSE DODGE',
      desc: 'Pilot your rocket across a 3×5 grid! Dodge vertical & horizontal lasers and grab gold coins!',
      command: 'GRAB COINS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'W/A/S/D OR TAP DIRECTION TO MOVE ON 3×5 GRID',
      create(api) {
        const cols = 5, rows = 3;
        let col = 2, row = 1;
        let vCol = 2, vRow = 1;
        let dangerCols = [], dangerRows = [];
        let timer = 0.82 / api.speed, firing = 0;
        let coinCol = 1, coinRow = 0;
        let collected = 0;
        const goalCoins = api.mode === 'turbo' ? 3 : 2;

        function spawnCoin() {
          const safeCells = [];
          for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
              if ((c !== col || r !== row) && !dangerCols.includes(c) && !dangerRows.includes(r)) {
                safeCells.push([c, r]);
              }
            }
          }
          const pick = safeCells.length
            ? safeCells[Math.floor(api.rng() * safeCells.length)]
            : [Math.floor(api.rng() * cols), Math.floor(api.rng() * rows)];
          coinCol = pick[0];
          coinRow = pick[1];
        }

        function queueWave() {
          dangerCols = [];
          dangerRows = [];
          // Guarantee at least 2 safe cols and 1 safe row
          const safeCol1 = Math.floor(api.rng() * cols);
          const safeCol2 = (safeCol1 + 1 + Math.floor(api.rng() * (cols - 1))) % cols;
          for (let c = 0; c < cols; c++) {
            if (c !== safeCol1 && c !== safeCol2 && api.rng() < 0.75) dangerCols.push(c);
          }
          // Add 1 or 2 horizontal danger rows
          const safeRow = Math.floor(api.rng() * rows);
          for (let r = 0; r < rows; r++) {
            if (r !== safeRow && api.rng() < 0.7) dangerRows.push(r);
          }
          if (!dangerCols.length && !dangerRows.length) dangerRows.push((safeRow + 1) % rows);
          if (coinCol < 0) spawnCoin();
          timer = (api.mode === 'turbo' ? 0.62 : 0.82) / Math.max(0.85, api.speed * 0.8);
        }
        queueWave();
        spawnCoin();

        return {
          update(dt, inp, w, h) {
            vCol += (col - vCol) * Math.min(1, dt * 22);
            vRow += (row - vRow) * Math.min(1, dt * 22);
            if (api.payoff) return;

            const gridTop = 84, gridBot = h - 46;
            const cellW = w / cols, cellH = (gridBot - gridTop) / rows;

            if (inp.leftJustPressed) { col = Math.max(0, col - 1); api.sfx('blip'); }
            else if (inp.rightJustPressed) { col = Math.min(cols - 1, col + 1); api.sfx('blip'); }
            else if (inp.upJustPressed) { row = Math.max(0, row - 1); api.sfx('blip'); }
            else if (inp.downJustPressed) { row = Math.min(rows - 1, row + 1); api.sfx('blip'); }
            else if (inp.pointerJustDown) {
              const tx = inp.pointerX * w;
              const ty = inp.pointerY * h;
              const px = vCol * cellW + cellW / 2;
              const py = gridTop + vRow * cellH + cellH / 2;
              const dx = tx - px, dy = ty - py;
              if (Math.abs(dx) > Math.abs(dy)) {
                col = clamp(col + (dx > 0 ? 1 : -1), 0, cols - 1);
              } else {
                row = clamp(row + (dy > 0 ? 1 : -1), 0, rows - 1);
              }
              api.sfx('blip');
            }

            if (coinCol >= 0 && col === coinCol && row === coinRow) {
              const cx = coinCol * cellW + cellW / 2;
              const cy = gridTop + coinRow * cellH + cellH / 2;
              collected++;
              api.addScore(120);
              api.fx?.burst(cx, cy, '#facc15', 16, 150);
              api.fx?.text(cx, cy - 22, '+120!', '#facc15');
              api.sfx('score');
              coinCol = -1;
              if (api.isDocket && collected >= goalCoins) { api.win(); return; }
              spawnCoin();
            }

            if (firing > 0) {
              firing -= dt;
              if (dangerCols.includes(col) || dangerRows.includes(row)) {
                const px = vCol * cellW + cellW / 2;
                const py = gridTop + vRow * cellH + cellH / 2;
                api.fx?.burst(px, py, '#ef4444', 24, 210);
                api.lose();
                return;
              }
              if (firing <= 0) queueWave();
            } else {
              timer -= dt;
              if (timer <= 0) { firing = 0.24; api.sfx('slam'); api.shake(); }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);

            const gridTop = 84, gridBot = h - 46;
            const cellW = w / cols, cellH = (gridBot - gridTop) / rows;

            // 3x5 Grid lines
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
            ctx.lineWidth = 1.5;
            for (let c = 0; c < cols; c++) {
              for (let r = 0; r < rows; r++) {
                ctx.strokeRect(c * cellW, gridTop + r * cellH, cellW, cellH);
              }
            }

            const pulse = 0.18 + Math.abs(Math.sin(timer * 18)) * 0.26;

            // Vertical lasers
            dangerCols.forEach((c) => {
              if (firing > 0) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
                ctx.fillRect(c * cellW + 4, gridTop, cellW - 8, gridBot - gridTop);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(c * cellW + cellW * 0.36, gridTop, cellW * 0.28, gridBot - gridTop);
              } else {
                ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
                ctx.fillRect(c * cellW + 2, gridTop, cellW - 4, gridBot - gridTop);
                drawCenterText(ctx, '!', c * cellW + cellW / 2, gridTop + 22, 'bold 20px "Silkscreen", monospace', '#fbbf24');
              }
            });

            // Horizontal lasers
            dangerRows.forEach((r) => {
              const ry = gridTop + r * cellH;
              if (firing > 0) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
                ctx.fillRect(0, ry + 4, w, cellH - 8);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, ry + cellH * 0.36, w, cellH * 0.28);
              } else {
                ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
                ctx.fillRect(0, ry + 2, w, cellH - 4);
                drawCenterText(ctx, '!', 18, ry + cellH / 2 + 7, 'bold 20px "Silkscreen", monospace', '#fbbf24');
              }
            });

            // Coin spawned anywhere on the 3x5 grid
            if (coinCol >= 0) {
              const cx = coinCol * cellW + cellW / 2;
              const cy = gridTop + coinRow * cellH + cellH / 2 + Math.sin(performance.now() * 0.01) * 4;
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
              drawCenterText(ctx, '★', cx, cy + 5, 'bold 14px monospace', '#0f172a');
            }

            // Rocket Ship Player Model
            const px = vCol * cellW + cellW / 2;
            const py = gridTop + vRow * cellH + cellH / 2;
            const flameH = 9 + Math.sin(performance.now() * 0.04) * 4;
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.moveTo(px - 6, py + 14); ctx.lineTo(px + 6, py + 14); ctx.lineTo(px, py + 14 + flameH); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.moveTo(px - 3, py + 14); ctx.lineTo(px + 3, py + 14); ctx.lineTo(px, py + 14 + flameH * 0.6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.moveTo(px - 9, py + 2); ctx.lineTo(px - 17, py + 15); ctx.lineTo(px - 7, py + 14); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(px + 9, py + 2); ctx.lineTo(px + 17, py + 15); ctx.lineTo(px + 7, py + 14); ctx.closePath(); ctx.fill();
            ctx.fillStyle = api.payoff === 'lose' ? '#ef4444' : '#f8fafc';
            ctx.fillRect(px - 9, py - 9, 18, 23);
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.moveTo(px, py - 21); ctx.lineTo(px - 9, py - 9); ctx.lineTo(px + 9, py - 9); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(px, py - 1, 5, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `COINS ${collected}/${goalCoins}` : '3×5 GRID — GRAB ★!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. ROBOT SHOOTER (Side-Facing Heads + Combo up to 128X + Blood Drip)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-pop-snipe',
      title: 'ROBOT SHOOTER',
      desc: 'Blast evil robot heads fast for up to 128X combos! Don’t shoot humans or let the shot clock run out!',
      command: 'BLAST BOTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CROSSHAIR HITS EVIL ROBOT HEADS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let aimX = 0.5, aimDir = 1, hits = 0, flash = 0, tClock = 0;
        let combo = 1, comboTimer = 0;
        let shotClock = 2.6, maxShotClock = 2.6;
        let bloodDrip = 0;
        const dripOffsets = Array.from({ length: 14 }, () => api.rng() * 0.35);

        let targets = [
          { x: 0.25, y: 0.48, r: 22, human: false, vx: 0.25, ph: 0 },
          { x: 0.72, y: 0.48, r: 22, human: false, vx: -0.27, ph: 2 },
          { x: 0.48, y: 0.48, r: 21, human: true, vx: 0.22, ph: 4 }
        ];

        return {
          update(dt, inp, w, h) {
            tClock += dt * 4;
            flash = Math.max(0, flash - dt * 5);

            if (api.payoff === 'lose') {
              bloodDrip = Math.min(1.4, bloodDrip + dt * 2.2);
              return;
            }
            if (api.payoff) return;

            if (comboTimer > 0) {
              comboTimer -= dt;
              if (comboTimer <= 0) combo = 1;
            }

            if (!api.isDocket) {
              shotClock -= dt * api.speed;
              if (shotClock <= 0) {
                api.fx?.text(w / 2, h * 0.36, 'TOO SLOW!', '#ef4444');
                api.lose();
                return;
              }
            }

            aimX += aimDir * 0.74 * api.speed * dt;
            if (inp.left) aimX -= 0.45 * dt;
            if (inp.right) aimX += 0.45 * dt;
            if (aimX < 0.1) { aimX = 0.1; aimDir = 1; }
            if (aimX > 0.9) { aimX = 0.9; aimDir = -1; }

            targets.forEach((t) => {
              t.x += t.vx * api.speed * dt;
              if (t.x < 0.14 || t.x > 0.86) t.vx *= -1;
            });

            if (inp.actionJustPressed || inp.pointerJustDown) {
              flash = 1;
              const shotX = inp.pointerJustDown ? inp.pointerX * w : aimX * w;
              const shotY = inp.pointerJustDown ? inp.pointerY * h : 0.48 * h;
              let hitTarget = false;

              for (let i = targets.length - 1; i >= 0; i--) {
                const t = targets[i];
                const ty = t.y * h + Math.sin(tClock + t.ph) * 10;
                if (Math.hypot(t.x * w - shotX, ty - shotY) <= t.r + 14) {
                  if (t.human) {
                    api.fx?.burst(t.x * w, ty, '#dc2626', 24, 200);
                    api.fx?.text(t.x * w, ty - 20, 'FRIENDLY FIRE!', '#ef4444');
                    api.lose();
                    return;
                  }
                  hitTarget = true;
                  hits++;
                  // Combo: 2X -> 4X -> 8X -> 16X -> 32X -> 64X -> 128X
                  combo = comboTimer > 0 ? Math.min(128, combo * 2) : 1;
                  comboTimer = 1.35;
                  shotClock = maxShotClock;
                  const pts = 100 * combo;
                  api.addScore(pts);
                  api.fx?.burst(t.x * w, ty, ['#94a3b8', '#ef4444', '#facc15'], 18, 180);
                  api.fx?.text(t.x * w, ty - 20, combo > 1 ? `${combo}X! +${pts}` : `+${pts}`, combo > 1 ? '#facc15' : '#4ade80');
                  api.sfx('score');
                  targets.splice(i, 1);
                  const nvx = (api.rng() > 0.5 ? 1 : -1) * (0.2 + api.rng() * 0.24);
                  targets.push({ x: 0.18 + api.rng() * 0.64, y: 0.48, r: 22, human: false, vx: nvx, ph: api.rng() * 6 });
                  if (api.isDocket && hits >= goal) api.win();
                  break;
                }
              }
              if (!hitTarget) {
                combo = 1;
                api.sfx('hit');
                if (!api.isDocket) api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0e172a';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, h * 0.48 - 3, w, 6);

            targets.forEach((t) => {
              const tx = t.x * w;
              const ty = t.y * h + Math.sin(tClock + t.ph) * 10;
              const dir = t.vx >= 0 ? 1 : -1;

              ctx.save();
              ctx.translate(tx, ty);
              ctx.scale(dir, 1); // Flip cleanly so head always looks in movement direction!

             if (t.human) {
                // Flowing blonde back hair + ponytail trailing behind
                ctx.fillStyle = '#eab308';
                ctx.beginPath();
                ctx.arc(-4, 2, t.r + 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.ellipse(-t.r + 1, 6, 8, 12, 0.35, 0, Math.PI * 2);
                ctx.fill();

                // Face (3/4 view so full expression is clearly visible)
                ctx.fillStyle = '#fde2cf';
                ctx.beginPath();
                ctx.arc(2, 1, t.r - 3, 0, Math.PI * 2);
                ctx.fill();

                // Blonde bangs framing forehead (leaves face open)
                ctx.fillStyle = '#fde047';
                ctx.beginPath();
                ctx.arc(0, -4, t.r - 1, Math.PI * 1.02, Math.PI * 1.98);
                ctx.fill();
                ctx.fillStyle = '#eab308';
                ctx.beginPath();
                ctx.arc(-11, 2, 6, 0, Math.PI * 2);
                ctx.fill();

                // Rosy cheeks
                ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
                ctx.beginPath(); ctx.arc(-4, 6, 3.5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(13, 6, 3.5, 0, Math.PI * 2); ctx.fill();

                // Wide scared eyes looking forward
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(10, 0, 4.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(1.5, 0, 2.2, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(11.5, 0, 2.2, 0, Math.PI * 2); ctx.fill();

                // Worried eyebrows
                ctx.strokeStyle = '#a16207';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-4, -6); ctx.lineTo(2, -8);
                ctx.moveTo(8, -8); ctx.lineTo(14, -6);
                ctx.stroke();

                // Scared "O" mouth
                ctx.fillStyle = '#991b1b';
                ctx.beginPath();
                ctx.ellipse(5, 9, 3.8, 4.8, 0, 0, Math.PI * 2);
                ctx.fill();

                // Nervous blue sweat drop
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.arc(-8, -5, 3, 0, Math.PI * 2);
                ctx.fill();
              } else {
                // Side-profile Evil Robot Head
                ctx.fillStyle = '#64748b';
                ctx.fillRect(-19, -18, 38, 36);
                ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
                ctx.strokeRect(-19, -18, 38, 36);
                // Back antenna
                ctx.fillStyle = '#94a3b8'; ctx.fillRect(-10, -28, 4, 10);
                ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-8, -29, 4, 0, Math.PI * 2); ctx.fill();
                // Forward-facing red visor
                ctx.fillStyle = '#0f172a'; ctx.fillRect(2, -10, 17, 10);
                ctx.fillStyle = '#ef4444'; ctx.fillRect(7, -8, 11, 6);
                // Side jaw grille
                ctx.fillStyle = '#0f172a'; ctx.fillRect(4, 6, 15, 8);
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(7, 7, 3, 6); ctx.fillRect(13, 7, 3, 6);
              }
              ctx.restore();
            });

            const cx = aimX * w, cy = h * 0.48;
            const cr = flash > 0 ? 24 : 18;
            ctx.strokeStyle = flash > 0 ? '#ffffff' : '#fbbf24';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, cr, 0, Math.PI * 2);
            ctx.moveTo(cx - cr - 8, cy); ctx.lineTo(cx + cr + 8, cy);
            ctx.moveTo(cx, cy - cr - 8); ctx.lineTo(cx, cy + cr + 8);
            ctx.stroke();

            if (combo > 1) {
              drawCenterText(ctx, `${combo}X COMBO!`, w / 2, 104, 'bold 28px "Jersey 10", monospace', '#facc15');
            }

            if (!api.isDocket) {
              ctx.fillStyle = '#1e293b'; ctx.fillRect(w * 0.2, h - 76, w * 0.6, 10);
              ctx.fillStyle = shotClock < 0.8 ? '#ef4444' : '#2dd4bf';
              ctx.fillRect(w * 0.2, h - 76, w * 0.6 * clamp(shotClock / maxShotClock, 0, 1), 10);
            }

            if (api.isDocket) drawGoalBadge(ctx, w, `BOTS ${hits}/${goal}`, '#fbbf24');

            if (bloodDrip > 0) {
              ctx.fillStyle = 'rgba(185, 28, 28, 0.92)';
              const colW = w / dripOffsets.length;
              dripOffsets.forEach((off, i) => {
                const dripH = Math.max(0, (bloodDrip - off) * h * 1.15);
                ctx.fillRect(i * colW, 0, colW + 1, dripH);
                ctx.beginPath();
                ctx.arc(i * colW + colW / 2, dripH, colW / 2 + 1, 0, Math.PI);
                ctx.fill();
              });
            }
          }
        };
      }
    },
     
    /* ----------------------------------------------------------------------
       8. NEON SIMON (Neon bloom, press ripples & win/fail FX)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-neon-simon',
      title: 'NEON SIMON',
      desc: 'Watch the silent color-pad flash sequence and repeat it from memory.',
      command: 'REPEAT IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'W / A / S / D OR TAP THE 4 COLOR PADS',
      create(api) {
        const pads = [
          { key: 'W', col: '#22c55e', lit: '#86efac' },
          { key: 'D', col: '#ef4444', lit: '#fca5a5' },
          { key: 'A', col: '#3b82f6', lit: '#93c5fd' },
          { key: 'S', col: '#eab308', lit: '#fef08a' }
        ];
        const initLen = api.isDocket ? (api.mode === 'turbo' ? 4 : 3) : 2;
        const seq = Array.from({ length: initLen }, () => Math.floor(api.rng() * 4));
        let phase = 'show', showIdx = 0, showTimer = 0.35, activeLit = -1, inputIdx = 0;

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;

            if (phase === 'show') {
              showTimer -= dt;
              if (showTimer <= 0) {
                if (activeLit >= 0) {
                  activeLit = -1;
                  showTimer = 0.12 / Math.max(0.85, api.speed * 0.7);
                } else if (showIdx < seq.length) {
                  activeLit = seq[showIdx++];
                  api.sfx('blip');
                  showTimer = 0.36 / Math.max(0.85, api.speed * 0.75);
                } else {
                  phase = 'input';
                  inputIdx = 0;
                }
              }
              return;
            }

            let picked = -1;
            if (inp.upJustPressed) picked = 0;
            else if (inp.rightJustPressed && !inp.pointerJustDown) picked = 1;
            else if (inp.leftJustPressed && !inp.pointerJustDown) picked = 2;
            else if (inp.downJustPressed) picked = 3;
            else if (inp.pointerJustDown) {
              const r = inp.pointerX >= 0.5, b = inp.pointerY >= 0.52;
              picked = !r && !b ? 0 : (r && !b ? 1 : (!r && b ? 2 : 3));
            }

            if (picked >= 0) {
              activeLit = picked;
              setTimeout(() => { if (activeLit === picked) activeLit = -1; }, 140);
              const px = (picked % 2 === 0 ? w * 0.35 : w * 0.65);
              const py = (picked < 2 ? h * 0.4 : h * 0.65);

              if (picked === seq[inputIdx]) {
                inputIdx++;
                api.addScore(50);
                api.fx?.ring(px, py, pads[picked].lit, 54);
                api.sfx('score');
                if (inputIdx >= seq.length) {
                  if (api.isDocket) api.win();
                  else {
                    seq.push(Math.floor(api.rng() * 4));
                    phase = 'show'; showIdx = 0; showTimer = 0.45;
                  }
                }
              } else {
                api.fx?.burst(px, py, '#ef4444', 20, 170);
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);

            const boxW = Math.min(115, w * 0.34), boxH = Math.min(92, h * 0.25), gap = 12;
            const startX = w / 2 - boxW - gap / 2, startY = h / 2 - boxH - gap / 2 + 12;
            const coords = [
              [startX, startY], [startX + boxW + gap, startY],
              [startX, startY + boxH + gap], [startX + boxW + gap, startY + boxH + gap]
            ];

            pads.forEach((p, idx) => {
              const [x, y] = coords[idx];
              const isLit = activeLit === idx;
              ctx.save();
              if (isLit) { ctx.shadowColor = p.lit; ctx.shadowBlur = 18; }
              ctx.fillStyle = isLit ? p.lit : p.col;
              ctx.globalAlpha = isLit ? 1 : 0.48;
              ctx.fillRect(x, y, boxW, boxH);
              ctx.restore();
              ctx.strokeStyle = isLit ? '#ffffff' : '#0f172a';
              ctx.lineWidth = isLit ? 4 : 2;
              ctx.strokeRect(x, y, boxW, boxH);
              drawCenterText(ctx, p.key, x + boxW / 2, y + boxH / 2 + 10, 'bold 28px "Jersey 10", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, phase === 'show' ? 'WATCH PATTERN!' : `YOUR TURN ${inputIdx}/${seq.length}`, phase === 'show' ? '#fbbf24' : '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. 2048 CLASH (Full 4x4 2048 Clone • Docket Goal: Reach 64 Tile!)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-drop-merge',
      title: '2048 CLASH',
      desc: 'Slide and merge matching tiles on a 4×4 neon grid—hit the 64 tile to clear Rocket Docket!',
      command: 'REACH 64!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'W/A/S/D OR TAP ON-SCREEN ARROWS TO SLIDE TILES',
      create(api) {
        const size = 4;
        const grid = Array.from({ length: size }, () => Array(size).fill(0));
        const popScale = Array.from({ length: size }, () => Array(size).fill(1));
        const colors = {
          2: '#38bdf8', 4: '#2dd4bf', 8: '#22c55e', 16: '#eab308',
          32: '#f97316', 64: '#f43f5e', 128: '#a855f7', 256: '#ec4899', 512: '#facc15', 1024: '#ffffff', 2048: '#fef08a'
        };

        function spawnTile(forcedVal) {
          const empty = [];
          for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c] === 0) empty.push([r, c]);
          if (!empty.length) return false;
          const [r, c] = empty[Math.floor(api.rng() * empty.length)];
          grid[r][c] = forcedVal || (api.rng() < 0.85 ? 2 : 4);
          popScale[r][c] = 1.35;
          return true;
        }

        // Seed Docket with 16 + 16 + 8 + 8 so hitting 64 is fast & punchy!
        if (api.isDocket) {
          spawnTile(16); spawnTile(16); spawnTile(8); spawnTile(8);
        } else {
          spawnTile(2); spawnTile(2);
        }

        function slideLine(line) {
          const nonZero = line.filter((v) => v !== 0);
          const merged = [];
          let gained = 0;
          for (let i = 0; i < nonZero.length; i++) {
            if (nonZero[i] === nonZero[i + 1]) {
              const nv = nonZero[i] * 2;
              merged.push(nv);
              gained += nv;
              i++;
            } else {
              merged.push(nonZero[i]);
            }
          }
          while (merged.length < size) merged.push(0);
          return { out: merged, gained };
        }

        function canMove() {
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              if (grid[r][c] === 0) return true;
              if (c < size - 1 && grid[r][c] === grid[r][c + 1]) return true;
              if (r < size - 1 && grid[r][c] === grid[r + 1][c]) return true;
            }
          }
          return false;
        }

        function move(dir, w, h) {
          let moved = false;
          let totalGain = 0;
          let maxTile = 0;

          for (let i = 0; i < size; i++) {
            let line = [];
            for (let j = 0; j < size; j++) {
              if (dir === 'left') line.push(grid[i][j]);
              else if (dir === 'right') line.push(grid[i][size - 1 - j]);
              else if (dir === 'up') line.push(grid[j][i]);
              else line.push(grid[size - 1 - j][i]);
            }
            const { out, gained } = slideLine(line);
            totalGain += gained;
            for (let j = 0; j < size; j++) {
              const r = dir === 'left' || dir === 'right' ? i : (dir === 'up' ? j : size - 1 - j);
              const c = dir === 'up' || dir === 'down' ? i : (dir === 'left' ? j : size - 1 - j);
              if (grid[r][c] !== out[j]) moved = true;
              if (out[j] > grid[r][c] && out[j] > 0) popScale[r][c] = 1.3;
              grid[r][c] = out[j];
              if (out[j] > maxTile) maxTile = out[j];
            }
          }

          if (moved) {
            spawnTile();
            if (totalGain > 0) {
              api.addScore(totalGain);
              api.fx?.text(w / 2, 102, `+${totalGain}`, '#facc15');
              api.sfx('score');
            } else {
              api.sfx('blip');
            }
            if (api.isDocket && maxTile >= 64) {
              api.win();
              return;
            }
            if (!canMove()) api.lose();
          }
        }

        return {
          update(dt, inp, w, h) {
            for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
              popScale[r][c] += (1 - popScale[r][c]) * Math.min(1, dt * 14);
            }
            if (api.payoff) return;

            let dir = null;
            if (inp.leftJustPressed) dir = 'left';
            else if (inp.rightJustPressed) dir = 'right';
            else if (inp.upJustPressed) dir = 'up';
            else if (inp.downJustPressed) dir = 'down';
            else if (inp.pointerJustDown) {
              // Tap-only 4-direction controls (zero swipe/drag!)
              const dx = inp.pointerX - 0.5;
              const dy = inp.pointerY - 0.52;
              if (Math.abs(dx) > Math.abs(dy)) dir = dx < 0 ? 'left' : 'right';
              else dir = dy < 0 ? 'up' : 'down';
            }

            if (dir) move(dir, w, h);
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0b101d';
            ctx.fillRect(0, 0, w, h);

            const boardSize = Math.min(236, w - 48, h - 160);
            const sx = (w - boardSize) / 2;
            const sy = 86;
            const gap = 6;
            const cell = (boardSize - gap * (size + 1)) / size;

            ctx.fillStyle = '#1e293b';
            ctx.fillRect(sx, sy, boardSize, boardSize);

            let bestTile = 0;
            for (let r = 0; r < size; r++) {
              for (let c = 0; c < size; c++) {
                const v = grid[r][c];
                if (v > bestTile) bestTile = v;
                const cx = sx + gap + c * (cell + gap) + cell / 2;
                const cy = sy + gap + r * (cell + gap) + cell / 2;
                const sc = popScale[r][c];
                const dw = cell * sc, dh = cell * sc;

                ctx.fillStyle = v ? (colors[v] || '#f43f5e') : '#0f172a';
                ctx.fillRect(cx - dw / 2, cy - dh / 2, dw, dh);
                if (v) {
                  drawCenterText(ctx, String(v), cx, cy + 8, 'bold 22px "Jersey 10", monospace', '#0f172a');
                }
              }
            }

            drawCenterText(ctx, 'TAP TOP / BOTTOM / LEFT / RIGHT TO SLIDE', w / 2, sy + boardSize + 24, 'bold 9px "Silkscreen", monospace', '#94a3b8');
            drawGoalBadge(ctx, w, api.isDocket ? `MAX TILE: ${bestTile} / 64` : `BEST TILE: ${bestTile}`, bestTile >= 64 ? '#4ade80' : '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. COLOR CLASH (Card-flip animation + paint splatter win/fail FX)
       ---------------------------------------------------------------------- */
    {
      id: 'p01-color-clash',
      title: 'COLOR CLASH',
      desc: 'Beat the Stroop brain trap—pick the matching INK COLOR, never the distracting word!',
      command: 'MATCH INK!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT TO MATCH INK COLOR',
      create(api) {
        const palette = [
          { name: 'RED', hex: '#ef4444' },
          { name: 'BLUE', hex: '#3b82f6' },
          { name: 'GREEN', hex: '#22c55e' },
          { name: 'GOLD', hex: '#eab308' }
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let wordIdx = 0, inkIdx = 1, leftOption = 0, rightOption = 1;
        let streak = 0, roundTimer = 2.6, flipScale = 0;

        function nextCard() {
          inkIdx = Math.floor(api.rng() * palette.length);
          wordIdx = (inkIdx + 1 + Math.floor(api.rng() * (palette.length - 1))) % palette.length;
          if (api.rng() > 0.5) { leftOption = inkIdx; rightOption = wordIdx; }
          else { leftOption = wordIdx; rightOption = inkIdx; }
          roundTimer = Math.max(1.15, (2.6 - streak * 0.12) / api.speed);
          flipScale = 0.05;
        }
        nextCard();

        return {
          update(dt, inp, w, h) {
            flipScale = Math.min(1, flipScale + dt * 7);
            if (api.payoff) return;

            if (!api.isDocket) {
              roundTimer -= dt;
              if (roundTimer <= 0) { api.lose(); return; }
            }

            let pick = -1;
            if (inp.leftJustPressed) pick = leftOption;
            else if (inp.rightJustPressed) pick = rightOption;

            if (pick >= 0) {
              if (pick === inkIdx) {
                streak++;
                api.addScore(100);
                api.fx?.burst(w / 2, h * 0.42, palette[inkIdx].hex, 16, 170);
                api.sfx('score');
                if (api.isDocket && streak >= goal) api.win();
                else nextCard();
              } else {
                api.fx?.burst(w / 2, h * 0.42, '#ef4444', 20, 170);
                api.fx?.text(w / 2, h * 0.42, 'WRONG INK!', '#ef4444');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c101b';
            ctx.fillRect(0, 0, w, h);

            drawGoalBadge(ctx, w, api.isDocket ? `INK MATCH ${streak}/${goal}` : 'PICK THE INK COLOR!', '#fbbf24');

            ctx.save();
            ctx.translate(w / 2, h * 0.42);
            ctx.scale(flipScale, 1);
            drawCenterText(ctx, palette[wordIdx].name, 0, 18, 'bold 58px "Jersey 10", monospace', palette[inkIdx].hex);
            ctx.restore();

            const bw = Math.min(130, w * 0.38), bh = 54, y = h * 0.62;
            const lx = w / 2 - bw - 12, rx = w / 2 + 12;

            ctx.fillStyle = '#1e293b';
            ctx.fillRect(lx, y, bw, bh);
            ctx.fillRect(rx, y, bw, bh);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
            ctx.strokeRect(lx, y, bw, bh);
            ctx.strokeRect(rx, y, bw, bh);

            drawCenterText(ctx, `[A] ${palette[leftOption].name}`, lx + bw / 2, y + 34, 'bold 20px "Jersey 10", monospace', '#f8fafc');
            drawCenterText(ctx, `[D] ${palette[rightOption].name}`, rx + bw / 2, y + 34, 'bold 20px "Jersey 10", monospace', '#f8fafc');

            if (!api.isDocket) {
              ctx.fillStyle = '#334155';
              ctx.fillRect(w * 0.2, h * 0.82, w * 0.6, 8);
              ctx.fillStyle = '#2dd4bf';
              ctx.fillRect(w * 0.2, h * 0.82, w * 0.6 * clamp(roundTimer / 2.6, 0, 1), 8);
            }
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-01',
    num: 'P01',
    name: 'Core Arcade & Reflex',
    accent: '#2dd4bf',
    games: GAMES
  });
})();
