/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 11: LEGEND OF ZELDA: HYRULE (10 GAMES)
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.85)';
    ctx.fillRect(w / 2 - 88, 52, 176, 22);
    ctx.strokeStyle = color || '#10b981';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#10b981';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. GUARDIAN PARRY
       ---------------------------------------------------------------------- */
    {
      id: 'p11-guardian-parry',
      title: 'GUARDIAN PARRY',
      desc: 'Hold your nerve as the Guardian laser locks on—tap shield the instant its eye flashes white!',
      command: 'PARRY LASER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR WHITE EYE FLASH • SPACE / TAP TO PARRY',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let phase = 'aim'; // 'aim' | 'flash' | 'reflected' | 'dead'
        let timer = 0.85 + api.rng() * 0.75;
        let windowT = (api.mode === 'turbo' ? 0.34 : 0.46) / Math.max(0.85, api.speed * 0.85);
        let parries = 0;

        function nextShot() {
          phase = 'aim';
          timer = 0.7 + api.rng() * 0.75;
          windowT = Math.max(0.24, windowT - 0.04);
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const act = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'reflected') {
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket && parries >= goal) api.win();
                else nextShot();
              }
              return;
            }

            if (phase === 'aim') {
              if (act) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'flash';
                timer = windowT;
                api.sfx('blip');
              }
            } else if (phase === 'flash') {
              if (act) {
                parries++;
                phase = 'reflected';
                timer = 0.65;
                api.addScore(200);
                api.sfx('slam');
                api.shake();
                return;
              }
              timer -= dt;
              if (timer <= 0) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f1d1a';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 72;
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Hero + Hylian Shield on left
            const hx = w * 0.22;
            api.drawAvatar(ctx, hx, floorY, 1.5, phase === 'reflected' ? 'celebrate' : 'squint');
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(hx + 16, floorY - 46, 12, 30);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(hx + 18, floorY - 38, 8, 8);

            // Ancient Stone Guardian on right
            const gx = w * 0.78;
            ctx.fillStyle = '#44403c';
            ctx.fillRect(gx - 34, floorY - 68, 68, 68);
            ctx.fillStyle = '#292524';
            ctx.fillRect(gx - 26, floorY - 82, 52, 22);
            // Glowing Guardian Eye
            ctx.fillStyle = phase === 'flash' ? '#ffffff' : (phase === 'reflected' ? '#38bdf8' : '#ef4444');
            ctx.beginPath(); ctx.arc(gx - 8, floorY - 64, phase === 'flash' ? 14 : 9, 0, Math.PI * 2); ctx.fill();

            // Red targeting sightline during aim
            if (phase === 'aim') {
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
              ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(gx - 14, floorY - 64); ctx.lineTo(hx + 22, floorY - 32); ctx.stroke();
            } else if (phase === 'flash') {
              // Massive blinding cyan/white flash ring!
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.arc(gx - 8, floorY - 64, 28, 0, Math.PI * 2); ctx.stroke();
              drawCenterText(ctx, 'PARRY NOW!!', w / 2, 114, 'bold 40px "Jersey 10", monospace', '#38bdf8');
            } else if (phase === 'reflected') {
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 10;
              ctx.beginPath(); ctx.moveTo(hx + 24, floorY - 34); ctx.lineTo(gx - 8, floorY - 64); ctx.stroke();
              drawCenterText(ctx, 'REFLECTED!!', w / 2, 114, 'bold 40px "Jersey 10", monospace', '#4ade80');
            }

            drawGoalBadge(ctx, w, `PARRIES ${parries}/${goal}`, '#10b981');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. MASTER SWORD PULL
       ---------------------------------------------------------------------- */
    {
      id: 'p11-sword-pull',
      title: 'MASTER SWORD PULL',
      desc: 'Mash rapidly to draw the legendary blade from the stone pedestal before your hearts run dry!',
      command: 'DRAW SWORD!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO PULL THE MASTER SWORD!',
      create(api) {
        let pull = 0; // 0..100
        let hearts = 100;
        let drawnT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (drawnT > 0) {
              drawnT -= dt;
              if (drawnT <= 0) {
                if (api.isDocket) api.win();
                else { pull = 0; hearts = 100; }
              }
              return;
            }

            pull = Math.max(0, pull - 12 * api.speed * dt);
            hearts -= (api.mode === 'turbo' ? 28 : 22) * api.speed * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              pull += (api.mode === 'turbo' ? 9.5 : 12);
              api.addScore(20);
              api.sfx('blip');
            }

            if (pull >= 100) {
              pull = 100;
              drawnT = 0.85;
              api.addScore(240);
              api.sfx('win');
              api.shake();
              return;
            }

            if (hearts <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            // Lost Woods sunbeam clearing
            ctx.fillStyle = '#062c22';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const pedY = h - 98;

            // Golden shaft of forest sunlight
            ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
            ctx.beginPath();
            ctx.moveTo(cx - 44, 0); ctx.lineTo(cx + 44, 0);
            ctx.lineTo(cx + 88, h); ctx.lineTo(cx - 88, h);
            ctx.closePath(); ctx.fill();

            // Master Sword rising from stone!
            const rise = (pull / 100) * 68;
            const sy = pedY - 36 - rise;
            ctx.fillStyle = '#e2e8f0'; // Silver blade
            ctx.fillRect(cx - 5, sy, 10, 74);
            ctx.fillStyle = '#3b82f6'; // Royal blue hilt wings
            ctx.fillRect(cx - 24, sy - 6, 48, 9);
            ctx.fillStyle = '#facc15'; // Triforce gem
            ctx.fillRect(cx - 4, sy - 5, 8, 7);
            ctx.fillStyle = '#1d4ed8'; // Grip
            ctx.fillRect(cx - 4, sy - 26, 8, 20);

            // Stone Pedestal
            ctx.fillStyle = '#64748b';
            ctx.fillRect(cx - 52, pedY, 104, 34);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(cx - 44, pedY - 8, 88, 10);

            // Heart Containers Row
            const filledHearts = Math.ceil((hearts / 100) * 5);
            for (let i = 0; i < 5; i++) {
              drawCenterText(ctx, '♥', cx - 64 + i * 32, 104, 'bold 24px monospace', i < filledHearts ? '#ef4444' : '#334155');
            }

            if (drawnT > 0) {
              drawCenterText(ctx, 'BLADE DRAWN!!', cx, 142, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }

            drawGoalBadge(ctx, w, `PULL: ${Math.floor(pull)}%`, '#10b981');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. POT SMASH FRENZY
       ---------------------------------------------------------------------- */
    {
      id: 'p11-pot-smash',
      title: 'POT SMASH FRENZY',
      desc: 'Spin-attack clay pottery rolling down 3 shrine lanes for Rupees—never smash red Bomb Flowers!',
      command: 'SMASH POTS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO ALIGN & SMASH CLAY POTS',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let lane = 1;
        let items = [];
        let spawnT = 0.2;
        let smashed = 0;
        let spinT = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            spinT = Math.max(0, spinT - dt * 5);
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.56 / api.speed;
              const bomb = api.rng() < 0.34;
              items.push({ lane: Math.floor(api.rng() * 3), y: 58, bomb });
            }

            const heroY = h - 88;
            for (let i = items.length - 1; i >= 0; i--) {
              const it = items[i];
              it.y += 215 * api.speed * dt;
              if (it.lane === lane && Math.abs(it.y - heroY) < 24) {
                if (it.bomb) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                } else {
                  smashed++;
                  spinT = 1;
                  items.splice(i, 1);
                  api.addScore(90);
                  api.sfx('score');
                  if (api.isDocket && smashed >= goal) api.win();
                }
                continue;
              }
              if (it.y > h - 38) items.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1c1917';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            items.forEach((it) => {
              const cx = it.lane * lw + lw / 2;
              if (it.bomb) {
                ctx.fillStyle = '#dc2626';
                ctx.beginPath(); ctx.arc(cx, it.y, 17, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#facc15';
                ctx.fillRect(cx - 2, it.y - 24, 4, 8);
              } else {
                ctx.fillStyle = '#b45309';
                ctx.beginPath(); ctx.arc(cx, it.y, 18, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#d97706';
                ctx.fillRect(cx - 10, it.y - 22, 20, 7);
              }
            });

            const px = lane * lw + lw / 2;
            const py = h - 80;
            if (spinT > 0) {
              ctx.strokeStyle = '#34d399';
              ctx.lineWidth = 5;
              ctx.beginPath(); ctx.arc(px, py - 18, 36, 0, Math.PI * 2); ctx.stroke();
            }
            api.drawAvatar(ctx, px, py + 12, 1.45, spinT > 0 ? 'celebrate' : 'squint');

            drawGoalBadge(ctx, w, api.isDocket ? `POTS ${smashed}/${goal}` : 'SMASH POTS — DODGE BOMBS!', '#10b981');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. RUPEE CATCH
       ---------------------------------------------------------------------- */
    {
      id: 'p11-rupee-catch',
      title: 'RUPEE CATCH',
      desc: 'Dash across Hyrule Field snagging falling Green & Gold Rupees while dodging dark Keese bats!',
      command: 'GRAB RUPEES!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO COLLECT RUPEES & DODGE BATS',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let px = 0.5;
        let drops = [];
        let spawnT = 0.2;
        let count = 0;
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
              spawnT = 0.48 / api.speed;
              const bat = api.rng() < 0.34;
              const gold = !bat && api.rng() < 0.3;
              drops.push({ x: 0.12 + api.rng() * 0.76, y: 54, vy: (175 + api.rng() * 65) * api.speed, bat, gold });
            }

            const heroY = h - 82;
            for (let i = drops.length - 1; i >= 0; i--) {
              const d = drops[i];
              d.y += d.vy * dt;
              if (Math.abs(d.x * w - px * w) < 28 && Math.abs(d.y - heroY) < 26) {
                if (d.bat) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                } else {
                  count++;
                  drops.splice(i, 1);
                  api.addScore(d.gold ? 200 : 80);
                  api.sfx('score');
                  if (api.isDocket && count >= goal) api.win();
                }
                continue;
              }
              if (d.y > h - 34) drops.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(0, 0, w, h * 0.65);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.65, w, h * 0.35);

            drops.forEach((d) => {
              const dx = d.x * w;
              if (d.bat) {
                ctx.fillStyle = '#1e1b4b';
                ctx.beginPath();
                ctx.moveTo(dx - 20, d.y); ctx.lineTo(dx, d.y - 12); ctx.lineTo(dx + 20, d.y);
                ctx.lineTo(dx + 8, d.y + 8); ctx.lineTo(dx - 8, d.y + 8);
                ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(dx - 3, d.y - 3, 6, 4);
              } else {
                // Hexagonal Rupee crystal
                ctx.fillStyle = d.gold ? '#facc15' : '#22c55e';
                ctx.beginPath();
                ctx.moveTo(dx, d.y - 16);
                ctx.lineTo(dx + 10, d.y - 7);
                ctx.lineTo(dx + 10, d.y + 7);
                ctx.lineTo(dx, d.y + 16);
                ctx.lineTo(dx - 10, d.y + 7);
                ctx.lineTo(dx - 10, d.y - 7);
                ctx.closePath(); ctx.fill();
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
              }
            });

            api.drawAvatar(ctx, px * w, h - 68, 1.5, 'calm');
            drawGoalBadge(ctx, w, api.isDocket ? `RUPEES ${count}/${goal}` : 'CATCH RUPEES!', '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. PARAGLIDER UPDRAFT
       ---------------------------------------------------------------------- */
    {
      id: 'p11-paraglider',
      title: 'PARAGLIDER UPDRAFT',
      desc: 'Hold to open your paraglider and soar between floating Sky Island pillars without crashing!',
      command: 'GLIDE THROUGH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO GLIDE UP • RELEASE TO DIVE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let py = 0.48;
        let vy = 0;
        let gates = [];
        let spawnT = 0.25;
        let cleared = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            const open = inp.action || inp.pointerDown;
            vy += (open ? -1.85 : 1.75) * dt;
            vy = clamp(vy, -0.78, 0.82);
            py += vy * dt;

            if (py < 0.14 || py > 0.86) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 1.05 / api.speed;
              gates.push({ x: w + 32, gapY: 0.34 + api.rng() * 0.32, gapH: api.mode === 'turbo' ? 0.24 : 0.3, cleared: false });
            }

            const hx = w * 0.26;
            for (let i = gates.length - 1; i >= 0; i--) {
              const g = gates[i];
              g.x -= 195 * api.speed * dt;
              if (!g.cleared && g.x < hx - 16) {
                g.cleared = true;
                cleared++;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && cleared >= goal) api.win();
              }
              if (Math.abs(g.x - hx) < 22) {
                if (py < g.gapY - g.gapH / 2 + 0.03 || py > g.gapY + g.gapH / 2 - 0.03) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                }
              }
              if (g.x < -40) gates.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Golden Sky Island atmosphere
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#0284c7');
            grad.addColorStop(1, '#7dd3fc');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Floating stone island columns
            gates.forEach((g) => {
              const topH = (g.gapY - g.gapH / 2) * h;
              const botY = (g.gapY + g.gapH / 2) * h;
              ctx.fillStyle = '#57534e';
              ctx.fillRect(g.x - 18, 0, 36, topH);
              ctx.fillRect(g.x - 18, botY, 36, h - botY);
              ctx.fillStyle = '#eab308';
              ctx.fillRect(g.x - 20, topH - 8, 40, 8);
              ctx.fillRect(g.x - 20, botY, 40, 8);
            });

            // Hero hanging under cloth Paraglider!
            const hx = w * 0.26;
            const hy = py * h;
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.moveTo(hx - 28, hy - 14);
            ctx.lineTo(hx, hy - 28);
            ctx.lineTo(hx + 28, hy - 14);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(hx - 8, hy - 12, 16, 20);

            drawGoalBadge(ctx, w, api.isDocket ? `ISLANDS ${cleared}/${goal}` : 'HOLD TO SOAR UP!', '#10b981');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. CUCCO STAMPEDE
       ---------------------------------------------------------------------- */
    {
      id: 'p11-cucco-dodge',
      title: 'CUCCO STAMPEDE',
      desc: 'You swung your sword at a village Cucco—dodge the enraged incoming chicken flock across 3 lanes!',
      command: 'DODGE CUCCOS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO DODGE THE CUCCO FLOCK',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let birds = [];
        let spawnT = 0.25;
        let waves = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.65 / api.speed;
              const safe = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== safe) birds.push({ lane: l, y: 54, counted: l === (safe + 1) % 3 });
              }
            }

            const py = h - 86;
            for (let i = birds.length - 1; i >= 0; i--) {
              const b = birds[i];
              b.y += 245 * api.speed * dt;
              if (b.lane === lane && Math.abs(b.y - py) < 22) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (b.counted && b.y > py + 24) {
                b.counted = false;
                waves++;
                api.addScore(95);
                api.sfx('score');
                if (api.isDocket && waves >= goal) api.win();
              }
              if (b.y > h) birds.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#3f6212';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(255,255,255,0.18)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            // Angry swooping white Cuccos!
            birds.forEach((b) => {
              const cx = b.lane * lw + lw / 2;
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(cx - 18, b.y - 12, 36, 22);
              ctx.fillStyle = '#ef4444'; // Red comb
              ctx.fillRect(cx - 6, b.y - 18, 12, 7);
              ctx.fillStyle = '#f59e0b'; // Beak
              ctx.fillRect(cx - 4, b.y + 4, 8, 6);
            });

            api.drawAvatar(ctx, lane * lw + lw / 2, h - 72, 1.45, 'squint');
            drawGoalBadge(ctx, w, api.isDocket ? `FLOCKS ${waves}/${goal}` : 'NEVER HIT A CUCCO!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. OCARINA MELODY
       ---------------------------------------------------------------------- */
    {
      id: 'p11-ocarina-notes',
      title: 'OCARINA MELODY',
      desc: 'Play the 3-note silent gold Ocarina staff from left to right to unlock the ancient shrine!',
      command: 'PLAY MELODY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP LEFT / MID / RIGHT NOTE)',
      create(api) {
        const notes = [
          { lbl: '◀ [A]', col: '#facc15', yOff: 22 },
          { lbl: '▲ [SPACE]', col: '#38bdf8', yOff: 0 },
          { lbl: '▶ [D]', col: '#4ade80', yOff: -20 }
        ];
        let song = [];
        let idx = 0;
        let dead = false;

        function nextSong() {
          const len = api.mode === 'turbo' ? 4 : 3;
          song = [];
          for (let i = 0; i < len; i++) song.push(Math.floor(api.rng() * 3));
          idx = 0;
        }
        nextSong();

        return {
          update(dt, inp) {
            if (dead) return;
            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed || inp.upJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === song[idx]) {
                idx++;
                api.addScore(75);
                api.sfx('score');
                if (idx >= song.length) {
                  api.addScore(140);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else nextSong();
                }
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Musical Staff lines
            const staffY = 140;
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 2;
            for (let i = -2; i <= 2; i++) {
              ctx.beginPath(); ctx.moveTo(24, staffY + i * 14); ctx.lineTo(w - 24, staffY + i * 14); ctx.stroke();
            }

            // Song notes across staff
            const stepW = (w - 84) / song.length;
            song.forEach((nIdx, i) => {
              const n = notes[nIdx];
              const nx = 42 + i * stepW + stepW / 2;
              const ny = staffY + n.yOff;
              const done = i < idx;
              const cur = i === idx;
              ctx.fillStyle = done ? '#10b981' : n.col;
              ctx.beginPath(); ctx.arc(nx, ny, cur ? 18 : 14, 0, Math.PI * 2); ctx.fill();
              if (cur) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); }
              drawCenterText(ctx, done ? '✓' : (nIdx === 0 ? '◀' : nIdx === 1 ? '▲' : '▶'), nx, ny + 6, 'bold 14px monospace', '#0f172a');
            });

            // 3 Ocarina Buttons at bottom
            const bw = (w - 44) / 3;
            notes.forEach((n, i) => {
              const bx = 12 + i * (bw + 10);
              const by = h - 130;
              ctx.fillStyle = n.col;
              ctx.fillRect(bx, by, bw, 56);
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 56);
              drawCenterText(ctx, n.lbl, bx + bw / 2, by + 34, 'bold 11px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, `NOTE ${idx + 1}/${song.length}`, '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. BOMB WALL BLAST
       ---------------------------------------------------------------------- */
    {
      id: 'p11-bomb-wall',
      title: 'BOMB WALL BLAST',
      desc: 'Lob a glowing blue Remote Bomb into the cracked stone dungeon wall to uncover a secret chest!',
      command: 'BLAST WALL!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO AIM • RELEASE TO THROW BOMB',
      create(api) {
        let charging = false;
        let power = 0;
        let targetX = 0.62 + api.rng() * 0.24;
        let bomb = null;
        let boomT = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (boomT > 0) {
              boomT -= dt;
              if (boomT <= 0) {
                targetX = 0.56 + api.rng() * 0.3;
                if (api.isDocket) api.win();
              }
              return;
            }
            if (bomb) {
              bomb.t += dt * 1.9;
              if (bomb.t >= 1) {
                const hit = Math.abs(bomb.tx - targetX) <= 0.11;
                bomb = null;
                if (hit) {
                  boomT = 0.7;
                  api.addScore(190);
                  api.sfx('slam');
                  api.shake();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (down) {
              charging = true;
              power = clamp(power + 0.92 * api.speed * dt, 0, 1.05);
            } else if (charging) {
              charging = false;
              bomb = { t: 0, tx: 0.26 + power * 0.68 };
              power = 0;
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1c1917';
            ctx.fillRect(0, 0, w, h);

            const floorY = h - 74;
            ctx.fillStyle = '#44403c';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Cracked Secret Dungeon Wall
            const tx = targetX * w;
            ctx.fillStyle = boomT > 0 ? '#facc15' : '#57534e';
            ctx.fillRect(tx - 28, floorY - 72, 56, 72);
            if (boomT <= 0) {
              ctx.strokeStyle = '#09090b';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(tx - 10, floorY - 56); ctx.lineTo(tx + 4, floorY - 36); ctx.lineTo(tx - 6, floorY - 14);
              ctx.stroke();
            } else {
              drawCenterText(ctx, 'SECRET!', tx, floorY - 32, 'bold 14px "Silkscreen", monospace', '#0f172a');
            }

            api.drawAvatar(ctx, w * 0.16, floorY, 1.5, boomT > 0 ? 'celebrate' : 'calm');

            // Charging arc preview
            if (charging) {
              const landX = (0.26 + power * 0.68) * w;
              ctx.strokeStyle = '#38bdf8';
              ctx.setLineDash([5, 5]);
              ctx.beginPath();
              ctx.moveTo(w * 0.18, floorY - 34);
              ctx.quadraticCurveTo((w * 0.18 + landX) / 2, floorY - 145, landX, floorY);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            // Flying Blue Remote Bomb
            if (bomb) {
              const sx = w * 0.18;
              const ex = bomb.tx * w;
              const bx = sx + (ex - sx) * bomb.t;
              const by = floorY - 34 * (1 - bomb.t) - Math.sin(bomb.t * Math.PI) * 110;
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
            }

            drawGoalBadge(ctx, w, 'LOB BOMB INTO CRACKS!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. ECHO BRIDGE (ECHOES OF WISDOM)
       ---------------------------------------------------------------------- */
    {
      id: 'p11-echo-bridge',
      title: 'ECHO BRIDGE',
      desc: 'Conjure glowing yellow Echo beds right under the walking Princess to bridge the dark rift!',
      command: 'CONJURE ECHO!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO SUMMON ECHO BLOCK OVER EACH GAP',
      create(api) {
        let px = 0.12;
        const gaps = [0.36, 0.66];
        const bridged = [false, false];
        let dead = false;

        function resetStage() {
          px = 0.12;
          bridged[0] = false;
          bridged[1] = false;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            px += (0.28 * api.speed) * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              let placed = false;
              gaps.forEach((g, idx) => {
                if (!bridged[idx] && Math.abs(px - g) < 0.17) {
                  bridged[idx] = true;
                  placed = true;
                  api.addScore(110);
                  api.sfx('score');
                }
              });
              if (!placed) api.sfx('blip');
            }

            // Check falling into unbridged rift
            for (let i = 0; i < gaps.length; i++) {
              if (!bridged[i] && Math.abs(px - gaps[i]) < 0.055) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            if (px >= 0.88) {
              api.addScore(160);
              api.sfx('win');
              if (api.isDocket) api.win();
              else resetStage();
            }
          },
          draw(ctx, w, h) {
            // Still World purple-teal rift backdrop
            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(0, 0, w, h);

            const floorY = h - 92;
            // Solid stone ledges with 2 open chasms
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, floorY, w * 0.27, 46);
            ctx.fillRect(w * 0.45, floorY, w * 0.12, 46);
            ctx.fillRect(w * 0.75, floorY, w * 0.25, 46);

            // Summoned Glowing Yellow Echo Blocks!
            gaps.forEach((g, idx) => {
              const gx = g * w;
              if (bridged[idx]) {
                ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
                ctx.fillRect(gx - w * 0.09, floorY, w * 0.18, 20);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(gx - w * 0.09, floorY, w * 0.18, 20);
              } else {
                ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(gx - w * 0.09, floorY, w * 0.18, 20);
                ctx.setLineDash([]);
              }
            });

            // Goal Triforce Portal right
            drawCenterText(ctx, '▲', w * 0.9, floorY - 18, 'bold 34px monospace', '#facc15');

            // Walking Princess Avatar
            api.drawAvatar(ctx, px * w, floorY, 1.45, 'patrol');
            drawGoalBadge(ctx, w, 'TAP TO PLACE ECHO BRIDGE!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. GANON TENNIS (DEAD MAN'S VOLLEY)
       ---------------------------------------------------------------------- */
    {
      id: 'p11-ganon-tennis',
      title: 'GANON TENNIS',
      desc: 'Swing your blade at the exact moment the speeding dark energy orb enters your volley ring!',
      command: 'VOLLEY BACK!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN ENERGY ORB ENTERS GREEN RING',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let orbX = 0.82;
        let dir = -1; // -1 = toward hero, +1 = toward Ganon
        let spd = 0.85 * api.speed;
        let volleys = 0;
        let swingT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            swingT = Math.max(0, swingT - dt * 5);
            orbX += dir * spd * dt;

            if (dir > 0 && orbX >= 0.82) {
              orbX = 0.82;
              dir = -1;
              spd = Math.min(1.85, spd + 0.14);
              api.sfx('blip');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              swingT = 1;
              if (dir < 0 && orbX >= 0.14 && orbX <= 0.36) {
                dir = 1;
                volleys++;
                api.addScore(130);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && volleys >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (dir < 0 && orbX < 0.1) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#180c24';
            ctx.fillRect(0, 0, w, h);

            const floorY = h - 72;
            ctx.fillStyle = '#312e81';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Hero Left + Dark Lord Right
            api.drawAvatar(ctx, w * 0.16, floorY, 1.55, swingT > 0 ? 'celebrate' : 'squint');
            api.drawProf(ctx, w * 0.84, floorY, 1.75, 'coldcall');

            // Green Sword Volley Sweet-Spot Ring
            const cy = floorY - 46;
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(w * 0.25, cy, 26, 0, Math.PI * 2); ctx.stroke();

            // Glowing Lightning Energy Orb
            const ox = orbX * w;
            ctx.fillStyle = dir < 0 ? '#facc15' : '#38bdf8';
            ctx.beginPath(); ctx.arc(ox, cy, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(ox, cy, 8, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `VOLLEYS ${volleys}/${goal}` : 'SWING IN GREEN RING!', '#10b981');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-11',
    num: 'P11',
    name: 'Legend of Zelda: Hyrule',
    accent: '#10b981',
    games: GAMES
  });
})();
