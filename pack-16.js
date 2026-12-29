/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 16: RETRO ARCADE CLASSICS (10 GAMES)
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.86)';
    ctx.fillRect(w / 2 - 88, 52, 176, 22);
    ctx.strokeStyle = color || '#818cf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#818cf8';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. GALACTIC INVADERS
       ---------------------------------------------------------------------- */
    {
      id: 'p16-space-invade',
      title: 'GALACTIC INVADERS',
      desc: 'Slide your neon laser turret and blast descending pixel alien squads before they touch down!',
      command: 'BLAST ALIENS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO AIM • AUTO-FIRE + SPACE BOOST',
      create(api) {
        const goal = api.mode === 'turbo' ? 5 : 4;
        let px = 0.5;
        let aliens = [];
        let dir = 1;
        let bullets = [];
        let fireT = 0;
        let kills = 0;
        let dead = false;

        function spawnWave() {
          aliens = [];
          for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 5; c++) {
              aliens.push({ x: 0.18 + c * 0.16, y: 0.24 + r * 0.11, alive: true });
            }
          }
        }
        spawnWave();

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) px -= 0.9 * dt;
            if (inp.right) px += 0.9 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.08, 0.92);

            fireT -= dt;
            if (fireT <= 0 || inp.actionJustPressed) {
              fireT = 0.24;
              bullets.push({ x: px, y: 0.78 });
              api.sfx('blip');
            }

            // Move alien formation
            let hitWall = false;
            aliens.forEach((a) => {
              if (!a.alive) return;
              a.x += dir * 0.22 * api.speed * dt;
              if (a.x < 0.08 || a.x > 0.92) hitWall = true;
            });
            if (hitWall) {
              dir *= -1;
              aliens.forEach((a) => {
                if (a.alive) a.y += 0.055;
                if (a.alive && a.y >= 0.75) { dead = true; api.shake(); api.sfx('fail'); api.lose(); }
              });
            }

            // Move bullets & check hits
            for (let i = bullets.length - 1; i >= 0; i--) {
              const b = bullets[i];
              b.y -= 1.35 * dt;
              let used = false;
              for (const a of aliens) {
                if (a.alive && Math.abs(a.x - b.x) < 0.065 && Math.abs(a.y - b.y) < 0.055) {
                  a.alive = false;
                  used = true;
                  kills++;
                  api.addScore(80);
                  api.sfx('score');
                  if (api.isDocket && kills >= goal) api.win();
                  break;
                }
              }
              if (used || b.y < 0.14) bullets.splice(i, 1);
            }

            if (!aliens.some((a) => a.alive)) spawnWave();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#070914';
            ctx.fillRect(0, 0, w, h);

            aliens.forEach((a) => {
              if (!a.alive) return;
              const ax = a.x * w;
              const ay = a.y * h;
              ctx.fillStyle = '#4ade80';
              ctx.fillRect(ax - 14, ay - 9, 28, 16);
              ctx.fillStyle = '#070914';
              ctx.fillRect(ax - 8, ay - 4, 4, 4);
              ctx.fillRect(ax + 4, ay - 4, 4, 4);
            });

            ctx.fillStyle = '#fef08a';
            bullets.forEach((b) => ctx.fillRect(b.x * w - 2, b.y * h - 10, 4, 14));

            // Player laser cannon
            const cx = px * w;
            const cy = h * 0.8;
            ctx.fillStyle = '#818cf8';
            ctx.fillRect(cx - 18, cy, 36, 14);
            ctx.fillRect(cx - 5, cy - 10, 10, 10);

            drawGoalBadge(ctx, w, api.isDocket ? `ALIENS ${kills}/${goal}` : 'DEFEND THE DECK!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. NEON MAZE CHOMP (PAC-MAN LANE RUNNER)
       ---------------------------------------------------------------------- */
    {
      id: 'p16-dot-chomp',
      title: 'NEON MAZE CHOMP',
      desc: 'Switch between the twin blue neon corridors to chomp glowing power dots and dodge red arcade ghosts!',
      command: 'CHOMP DOTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / W / S OR TAP TO SWITCH CORRIDORS',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let topLane = true;
        let items = [];
        let spawnT = 0.25;
        let eaten = 0;
        let mouth = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            mouth += dt * 14;
            if (inp.actionJustPressed || inp.pointerJustDown || inp.upJustPressed || inp.downJustPressed) {
              topLane = !topLane;
              api.sfx('blip');
            }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.56 / api.speed;
              const isGhost = api.rng() < 0.44;
              items.push({ x: w + 24, top: api.rng() > 0.5, ghost: isGhost });
            }

            const px = w * 0.24;
            for (let i = items.length - 1; i >= 0; i--) {
              const it = items[i];
              it.x -= 230 * api.speed * dt;
              if (it.top === topLane && Math.abs(it.x - px) < 22) {
                if (it.ghost) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                } else {
                  eaten++;
                  items.splice(i, 1);
                  api.addScore(90);
                  api.sfx('score');
                  if (api.isDocket && eaten >= goal) api.win();
                }
                continue;
              }
              if (it.x < -30) items.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#050816';
            ctx.fillRect(0, 0, w, h);

            const yTop = h * 0.4;
            const yBot = h * 0.66;

            // Blue glowing arcade maze walls
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 4;
            ctx.strokeRect(8, yTop - 32, w - 16, 64);
            ctx.strokeRect(8, yBot - 32, w - 16, 64);

            items.forEach((it) => {
              const iy = it.top ? yTop : yBot;
              if (it.ghost) {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath(); ctx.arc(it.x, iy - 4, 15, Math.PI, Math.PI * 2); ctx.fill();
                ctx.fillRect(it.x - 15, iy - 4, 30, 18);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(it.x - 8, iy - 8, 6, 6);
                ctx.fillRect(it.x + 2, iy - 8, 6, 6);
              } else {
                ctx.fillStyle = '#fef08a';
                ctx.beginPath(); ctx.arc(it.x, iy, 9, 0, Math.PI * 2); ctx.fill();
              }
            });

            // Yellow Chomp Hero
            const px = w * 0.24;
            const py = topLane ? yTop : yBot;
            const open = 0.25 + Math.abs(Math.sin(mouth)) * 0.45;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.arc(px, py, 18, open, Math.PI * 2 - open);
            ctx.closePath(); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `DOTS ${eaten}/${goal}` : 'EAT DOTS — DODGE GHOSTS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. PIXEL CROSSING (FROGGER)
       ---------------------------------------------------------------------- */
    {
      id: 'p16-frog-hop',
      title: 'PIXEL CROSSING',
      desc: 'Hop forward across 3 speeding neon traffic lanes to reach the safe emerald riverbank!',
      command: 'HOP ACROSS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / W OR TAP TO HOP FORWARD ONE LANE',
      create(api) {
        let row = 4; // 4=start, 3/2/1=traffic lanes, 0=goal!
        const cars = [
          { row: 3, x: 0.2, vx: 0.44 * api.speed, w: 54, col: '#f43f5e' },
          { row: 3, x: 0.72, vx: 0.44 * api.speed, w: 54, col: '#f43f5e' },
          { row: 2, x: 0.35, vx: -0.52 * api.speed, w: 62, col: '#fbbf24' },
          { row: 2, x: 0.85, vx: -0.52 * api.speed, w: 62, col: '#fbbf24' },
          { row: 1, x: 0.15, vx: 0.58 * api.speed, w: 50, col: '#38bdf8' },
          { row: 1, x: 0.65, vx: 0.58 * api.speed, w: 50, col: '#38bdf8' }
        ];
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            cars.forEach((c) => {
              c.x += c.vx * dt;
              if (c.x > 1.15) c.x = -0.15;
              if (c.x < -0.15) c.x = 1.15;
            });

            if (inp.actionJustPressed || inp.upJustPressed || inp.pointerJustDown) {
              row = Math.max(0, row - 1);
              api.addScore(50);
              api.sfx('jump');
              if (row === 0) {
                api.addScore(150);
                api.sfx('win');
                if (api.isDocket) api.win();
                else row = 4;
                return;
              }
            }

            // Check car collision on current row
            for (const c of cars) {
              if (c.row === row && Math.abs(c.x * w - w / 2) < c.w / 2 + 12) {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
                return;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const rowY = (r) => 104 + r * ((h - 178) / 4);

            // Safe top goal bank & bottom start curb
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, rowY(0) - 20, w, 40);
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, rowY(4) - 20, w, 40);

            // Road lanes
            for (let r = 1; r <= 3; r++) {
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(0, rowY(r) - 20, w, 40);
            }

            // Cars
            cars.forEach((c) => {
              const cy = rowY(c.row);
              ctx.fillStyle = c.col;
              ctx.fillRect(c.x * w - c.w / 2, cy - 13, c.w, 26);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(c.x * w - 10, cy - 9, 20, 18);
            });

            // Green Pixel Frog
            const fy = rowY(row);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(w / 2 - 14, fy - 12, 28, 24);
            ctx.fillStyle = '#052e16';
            ctx.fillRect(w / 2 - 9, fy - 8, 5, 5);
            ctx.fillRect(w / 2 + 4, fy - 8, 5, 5);

            drawGoalBadge(ctx, w, 'HOP TO GREEN BANK!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. ASTEROID BREAKER
       ---------------------------------------------------------------------- */
    {
      id: 'p16-asteroid-spin',
      title: 'ASTEROID BREAKER',
      desc: 'Rotate your vector starfighter and shatter incoming wireframe space rocks before they strike your hull!',
      command: 'BLAST ROCKS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR HOLD LEFT/RIGHT TO ROTATE (AUTO-FIRES LASERS)',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let angle = -Math.PI / 2;
        let bullets = [];
        let rocks = [];
        let fireT = 0;
        let spawnT = 0.25;
        let kills = 0;
        let dead = false;

        function spawnRock() {
          const a = api.rng() * Math.PI * 2;
          rocks.push({ x: 0.5 + Math.cos(a) * 0.55, y: 0.5 + Math.sin(a) * 0.55, a: a + Math.PI, r: 16 });
        }
        spawnRock();

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) angle -= 3.8 * dt;
            if (inp.right) angle += 3.8 * dt;

            fireT -= dt;
            if (fireT <= 0 || inp.actionJustPressed) {
              fireT = 0.22;
              bullets.push({ x: 0.5, y: 0.5, vx: Math.cos(angle) * 1.15, vy: Math.sin(angle) * 1.15 });
              api.sfx('blip');
            }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.85 / api.speed;
              spawnRock();
            }

            for (let i = bullets.length - 1; i >= 0; i--) {
              const b = bullets[i];
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              if (b.x < 0 || b.x > 1 || b.y < 0 || b.y > 1) bullets.splice(i, 1);
            }

            for (let i = rocks.length - 1; i >= 0; i--) {
              const r = rocks[i];
              const dx = 0.5 - r.x;
              const dy = 0.5 - r.y;
              const d = Math.hypot(dx, dy) || 0.001;
              r.x += (dx / d) * 0.19 * api.speed * dt;
              r.y += (dy / d) * 0.19 * api.speed * dt;

              if (d < 0.08) {
                dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
              }

              for (let j = bullets.length - 1; j >= 0; j--) {
                if (Math.hypot((r.x - bullets[j].x) * w, (r.y - bullets[j].y) * h) < r.r + 8) {
                  rocks.splice(i, 1);
                  bullets.splice(j, 1);
                  kills++;
                  api.addScore(100);
                  api.sfx('score');
                  if (api.isDocket && kills >= goal) api.win();
                  break;
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#05070e';
            ctx.fillRect(0, 0, w, h);

            // Wireframe Asteroids
            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 2.5;
            rocks.forEach((r) => {
              const rx = r.x * w;
              const ry = r.y * h;
              ctx.beginPath();
              for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const px = rx + Math.cos(a) * r.r;
                const py = ry + Math.sin(a) * r.r;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              }
              ctx.closePath(); ctx.stroke();
            });

            // Vector Shots
            ctx.fillStyle = '#2dd4bf';
            bullets.forEach((b) => ctx.fillRect(b.x * w - 3, b.y * h - 3, 6, 6));

            // Center Vector Triangle Ship
            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.rotate(angle);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(18, 0); ctx.lineTo(-12, -11); ctx.lineTo(-8, 0); ctx.lineTo(-12, 11);
            ctx.closePath(); ctx.stroke();
            ctx.restore();

            drawGoalBadge(ctx, w, api.isDocket ? `ROCKS ${kills}/${goal}` : 'ROTATE & BLAST!', '#818cf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. BUG BLASTER (CENTIPEDE)
       ---------------------------------------------------------------------- */
    {
      id: 'p16-centipede-zap',
      title: 'BUG BLASTER',
      desc: 'Slide across the glowing mushroom field blasting segments of the winding neon arcade centipede!',
      command: 'ZAP CENTIPEDE!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO AIM • AUTO-FIRES PLASMA BOLTS',
      create(api) {
        const goal = api.mode === 'turbo' ? 5 : 4;
        let px = 0.5;
        let segs = [];
        let bullets = [];
        let fireT = 0;
        let hits = 0;
        let dead = false;

        function spawnBug() {
          segs = [];
          for (let i = 0; i < 6; i++) {
            segs.push({ x: 0.16 + i * 0.06, y: 0.24, dir: 1, alive: true });
          }
        }
        spawnBug();

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) px -= 0.92 * dt;
            if (inp.right) px += 0.92 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.08, 0.92);

            fireT -= dt;
            if (fireT <= 0 || inp.actionJustPressed) {
              fireT = 0.2;
              bullets.push({ x: px, y: 0.78 });
              api.sfx('blip');
            }

            segs.forEach((s) => {
              if (!s.alive) return;
              s.x += s.dir * 0.44 * api.speed * dt;
              if (s.x < 0.08 || s.x > 0.92) {
                s.dir *= -1;
                s.y += 0.08;
              }
              if (s.y >= 0.78) {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
            });

            for (let i = bullets.length - 1; i >= 0; i--) {
              const b = bullets[i];
              b.y -= 1.45 * dt;
              let used = false;
              for (const s of segs) {
                if (s.alive && Math.abs(s.x - b.x) < 0.055 && Math.abs(s.y - b.y) < 0.05) {
                  s.alive = false;
                  used = true;
                  hits++;
                  api.addScore(80);
                  api.sfx('score');
                  if (api.isDocket && hits >= goal) api.win();
                  break;
                }
              }
              if (used || b.y < 0.14) bullets.splice(i, 1);
            }

            if (!segs.some((s) => s.alive)) spawnBug();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090612';
            ctx.fillRect(0, 0, w, h);

            // Neon Centipede Segments
            segs.forEach((s, idx) => {
              if (!s.alive) return;
              ctx.fillStyle = idx === 5 ? '#f43f5e' : '#22c55e';
              ctx.beginPath(); ctx.arc(s.x * w, s.y * h, 12, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(s.x * w - 4, s.y * h - 4, 3, 3);
              ctx.fillRect(s.x * w + 2, s.y * h - 4, 3, 3);
            });

            ctx.fillStyle = '#38bdf8';
            bullets.forEach((b) => ctx.fillRect(b.x * w - 2, b.y * h - 10, 4, 14));

            // Arcade Blaster
            const cx = px * w;
            const cy = h * 0.8;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 14); ctx.lineTo(cx - 14, cy + 12); ctx.lineTo(cx + 14, cy + 12);
            ctx.closePath(); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `ZAPS ${hits}/${goal}` : 'BLAST THE BUG!', '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. CYBER PONG
       ---------------------------------------------------------------------- */
    {
      id: 'p16-pong-duel',
      title: 'CYBER PONG',
      desc: 'Deflect the accelerating neon Pong orb past the glowing top wall and keep the rally alive!',
      command: 'RETURN BALL!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO MOVE BOTTOM PADDLE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let padX = 0.5;
        let aiX = 0.5;
        let ball = { x: 0.5, y: 0.35, vx: (api.rng() > 0.5 ? 1 : -1) * 0.45 * api.speed, vy: 0.65 * api.speed };
        let rallies = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) padX -= 1.05 * dt;
            if (inp.right) padX += 1.05 * dt;
            if (inp.dragDeltaX) padX += inp.dragDeltaX / Math.max(190, w);
            padX = clamp(padX, 0.14, 0.86);

            aiX += clamp(ball.x - aiX, -0.75 * dt, 0.75 * dt);

            ball.x += ball.vx * dt;
            ball.y += ball.vy * dt;

            if (ball.x < 0.05) { ball.x = 0.05; ball.vx = Math.abs(ball.vx); api.sfx('blip'); }
            if (ball.x > 0.95) { ball.x = 0.95; ball.vx = -Math.abs(ball.vx); api.sfx('blip'); }

            // Top AI Paddle bounce
            if (ball.y < 0.24 && ball.vy < 0) {
              ball.y = 0.24;
              ball.vy = Math.abs(ball.vy);
              api.sfx('blip');
            }

            // Player Bottom Paddle bounce
            if (ball.y >= 0.78 && ball.y <= 0.84 && ball.vy > 0 && Math.abs(ball.x - padX) <= 0.15) {
              ball.y = 0.78;
              ball.vy = -Math.min(1.25, Math.abs(ball.vy) * 1.08);
              ball.vx = (ball.x - padX) * 4.2;
              rallies++;
              api.addScore(100);
              api.sfx('score');
              if (api.isDocket && rallies >= goal) api.win();
            }

            if (ball.y > 0.89) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#050814';
            ctx.fillRect(0, 0, w, h);

            // Dashed center court line
            ctx.strokeStyle = 'rgba(129, 140, 248, 0.28)';
            ctx.setLineDash([8, 8]);
            ctx.beginPath(); ctx.moveTo(0, h * 0.52); ctx.lineTo(w, h * 0.52); ctx.stroke();
            ctx.setLineDash([]);

            // Top AI paddle
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(aiX * w - 42, h * 0.22 - 6, 84, 12);

            // Bottom Player paddle
            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(padX * w - 46, h * 0.8 - 6, 92, 12);

            // Glowing Pong Square
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ball.x * w - 7, ball.y * h - 7, 14, 14);

            drawGoalBadge(ctx, w, api.isDocket ? `VOLLEYS ${rallies}/${goal}` : 'HOLD THE RALLY!', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. NEON SNAKE
       ---------------------------------------------------------------------- */
    {
      id: 'p16-snake-byte',
      title: 'NEON SNAKE',
      desc: 'Tap Left or Right to steer your glowing pixel serpent 90° and chomp red neon apples without crashing!',
      command: 'EAT APPLES!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT = TURN LEFT • D / TAP RIGHT = TURN RIGHT',
      create(api) {
        const cols = 15, rows = 13;
        const goal = api.mode === 'turbo' ? 3 : 2;
        const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
        let dirIdx = 0;
        let body = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
        let apple = { x: 10, y: 6 };
        let tickAcc = 0;
        let eaten = 0;
        let dead = false;

        function placeApple() {
          apple = { x: 1 + Math.floor(api.rng() * (cols - 2)), y: 1 + Math.floor(api.rng() * (rows - 2)) };
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (inp.leftJustPressed) { dirIdx = (dirIdx + 3) % 4; api.sfx('blip'); }
            if (inp.rightJustPressed) { dirIdx = (dirIdx + 1) % 4; api.sfx('blip'); }

            tickAcc += (6.5 * api.speed) * dt;
            if (tickAcc >= 1) {
              tickAcc -= 1;
              const head = body[0];
              const nx = head.x + dirs[dirIdx][0];
              const ny = head.y + dirs[dirIdx][1];

              if (nx < 0 || nx >= cols || ny < 0 || ny >= rows || body.some((b) => b.x === nx && b.y === ny)) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }

              body.unshift({ x: nx, y: ny });
              if (nx === apple.x && ny === apple.y) {
                eaten++;
                api.addScore(120);
                api.sfx('score');
                if (api.isDocket && eaten >= goal) { api.win(); return; }
                placeApple();
              } else {
                body.pop();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#070b14';
            ctx.fillRect(0, 0, w, h);

            const boardSize = Math.min(w - 32, h - 146);
            const cell = boardSize / cols;
            const bx = (w - cols * cell) / 2;
            const by = 82;

            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, cols * cell, rows * cell);

            // Apple
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx + apple.x * cell + 2, by + apple.y * cell + 2, cell - 4, cell - 4);

            // Glowing Snake
            body.forEach((b, i) => {
              ctx.fillStyle = i === 0 ? '#fef08a' : '#22c55e';
              ctx.fillRect(bx + b.x * cell + 1, by + b.y * cell + 1, cell - 2, cell - 2);
            });

            drawGoalBadge(ctx, w, api.isDocket ? `APPLES ${eaten}/${goal}` : '[A] LEFT • [D] RIGHT TURN', '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. CITY SHIELD (MISSILE COMMAND)
       ---------------------------------------------------------------------- */
    {
      id: 'p16-missile-defend',
      title: 'CITY SHIELD',
      desc: 'Tap directly on incoming falling meteors (or steer your reticle) to blast them before they hit the skyline!',
      command: 'SAVE CITY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A/D + SPACE (OR TAP DIRECTLY ON INCOMING METEORS)',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let aimX = 0.5;
        let meteors = [{ x: 0.35 + api.rng() * 0.3, y: 0.18, vy: 0.25 * api.speed }];
        let blasts = [];
        let spawnT = 0.7;
        let saved = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) aimX -= 0.95 * dt;
            if (inp.right) aimX += 0.95 * dt;
            aimX = clamp(aimX, 0.1, 0.9);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.85 / api.speed;
              meteors.push({ x: 0.16 + api.rng() * 0.68, y: 0.16, vy: (0.24 + api.rng() * 0.08) * api.speed });
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const tx = inp.pointerJustDown ? inp.pointerX : aimX;
              const ty = inp.pointerJustDown ? inp.pointerY : 0.54;
              if (inp.pointerJustDown) aimX = tx;
              blasts.push({ x: tx, y: ty, life: 0.35 });
              api.sfx('slam');

              for (let i = meteors.length - 1; i >= 0; i--) {
                const m = meteors[i];
                if (Math.hypot((m.x - tx) * w, (m.y - ty) * h) < 46) {
                  meteors.splice(i, 1);
                  saved++;
                  api.addScore(110);
                  api.sfx('score');
                  if (api.isDocket && saved >= goal) api.win();
                }
              }
            }

            for (let i = blasts.length - 1; i >= 0; i--) {
              blasts[i].life -= dt;
              if (blasts[i].life <= 0) blasts.splice(i, 1);
            }

            for (const m of meteors) {
              m.y += m.vy * dt;
              if (m.y >= 0.78) {
                dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090717';
            ctx.fillRect(0, 0, w, h);

            // Neon Retro City Skyline at bottom
            ctx.fillStyle = '#312e81';
            for (let x = 20; x < w - 20; x += 48) {
              const bh = 28 + ((x * 13) % 30);
              ctx.fillRect(x, h - 68 - bh, 34, bh + 18);
            }
            ctx.fillStyle = '#818cf8';
            ctx.fillRect(0, h - 68, w, 4);

            // Falling Meteors + red smoke trails
            meteors.forEach((m) => {
              const mx = m.x * w;
              const my = m.y * h;
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(mx, 56); ctx.lineTo(mx, my); ctx.stroke();
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
            });

            // Expanding Interceptor Flak Blasts
            blasts.forEach((b) => {
              ctx.fillStyle = `rgba(250, 204, 21, ${b.life * 2})`;
              ctx.beginPath(); ctx.arc(b.x * w, b.y * h, 38 * (1 - b.life * 1.4), 0, Math.PI * 2); ctx.fill();
            });

            // Reticle
            const rx = aimX * w;
            const ry = h * 0.54;
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(rx, ry, 18, 0, Math.PI * 2); ctx.stroke();

            drawGoalBadge(ctx, w, api.isDocket ? `INTERCEPTS ${saved}/${goal}` : 'BLAST METEORS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. GEM DIGGER (DIG DUG)
       ---------------------------------------------------------------------- */
    {
      id: 'p16-dig-tunnel',
      title: 'GEM DIGGER',
      desc: 'Tunnel left and right underground grabbing sparkling cyan gems while dodging falling boulders!',
      command: 'DIG GEMS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO DIG GEMS & AVOID ROCKS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let px = 0.5;
        let items = [];
        let spawnT = 0.22;
        let gems = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) px -= 0.92 * dt;
            if (inp.right) px += 0.92 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.1, 0.9);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.52 / api.speed;
              const rock = api.rng() < 0.42;
              items.push({ x: 0.12 + api.rng() * 0.76, y: 58, vy: (185 + api.rng() * 55) * api.speed, rock });
            }

            const py = h - 88;
            for (let i = items.length - 1; i >= 0; i--) {
              const it = items[i];
              it.y += it.vy * dt;
              if (Math.abs(it.x * w - px * w) < 26 && Math.abs(it.y - py) < 24) {
                if (it.rock) {
                  dead = true; api.shake(); api.sfx('slam'); api.lose(); return;
                } else {
                  gems++;
                  items.splice(i, 1);
                  api.addScore(110);
                  api.sfx('score');
                  if (api.isDocket && gems >= goal) api.win();
                }
                continue;
              }
              if (it.y > h - 32) items.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Layered Dig-Dug underground dirt strata!
            const strata = ['#d97706', '#b45309', '#92400e', '#78350f'];
            strata.forEach((col, i) => {
              ctx.fillStyle = col;
              ctx.fillRect(0, i * (h / 4), w, h / 4 + 2);
            });

            // Dug tunnel stripe along bottom
            ctx.fillStyle = '#1c1917';
            ctx.fillRect(0, h - 114, w, 52);

            items.forEach((it) => {
              const ix = it.x * w;
              if (it.rock) {
                ctx.fillStyle = '#64748b';
                ctx.beginPath(); ctx.arc(ix, it.y, 17, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(ix - 8, it.y - 8, 8, 6);
              } else {
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.moveTo(ix, it.y - 14); ctx.lineTo(ix + 12, it.y);
                ctx.lineTo(ix, it.y + 14); ctx.lineTo(ix - 12, it.y);
                ctx.closePath(); ctx.fill();
              }
            });

            // Digger Hero with white helmet
            const x = px * w;
            const y = h - 88;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(x - 14, y - 16, 28, 30);
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(x - 10, y - 10, 20, 8);

            drawGoalBadge(ctx, w, api.isDocket ? `GEMS ${gems}/${goal}` : 'GRAB GEMS — DODGE ROCKS!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. CYBER PINBALL
       ---------------------------------------------------------------------- */
    {
      id: 'p16-pinball-flip',
      title: 'CYBER PINBALL',
      desc: 'Snap the neon flippers right as the chrome pinball drops into the chute to smash the top jackpot bumpers!',
      command: 'FLIP IT UP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN PINBALL ENTERS FLIPPER ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let bx = 0.5, by = 0.25;
        let vx = (api.rng() > 0.5 ? 1 : -1) * 0.28;
        let vy = 0.1;
        let flipAnim = 0;
        let saves = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            flipAnim = Math.max(0, flipAnim - dt * 5);

            vy += 1.25 * api.speed * dt;
            bx += vx * dt;
            by += vy * dt;

            if (bx < 0.16) { bx = 0.16; vx = Math.abs(vx); api.sfx('blip'); }
            if (bx > 0.84) { bx = 0.84; vx = -Math.abs(vx); api.sfx('blip'); }
            if (by < 0.2) { by = 0.2; vy = Math.abs(vy); api.addScore(40); api.sfx('blip'); }

            // Center glowing bumper bounce
            if (Math.hypot(bx - 0.5, by - 0.4) < 0.11) {
              vy = -Math.abs(vy) * 0.8;
              vx = (bx < 0.5 ? -0.42 : 0.42);
              api.addScore(80);
              api.sfx('score');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              flipAnim = 1;
              if (by >= 0.68 && by <= 0.86) {
                vy = -1.12 * Math.min(1.25, api.speed);
                vx = (api.rng() - 0.5) * 0.7;
                saves++;
                api.addScore(130);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && saves >= goal) api.win();
              } else {
                api.sfx('blip');
              }
            }

            if (by > 0.9) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#120d26';
            ctx.fillRect(0, 0, w, h);

            // Neon Cabinet Walls
            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 4;
            ctx.strokeRect(w * 0.12, 74, w * 0.76, h - 116);

            // Glowing Jackpot Bumper
            ctx.fillStyle = '#f43f5e';
            ctx.beginPath(); ctx.arc(w / 2, h * 0.4, 24, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.stroke();
            drawCenterText(ctx, '500', w / 2, h * 0.4 + 6, 'bold 12px "Silkscreen", monospace', '#ffffff');

            // Flipper Gate Zone
            const fy = h * 0.78;
            const lift = flipAnim > 0 ? -24 : 16;
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(w * 0.2, fy); ctx.lineTo(w * 0.45, fy + lift);
            ctx.moveTo(w * 0.8, fy); ctx.lineTo(w * 0.55, fy + lift);
            ctx.stroke();

            // Chrome Pinball
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(bx * w, by * h, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(bx * w - 3, by * h - 3, 3, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `FLIPS ${saves}/${goal}` : 'SNAP FLIPPERS AT CHUTE!', '#2dd4bf');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-16',
    num: 'P16',
    name: 'Retro Arcade Classics',
    accent: '#818cf8',
    games: GAMES
  });
})();
