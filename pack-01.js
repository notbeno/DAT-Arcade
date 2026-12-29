/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 01: CORE ARCADE & REFLEX (10 GAMES)
   100% Silent-Playable • Regular + Rocket Docket + Turbo Docket + Thumbnails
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.78)';
    ctx.fillRect(w / 2 - 74, 52, 148, 22);
    ctx.strokeStyle = color || '#2dd4bf';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 74, 52, 148, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#2dd4bf';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. STACK DROP
       ---------------------------------------------------------------------- */
    {
      id: 'p01-stack-drop',
      title: 'STACK DROP',
      desc: 'Drop oscillating neon slabs cleanly onto the tower without slicing off the edge.',
      command: 'STACK IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO DROP SLAB',
      create(api) {
        const targetDrops = api.mode === 'turbo' ? 3 : 2;
        const blocks = [];
        let mover = null;
        let dropped = 0;
        let slices = [];
        let inited = false;
        let dead = false;

        function init(w) {
          inited = true;
          const baseW = Math.min(160, w * 0.42);
          blocks.push({ x: (w - baseW) / 2, w: baseW });
          mover = { x: 24, w: baseW, dir: 1, speed: (175 + (api.mode === 'turbo' ? 50 : 0)) * api.speed };
        }

        return {
          update(dt, inp, w, h) {
            if (!inited) init(w);
            if (dead) return;
            mover.x += mover.dir * mover.speed * dt;
            if (mover.x < 16) { mover.x = 16; mover.dir = 1; }
            if (mover.x + mover.w > w - 16) { mover.x = w - 16 - mover.w; mover.dir = -1; }

            for (let i = slices.length - 1; i >= 0; i--) {
              slices[i].y += slices[i].vy * dt;
              slices[i].vy += 480 * dt;
              slices[i].life -= dt;
              if (slices[i].life <= 0) slices.splice(i, 1);
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const prev = blocks[blocks.length - 1];
              const left = Math.max(prev.x, mover.x);
              const right = Math.min(prev.x + prev.w, mover.x + mover.w);
              const overlap = right - left;

              if (overlap < 10) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }

              // Visual slice debris
              if (mover.x < prev.x) {
                slices.push({ x: mover.x, w: prev.x - mover.x, y: h - 90, vy: 20, life: 0.7 });
              } else if (mover.x + mover.w > prev.x + prev.w) {
                slices.push({ x: prev.x + prev.w, w: (mover.x + mover.w) - (prev.x + prev.w), y: h - 90, vy: 20, life: 0.7 });
              }

              const perfect = Math.abs(mover.x - prev.x) < 5;
              const finalW = perfect ? prev.w : overlap;
              const finalX = perfect ? prev.x : left;
              blocks.push({ x: finalX, w: finalW, perfect });
              dropped++;
              api.addScore(perfect ? 150 : 100);
              api.sfx(perfect ? 'win' : 'score');

              mover.w = finalW;
              mover.speed = Math.min(440, mover.speed + 15);
              if (api.isDocket && dropped >= targetDrops) api.win();
            }
          },
          draw(ctx, w, h) {
            if (!inited) init(w);
            ctx.fillStyle = '#0a0f1c';
            ctx.fillRect(0, 0, w, h);

            // Subtle grid
            ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
            for (let gx = 0; gx < w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }

            const rowH = 22;
            const baseY = h - 78;
            const cam = Math.max(0, (blocks.length - 6) * rowH);

            blocks.forEach((b, idx) => {
              const y = baseY - idx * rowH + cam;
              ctx.fillStyle = b.perfect ? '#fbbf24' : (idx % 2 === 0 ? '#2dd4bf' : '#0ea5e9');
              ctx.fillRect(b.x, y, b.w, rowH - 3);
              ctx.fillStyle = 'rgba(255,255,255,0.22)';
              ctx.fillRect(b.x, y, b.w, 4);
            });

            if (mover) {
              const my = baseY - blocks.length * rowH + cam;
              ctx.fillStyle = '#f43f5e';
              ctx.fillRect(mover.x, my, mover.w, rowH - 3);
              ctx.fillStyle = '#fecdd3';
              ctx.fillRect(mover.x, my, mover.w, 4);
            }

            ctx.fillStyle = 'rgba(244, 63, 94, 0.65)';
            slices.forEach((s) => ctx.fillRect(s.x, s.y, s.w, 16));

            if (api.isDocket) drawGoalBadge(ctx, w, `STACK ${dropped}/${targetDrops}`, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. ORBIT LOCK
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
        let dead = false;

        function normAngle(a) {
          let r = a % (Math.PI * 2);
          return r < 0 ? r + Math.PI * 2 : r;
        }

        function angleDist(a, b) {
          const d = Math.abs(normAngle(a) - normAngle(b));
          return Math.min(d, Math.PI * 2 - d);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            angle = normAngle(angle + dir * speed * dt);
            flash = Math.max(0, flash - dt * 3);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (angleDist(angle, targetAngle) <= arcSpan * 0.55) {
                locks++;
                api.addScore(120);
                api.sfx('score');
                flash = 1;
                dir *= -1;
                speed = Math.min(5.8, speed + 0.32);
                arcSpan = Math.max(0.38, arcSpan - 0.04);
                targetAngle = normAngle(angle + dir * (1.5 + api.rng() * 2.8));
                if (api.isDocket && locks >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d18';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 + 6;
            const rad = Math.min(w, h) * 0.28;

            // Core planet
            ctx.fillStyle = flash > 0 ? '#2dd4bf' : '#1e293b';
            ctx.beginPath();
            ctx.arc(cx, cy, rad * 0.36, 0, Math.PI * 2);
            ctx.fill();

            // Base ring
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();

            // Glowing target arc
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, targetAngle - arcSpan / 2, targetAngle + arcSpan / 2);
            ctx.stroke();

            // Orbiting satellite
            const ox = cx + Math.cos(angle) * rad;
            const oy = cy + Math.sin(angle) * rad;
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(ox, oy, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ox, oy, 5, 0, Math.PI * 2);
            ctx.fill();

            drawCenterText(ctx, `${locks}`, cx, cy + 10, 'bold 30px "Jersey 10", monospace', '#f8fafc');
            if (api.isDocket) drawGoalBadge(ctx, w, `LOCKS ${locks}/${goal}`, '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. QUICK DRAW
       ---------------------------------------------------------------------- */
    {
      id: 'p01-quick-draw',
      title: 'QUICK DRAW',
      desc: 'Hold your nerve until the screen flashes DRAW! — fire too early and you lose.',
      command: 'WAIT... DRAW!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR YELLOW FLASH, THEN SPACE / TAP',
      create(api) {
        let phase = 'wait'; // 'wait' | 'draw' | 'won' | 'dead'
        let waitTimer = (api.isDocket ? 0.9 : 1.3) + api.rng() * (api.isDocket ? 1.1 : 1.7);
        let drawElapsed = 0;
        let windowSec = (api.mode === 'turbo' ? 0.42 : 0.62) / Math.max(0.85, api.speed * 0.8);
        let round = 1;
        let pauseNext = 0;

        function nextRound() {
          round++;
          phase = 'wait';
          waitTimer = 1.0 + api.rng() * 1.6;
          drawElapsed = 0;
          windowSec = Math.max(0.26, windowSec - 0.045);
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'won') {
              pauseNext -= dt;
              if (pauseNext <= 0) nextRound();
              return;
            }

            const fired = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'wait') {
              if (fired) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              waitTimer -= dt;
              if (waitTimer <= 0) {
                phase = 'draw';
                api.sfx('blip');
              }
            } else if (phase === 'draw') {
              drawElapsed += dt;
              if (fired) {
                const ms = Math.round(drawElapsed * 1000);
                api.addScore(Math.max(100, 400 - Math.floor(ms / 2)));
                api.sfx('win');
                if (api.isDocket) {
                  phase = 'won';
                  api.win();
                } else {
                  phase = 'won';
                  pauseNext = 0.85;
                }
              } else if (drawElapsed > windowSec) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = phase === 'draw' ? '#451a03' : '#1c120d';
            ctx.fillRect(0, 0, w, h);

            // Sunset desert horizon
            ctx.fillStyle = phase === 'draw' ? '#f59e0b' : '#78350f';
            ctx.fillRect(0, h * 0.66, w, h * 0.34);

            // Left: Student Duelist, Right: Rival Outlaw
            api.drawAvatar(ctx, w * 0.24, h * 0.72, 2.2, phase === 'won' ? 'celebrate' : 'squint');
            api.drawProf(ctx, w * 0.76, h * 0.72, 2.2, phase === 'draw' ? 'coldcall' : 'calm');

            if (phase === 'wait') {
              drawCenterText(ctx, 'HOLD STEADY...', w / 2, h * 0.34, 'bold 34px "Jersey 10", monospace', '#94a3b8');
              drawCenterText(ctx, `DUEL #${round}`, w / 2, h * 0.43, 'bold 11px "Silkscreen", monospace', '#fbbf24');
            } else if (phase === 'draw') {
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(w / 2 - 90, h * 0.22, 180, 54);
              ctx.strokeStyle = '#dc2626';
              ctx.lineWidth = 4;
              ctx.strokeRect(w / 2 - 90, h * 0.22, 180, 54);
              drawCenterText(ctx, 'DRAW!!', w / 2, h * 0.22 + 40, 'bold 44px "Jersey 10", monospace', '#dc2626');
            } else if (phase === 'won') {
              drawCenterText(ctx, 'FASTEST DRAW!', w / 2, h * 0.34, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. GRAVITY FLIP
       ---------------------------------------------------------------------- */
    {
      id: 'p01-gravity-flip',
      title: 'GRAVITY FLIP',
      desc: 'Invert gravity on a dime to sprint past alternating floor and ceiling laser spikes.',
      command: 'FLIP & DODGE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLIP GRAVITY',
      create(api) {
        let onFloor = true;
        let py = 0.75;
        let vy = 0;
        let spikes = [];
        let spawnT = 0.4;
        let elapsed = 0;
        let passed = 0;
        let dead = false;
        const winGoal = api.mode === 'turbo' ? 4 : 3;

        return {
          update(dt, inp, w) {
            if (dead) return;
            elapsed += dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              onFloor = !onFloor;
              api.sfx('jump');
            }

            const targetY = onFloor ? 0.74 : 0.26;
            vy = (targetY - py) * 14;
            py = clamp(py + vy * dt, 0.25, 0.75);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.72 + api.rng() * 0.32) / api.speed;
              spikes.push({ x: w + 24, top: api.rng() > 0.5, cleared: false });
            }

            const speed = 230 * api.speed;
            const px = w * 0.24;

            for (let i = spikes.length - 1; i >= 0; i--) {
              const s = spikes[i];
              s.x -= speed * dt;
              if (!s.cleared && s.x < px - 16) {
                s.cleared = true;
                passed++;
                api.addScore(50);
                api.sfx('blip');
                if (api.isDocket && passed >= winGoal) api.win();
              }
              const hitX = Math.abs(s.x - px) < 18;
              const hitY = s.top ? py < 0.42 : py > 0.58;
              if (hitX && hitY) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (s.x < -30) spikes.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0b1020';
            ctx.fillRect(0, 0, w, h);

            const ceilY = h * 0.2;
            const floorY = h * 0.8;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, ceilY);
            ctx.fillRect(0, floorY, w, h - floorY);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(0, ceilY - 3, w, 3);
            ctx.fillRect(0, floorY, w, 3);

            // Spikes
            spikes.forEach((s) => {
              ctx.fillStyle = '#f43f5e';
              ctx.beginPath();
              if (s.top) {
                ctx.moveTo(s.x - 14, ceilY);
                ctx.lineTo(s.x + 14, ceilY);
                ctx.lineTo(s.x, ceilY + 42);
              } else {
                ctx.moveTo(s.x - 14, floorY);
                ctx.lineTo(s.x + 14, floorY);
                ctx.lineTo(s.x, floorY - 42);
              }
              ctx.closePath();
              ctx.fill();
            });

            // Neon Runner Box
            const px = w * 0.24;
            const cy = py * h;
            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(px - 13, cy - 13, 26, 26);
            ctx.fillStyle = '#042f2e';
            ctx.fillRect(px + 2, cy - 6, 7, 5);

            if (api.isDocket) drawGoalBadge(ctx, w, `DODGE ${passed}/${winGoal}`, '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. BRICK BLITZ
       ---------------------------------------------------------------------- */
    {
      id: 'p01-brick-blitz',
      title: 'BRICK BLITZ',
      desc: 'Deflect the high-speed plasma ball with your paddle to shatter neon bricks.',
      command: 'SMASH BRICKS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO MOVE PADDLE',
      create(api) {
        const winBricks = api.mode === 'turbo' ? 4 : 3;
        let inited = false;
        let padX = 0;
        let padW = 86;
        let ball = null;
        let bricks = [];
        let broken = 0;
        let dead = false;

        function buildWave(w) {
          bricks = [];
          const cols = 6;
          const margin = 20;
          const bw = (w - margin * 2 - (cols - 1) * 6) / cols;
          const colors = ['#f43f5e', '#f59e0b', '#2dd4bf', '#38bdf8'];
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < cols; c++) {
              bricks.push({ x: margin + c * (bw + 6), y: 76 + r * 22, w: bw, h: 16, col: colors[r], alive: true });
            }
          }
        }

        function init(w, h) {
          inited = true;
          padW = Math.min(96, w * 0.26);
          padX = (w - padW) / 2;
          ball = { x: w / 2, y: h - 105, vx: (api.rng() > 0.5 ? 1 : -1) * 165 * api.speed, vy: -215 * api.speed, r: 7 };
          buildWave(w);
        }

        return {
          update(dt, inp, w, h) {
            if (!inited) init(w, h);
            if (dead) return;

            if (inp.left) padX -= 310 * dt;
            if (inp.right) padX += 310 * dt;
            if (inp.dragDeltaX) padX += inp.dragDeltaX * 1.15;
            padX = clamp(padX, 8, w - padW - 8);

            ball.x += ball.vx * dt;
            ball.y += ball.vy * dt;

            if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); api.sfx('blip'); }
            if (ball.x > w - ball.r) { ball.x = w - ball.r; ball.vx = -Math.abs(ball.vx); api.sfx('blip'); }
            if (ball.y < 52) { ball.y = 52; ball.vy = Math.abs(ball.vy); api.sfx('blip'); }

            const padY = h - 72;
            if (ball.vy > 0 && ball.y + ball.r >= padY && ball.y - ball.r <= padY + 14 && ball.x >= padX - 4 && ball.x <= padX + padW + 4) {
              const offset = ((ball.x - (padX + padW / 2)) / (padW / 2));
              ball.vx = offset * 240 * api.speed;
              ball.vy = -Math.abs(ball.vy) * 1.03;
              ball.y = padY - ball.r;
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
                api.sfx('score');
                if (api.isDocket && broken >= winBricks) api.win();
              }
            });

            if (aliveCount === 0) buildWave(w);

            if (ball.y > h - 38) {
              dead = true;
              api.shake();
              api.sfx('fail');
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
              ctx.fillStyle = 'rgba(255,255,255,0.28)';
              ctx.fillRect(b.x, b.y, b.w, 3);
            });

            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(padX, h - 72, padW, 12);

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
            ctx.fill();

            if (api.isDocket) drawGoalBadge(ctx, w, `BRICKS ${broken}/${winBricks}`, '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. PULSE DODGE
       ---------------------------------------------------------------------- */
    {
      id: 'p01-pulse-dodge',
      title: 'PULSE DODGE',
      desc: 'Read the telegraph laser warnings and dash into a safe lane before the beam fires.',
      command: 'DODGE BEAMS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO CHANGE LANE',
      create(api) {
        const lanes = 5;
        let lane = 2;
        let dangerLanes = [];
        let timer = 0.9 / api.speed;
        let firing = 0;
        let waves = 0;
        let dead = false;
        const goalWaves = api.mode === 'turbo' ? 3 : 2;

        function queueWave() {
          dangerLanes = [];
          const safe1 = Math.floor(api.rng() * lanes);
          const safe2 = api.mode === 'turbo' ? safe1 : (safe1 + 1 + Math.floor(api.rng() * (lanes - 1))) % lanes;
          for (let i = 0; i < lanes; i++) {
            if (i !== safe1 && i !== safe2) dangerLanes.push(i);
          }
          timer = (api.mode === 'turbo' ? 0.68 : 0.92) / Math.max(0.85, api.speed * 0.78);
        }
        queueWave();

        return {
          update(dt, inp) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(lanes - 1, lane + 1); api.sfx('blip'); }

            if (firing > 0) {
              firing -= dt;
              if (dangerLanes.includes(lane)) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (firing <= 0) {
                waves++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && waves >= goalWaves) { api.win(); return; }
                queueWave();
              }
            } else {
              timer -= dt;
              if (timer <= 0) {
                firing = 0.24;
                api.sfx('slam');
                api.shake();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);

            const lw = w / lanes;
            for (let i = 0; i < lanes; i++) {
              ctx.strokeStyle = 'rgba(148,163,184,0.16)';
              ctx.strokeRect(i * lw, 0, lw, h);

              if (dangerLanes.includes(i)) {
                if (firing > 0) {
                  ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
                  ctx.fillRect(i * lw + 4, 0, lw - 8, h);
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(i * lw + lw * 0.35, 0, lw * 0.3, h);
                } else {
                  const pulse = 0.18 + Math.abs(Math.sin(timer * 14)) * 0.22;
                  ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
                  ctx.fillRect(i * lw + 2, 0, lw - 4, h);
                  drawCenterText(ctx, '!', i * lw + lw / 2, 108, 'bold 28px "Silkscreen", monospace', '#fbbf24');
                }
              }
            }

            const px = lane * lw + lw / 2;
            const py = h - 92;
            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(px - 16, py - 16, 32, 32);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(px - 8, py - 8, 16, 8);

            if (api.isDocket) drawGoalBadge(ctx, w, `WAVES ${waves}/${goalWaves}`, '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. POP SNIPE
       ---------------------------------------------------------------------- */
    {
      id: 'p01-pop-snipe',
      title: 'POP SNIPE',
      desc: 'Line up the moving crosshair and snipe floating bullseye balloons while avoiding red bombs.',
      command: 'SNIPE TARGETS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CROSSHAIR HITS TARGET',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let aimX = 0.5;
        let aimDir = 1;
        let targets = [];
        let hits = 0;
        let flash = 0;
        let dead = false;

        function spawnTargets() {
          targets = [
            { x: 0.2 + api.rng() * 0.6, y: 0.48, r: 24, bomb: false, vx: (api.rng() - 0.5) * 0.35 },
            { x: 0.2 + api.rng() * 0.6, y: 0.48, r: 22, bomb: false, vx: (api.rng() - 0.5) * 0.35 },
            { x: 0.2 + api.rng() * 0.6, y: 0.48, r: 20, bomb: true, vx: (api.rng() - 0.5) * 0.3 }
          ];
        }
        spawnTargets();

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            flash = Math.max(0, flash - dt * 5);
            aimX += aimDir * 0.72 * api.speed * dt;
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
                const dist = Math.hypot(t.x * w - shotX, t.y * h - shotY);
                if (dist <= t.r + 14) {
                  if (t.bomb) {
                    dead = true;
                    api.shake();
                    api.sfx('fail');
                    api.lose();
                    return;
                  }
                  hitTarget = true;
                  hits++;
                  api.addScore(100);
                  api.sfx('score');
                  targets.splice(i, 1);
                  targets.push({ x: 0.18 + api.rng() * 0.64, y: 0.48, r: 22, bomb: false, vx: (api.rng() - 0.5) * 0.42 });
                  if (api.isDocket && hits >= goal) api.win();
                  break;
                }
              }
              if (!hitTarget) {
                api.sfx('hit');
                if (!api.isDocket) { dead = true; api.lose(); }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0e172a';
            ctx.fillRect(0, 0, w, h);

            // Range rail
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, h * 0.48 - 2, w, 4);

            targets.forEach((t) => {
              const tx = t.x * w;
              const ty = t.y * h;
              if (t.bomb) {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath(); ctx.arc(tx, ty, t.r, 0, Math.PI * 2); ctx.fill();
                drawCenterText(ctx, 'X', tx, ty + 8, 'bold 20px "Silkscreen", monospace', '#ffffff');
              } else {
                ctx.fillStyle = '#2dd4bf';
                ctx.beginPath(); ctx.arc(tx, ty, t.r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(tx, ty, t.r * 0.55, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f43f5e';
                ctx.beginPath(); ctx.arc(tx, ty, t.r * 0.25, 0, Math.PI * 2); ctx.fill();
              }
            });

            // Crosshair
            const cx = aimX * w;
            const cy = h * 0.48;
            ctx.strokeStyle = flash > 0 ? '#fef08a' : '#fbbf24';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, 18, 0, Math.PI * 2);
            ctx.moveTo(cx - 26, cy); ctx.lineTo(cx + 26, cy);
            ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy + 26);
            ctx.stroke();

            if (api.isDocket) drawGoalBadge(ctx, w, `HITS ${hits}/${goal}`, '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. NEON SIMON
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
        const seq = [];
        for (let i = 0; i < initLen; i++) seq.push(Math.floor(api.rng() * 4));

        let phase = 'show'; // 'show' | 'input' | 'dead'
        let showIdx = 0;
        let showTimer = 0.35;
        let activeLit = -1;
        let inputIdx = 0;

        return {
          update(dt, inp, w, h) {
            if (phase === 'dead') return;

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
              const rightHalf = inp.pointerX >= 0.5;
              const botHalf = inp.pointerY >= 0.52;
              if (!rightHalf && !botHalf) picked = 0;
              else if (rightHalf && !botHalf) picked = 1;
              else if (!rightHalf && botHalf) picked = 2;
              else picked = 3;
            }

            if (picked >= 0) {
              activeLit = picked;
              setTimeout(() => { if (activeLit === picked) activeLit = -1; }, 140);
              if (picked === seq[inputIdx]) {
                inputIdx++;
                api.addScore(50);
                api.sfx('score');
                if (inputIdx >= seq.length) {
                  if (api.isDocket) {
                    api.win();
                  } else {
                    seq.push(Math.floor(api.rng() * 4));
                    phase = 'show';
                    showIdx = 0;
                    showTimer = 0.45;
                  }
                }
              } else {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);

            const boxW = Math.min(115, w * 0.34);
            const boxH = Math.min(92, h * 0.25);
            const gap = 12;
            const startX = w / 2 - boxW - gap / 2;
            const startY = h / 2 - boxH - gap / 2 + 12;

            const coords = [
              [startX, startY],
              [startX + boxW + gap, startY],
              [startX, startY + boxH + gap],
              [startX + boxW + gap, startY + boxH + gap]
            ];

            pads.forEach((p, idx) => {
              const [x, y] = coords[idx];
              const isLit = activeLit === idx;
              ctx.fillStyle = isLit ? p.lit : p.col;
              ctx.globalAlpha = isLit ? 1 : 0.52;
              ctx.fillRect(x, y, boxW, boxH);
              ctx.globalAlpha = 1;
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
       9. DROP MERGE
       ---------------------------------------------------------------------- */
    {
      id: 'p01-drop-merge',
      title: 'DROP MERGE',
      desc: 'Drop matching numbered neon blocks onto each other to trigger double-up chain merges.',
      command: 'MERGE 2!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A/D CHOOSE LANE • SPACE / TAP TO DROP',
      create(api) {
        const cols = 4;
        const maxRows = 5;
        const grid = Array.from({ length: cols }, () => []);
        // Seed 2 starter blocks for immediate merge fun
        grid[1].push(2);
        grid[2].push(4);

        let curCol = 1;
        let curVal = 2;
        let merges = 0;
        let dead = false;
        const goalMerges = api.mode === 'turbo' ? 3 : 2;
        const valColors = { 2: '#38bdf8', 4: '#2dd4bf', 8: '#22c55e', 16: '#eab308', 32: '#f97316', 64: '#f43f5e', 128: '#a855f7' };

        function nextTile() {
          const choices = [2, 2, 4, 4, 8];
          curVal = choices[Math.floor(api.rng() * choices.length)];
        }

        function dropInto(c) {
          const stack = grid[c];
          stack.push(curVal);
          let mergedNow = false;
          while (stack.length >= 2 && stack[stack.length - 1] === stack[stack.length - 2]) {
            const v = stack.pop() * 2;
            stack[stack.length - 1] = v;
            merges++;
            mergedNow = true;
            api.addScore(v * 25);
          }
          if (mergedNow) api.sfx('score');
          else api.sfx('blip');

          if (stack.length > maxRows) {
            dead = true;
            api.shake();
            api.sfx('fail');
            api.lose();
            return;
          }
          if (api.isDocket && merges >= goalMerges) { api.win(); return; }
          nextTile();
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.leftJustPressed) curCol = Math.max(0, curCol - 1);
            if (inp.rightJustPressed) curCol = Math.min(cols - 1, curCol + 1);

            if (inp.pointerJustDown) {
              const pad = Math.max(24, (w - 260) / 2);
              const boardW = w - pad * 2;
              const tappedCol = clamp(Math.floor(((inp.pointerX * w) - pad) / (boardW / cols)), 0, cols - 1);
              curCol = tappedCol;
              dropInto(curCol);
            } else if (inp.actionJustPressed) {
              dropInto(curCol);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0b101d';
            ctx.fillRect(0, 0, w, h);

            const boardW = Math.min(264, w - 40);
            const startX = (w - boardW) / 2;
            const colW = boardW / cols;
            const cellH = 36;
            const bottomY = h - 68;

            // Columns
            for (let c = 0; c < cols; c++) {
              ctx.fillStyle = c === curCol ? 'rgba(45, 212, 191, 0.12)' : 'rgba(30, 41, 59, 0.45)';
              ctx.fillRect(startX + c * colW + 3, bottomY - maxRows * cellH, colW - 6, maxRows * cellH);

              grid[c].forEach((val, r) => {
                const bx = startX + c * colW + 6;
                const by = bottomY - (r + 1) * cellH + 3;
                ctx.fillStyle = valColors[val] || '#ec4899';
                ctx.fillRect(bx, by, colW - 12, cellH - 6);
                drawCenterText(ctx, String(val), bx + (colW - 12) / 2, by + 22, 'bold 22px "Jersey 10", monospace', '#0f172a');
              });
            }

            // Active hovering block at top
            const hx = startX + curCol * colW + 6;
            const hy = bottomY - maxRows * cellH - 42;
            ctx.fillStyle = valColors[curVal] || '#38bdf8';
            ctx.fillRect(hx, hy, colW - 12, 30);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(hx, hy, colW - 12, 30);
            drawCenterText(ctx, String(curVal), hx + (colW - 12) / 2, hy + 22, 'bold 22px "Jersey 10", monospace', '#0f172a');

            if (api.isDocket) drawGoalBadge(ctx, w, `MERGES ${merges}/${goalMerges}`, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. COLOR CLASH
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
        let wordIdx = 0;
        let inkIdx = 1;
        let leftOption = 0;
        let rightOption = 1;
        let streak = 0;
        let roundTimer = 2.6;
        let dead = false;

        function nextCard() {
          inkIdx = Math.floor(api.rng() * palette.length);
          wordIdx = (inkIdx + 1 + Math.floor(api.rng() * (palette.length - 1))) % palette.length;
          const decoy = wordIdx;
          if (api.rng() > 0.5) { leftOption = inkIdx; rightOption = decoy; }
          else { leftOption = decoy; rightOption = inkIdx; }
          roundTimer = Math.max(1.15, (2.6 - streak * 0.12) / api.speed);
        }
        nextCard();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              roundTimer -= dt;
              if (roundTimer <= 0) {
                dead = true;
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            let pick = -1;
            if (inp.leftJustPressed) pick = leftOption;
            else if (inp.rightJustPressed) pick = rightOption;

            if (pick >= 0) {
              if (pick === inkIdx) {
                streak++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && streak >= goal) api.win();
                else nextCard();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c101b';
            ctx.fillRect(0, 0, w, h);

            drawGoalBadge(ctx, w, api.isDocket ? `INK MATCH ${streak}/${goal}` : 'PICK THE INK COLOR!', '#fbbf24');

            // Big Stroop word painted in tricky ink
            drawCenterText(ctx, palette[wordIdx].name, w / 2, h * 0.44, 'bold 58px "Jersey 10", monospace', palette[inkIdx].hex);

            // Left & Right answer cards
            const bw = Math.min(130, w * 0.38);
            const bh = 54;
            const y = h * 0.62;
            const lx = w / 2 - bw - 12;
            const rx = w / 2 + 12;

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
