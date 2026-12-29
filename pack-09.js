/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 09: TCG & CARD CHAOS (10 GAMES)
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
    ctx.strokeStyle = color || '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#facc15';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. HEART OF CARDS
       ---------------------------------------------------------------------- */
    {
      id: 'p09-heart-of-cards',
      title: 'HEART OF CARDS',
      desc: 'Trust the deck and stop the shimmering aura right on the Gold Ace to pull a game-winning top-deck!',
      command: 'TOP-DECK ACE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN GOLD ACE FLASHES ON DECK',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        const cards = [
          { name: 'GOLD ACE', sub: 'EXODIA', ace: true, col: '#facc15' },
          { name: 'BRICK', sub: 'LV 1', ace: false, col: '#64748b' },
          { name: 'DEAD DRAW', sub: 'SPELL', ace: false, col: '#475569' },
          { name: 'VANILLA', sub: '500 ATK', ace: false, col: '#94a3b8' }
        ];
        let idx = 0;
        let cycleAcc = 0;
        let drawn = 0;
        let popT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (popT > 0) {
              popT -= dt;
              if (popT <= 0 && api.isDocket && drawn >= goal) api.win();
              return;
            }

            cycleAcc += (api.mode === 'turbo' ? 5.6 : 4.2) * api.speed * dt;
            if (cycleAcc >= 1) {
              cycleAcc -= 1;
              idx = (idx + 1) % cards.length;
              api.sfx('tick');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (cards[idx].ace) {
                drawn++;
                popT = 0.65;
                api.addScore(180);
                api.sfx('win');
                api.shake();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#140f24';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.54;
            const c = cards[idx];

            if (c.ace) {
              ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
              ctx.beginPath(); ctx.arc(cx, cy, 88, 0, Math.PI * 2); ctx.fill();
            }

            ctx.fillStyle = '#451a03';
            ctx.fillRect(cx - 46, cy - 58 + 10, 92, 128);

            const lift = popT > 0 ? 22 : 0;
            ctx.fillStyle = c.col;
            ctx.fillRect(cx - 46, cy - 64 - lift, 92, 128);
            ctx.strokeStyle = c.ace ? '#ffffff' : '#0f172a';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 46, cy - 64 - lift, 92, 128);

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - 36, cy - 42 - lift, 72, 62);
            drawCenterText(ctx, c.ace ? '★' : '?', cx, cy + 2 - lift, 'bold 40px "Jersey 10", monospace', c.ace ? '#facc15' : '#64748b');
            drawCenterText(ctx, c.name, cx, cy + 40 - lift, 'bold 11px "Silkscreen", monospace', '#0f172a');
            drawCenterText(ctx, c.sub, cx, cy + 54 - lift, 'bold 9px "Silkscreen", monospace', '#1e293b');

            drawGoalBadge(ctx, w, api.isDocket ? `PULLS ${drawn}/${goal}` : 'DRAW THE GOLD ACE!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. TRAP CARD SNAP
       ---------------------------------------------------------------------- */
    {
      id: 'p09-trap-card',
      title: 'TRAP CARD SNAP',
      desc: 'Wait for the charging enemy monster to step onto the purple Trap Zone, then spring your counter!',
      command: 'SPRING TRAP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN MONSTER STEPS IN PURPLE ZONE',
      create(api) {
        let mx = 0.08;
        let sprungT = 0;
        let traps = 0;
        let dead = false;

        function resetAttack() {
          mx = 0.08;
          sprungT = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (sprungT > 0) {
              sprungT -= dt;
              if (sprungT <= 0) {
                if (api.isDocket) api.win();
                else resetAttack();
              }
              return;
            }

            mx += (0.48 + traps * 0.05) * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (mx >= 0.56 && mx <= 0.8) {
                traps++;
                sprungT = 0.72;
                api.addScore(180);
                api.sfx('slam');
                api.shake();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }
            if (mx > 0.86) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f1221';
            ctx.fillRect(0, 0, w, h);

            const fieldY = h * 0.62;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, fieldY, w, h - fieldY);

            const zx = w * 0.56;
            const zw = w * 0.24;
            ctx.fillStyle = sprungT > 0 ? 'rgba(217, 70, 239, 0.55)' : 'rgba(168, 85, 247, 0.25)';
            ctx.fillRect(zx, fieldY - 72, zw, 72);
            ctx.strokeStyle = '#d946ef';
            ctx.lineWidth = 3;
            ctx.strokeRect(zx, fieldY - 72, zw, 72);

            const cardY = sprungT > 0 ? fieldY - 56 : fieldY + 8;
            ctx.fillStyle = sprungT > 0 ? '#c026d3' : '#78350f';
            ctx.fillRect(zx + zw / 2 - 22, cardY, 44, 54);
            ctx.strokeStyle = '#f5d0fe';
            ctx.strokeRect(zx + zw / 2 - 22, cardY, 44, 54);
            drawCenterText(ctx, sprungT > 0 ? 'TRAP' : 'SET', zx + zw / 2, cardY + 32, 'bold 10px "Silkscreen", monospace', '#ffffff');

            const ex = mx * w;
            ctx.fillStyle = sprungT > 0 ? '#64748b' : '#ef4444';
            ctx.fillRect(ex - 20, fieldY - 54, 40, 50);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(ex - 10, fieldY - 42, 6, 6);
            ctx.fillRect(ex + 4, fieldY - 42, 6, 6);
            drawCenterText(ctx, 'ATK 2500', ex, fieldY - 62, 'bold 9px "Silkscreen", monospace', '#fca5a5');

            if (sprungT > 0) {
              drawCenterText(ctx, 'ACTIVATED!!', w / 2, 118, 'bold 40px "Jersey 10", monospace', '#e879f9');
            }
            drawGoalBadge(ctx, w, 'WAIT FOR PURPLE ZONE!', '#d946ef');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. FOIL PACK RIP
       ---------------------------------------------------------------------- */
    {
      id: 'p09-pack-rip',
      title: 'FOIL PACK RIP',
      desc: 'Rip open the metallic booster pack before time expires to reveal the holographic chase card!',
      command: 'RIP THE PACK!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP (OR DRAG RIGHT) TO TEAR OPEN PACK',
      create(api) {
        let tear = 0;
        let revealT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (revealT > 0) {
              revealT -= dt;
              if (revealT <= 0) {
                if (api.isDocket) api.win();
                else tear = 0;
              }
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              tear += (api.mode === 'turbo' ? 11.5 : 14);
              api.addScore(25);
              api.sfx('blip');
            }
            if (inp.dragDeltaX > 2) {
              tear += inp.dragDeltaX * 0.25;
              api.addScore(10);
            }

            if (tear >= 100) {
              tear = 100;
              revealT = 0.85;
              api.addScore(200);
              api.sfx('win');
              api.shake();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.56;

            if (revealT > 0) {
              const rise = (0.85 - revealT) * 70;
              const grad = ctx.createLinearGradient(cx - 46, cy - 86 - rise, cx + 46, cy + 40 - rise);
              grad.addColorStop(0, '#facc15');
              grad.addColorStop(0.5, '#38bdf8');
              grad.addColorStop(1, '#f472b6');
              ctx.fillStyle = grad;
              ctx.fillRect(cx - 46, cy - 86 - rise, 92, 126);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3;
              ctx.strokeRect(cx - 46, cy - 86 - rise, 92, 126);
              drawCenterText(ctx, 'HOLO', cx, cy - 28 - rise, 'bold 28px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, '1ST ED.', cx, cy - 4 - rise, 'bold 11px "Silkscreen", monospace', '#0f172a');
            }

            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(cx - 56, cy - 52, 112, 124);
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 56, cy - 52, 112, 124);
            drawCenterText(ctx, 'BOOSTER', cx, cy + 4, 'bold 24px "Jersey 10", monospace', '#facc15');
            drawCenterText(ctx, '10 CARDS', cx, cy + 26, 'bold 10px "Silkscreen", monospace', '#ffffff');

            const tearPx = (tear / 100) * 112;
            ctx.fillStyle = '#eab308';
            ctx.fillRect(cx - 56 + tearPx, cy - 66, Math.max(0, 112 - tearPx), 14);

            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.2, h - 66, w * 0.6, 12);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(w * 0.2, h - 66, w * 0.6 * (tear / 100), 12);

            drawGoalBadge(ctx, w, revealT > 0 ? 'SECRET RARE PULL!!' : `RIP PACK: ${Math.floor(tear)}%`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. LP DEFENDER
       ---------------------------------------------------------------------- */
    {
      id: 'p09-lp-defender',
      title: 'LP DEFENDER',
      desc: 'Slide your duel shield across 3 monster zones to block direct attacks and protect your 8000 LP!',
      command: 'BLOCK ATTACK!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO BLOCK INCOMING ATTACKS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let attacks = [];
        let spawnT = 0.2;
        let blocks = 0;
        let lp = 8000;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.72 / api.speed);
              attacks.push({ lane: Math.floor(api.rng() * 3), y: 66 });
            }

            const shieldY = h - 94;
            for (let i = attacks.length - 1; i >= 0; i--) {
              const a = attacks[i];
              a.y += 225 * api.speed * dt;
              if (a.y >= shieldY - 14) {
                if (a.lane === lane) {
                  blocks++;
                  api.addScore(110);
                  api.sfx('slam');
                  attacks.splice(i, 1);
                  if (api.isDocket && blocks >= goal) api.win();
                } else {
                  lp -= 4000;
                  api.shake();
                  api.sfx('fail');
                  attacks.splice(i, 1);
                  if (lp <= 0 || api.isDocket) {
                    dead = true;
                    api.lose();
                    return;
                  }
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1020';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(250, 204, 21, 0.18)';
              ctx.strokeRect(i * lw + 6, 76, lw - 12, h - 140);
            }

            attacks.forEach((a) => {
              const ax = a.lane * lw + lw / 2;
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.arc(ax, a.y, 16, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(ax, a.y, 7, 0, Math.PI * 2); ctx.fill();
            });

            const sx = lane * lw + lw / 2;
            const sy = h - 94;
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(sx - 34, sy - 14, 68, 28);
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 2;
            ctx.strokeRect(sx - 34, sy - 14, 68, 28);
            drawCenterText(ctx, 'DEF 3000', sx, sy + 4, 'bold 9px "Silkscreen", monospace', '#ffffff');

            drawGoalBadge(ctx, w, api.isDocket ? `BLOCKS ${blocks}/${goal}` : `LP: ${lp}`, lp <= 4000 ? '#ef4444' : '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. FUSION SUMMON
       ---------------------------------------------------------------------- */
    {
      id: 'p09-fusion-summon',
      title: 'FUSION SUMMON',
      desc: 'Select the two matching materials from your hand to Polymerize an Ultimate Fusion Monster!',
      command: 'FUSE CARDS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP) FOR THE 2 MATCHING MATERIALS',
      create(api) {
        const types = [
          { name: 'DRAGON', col: '#38bdf8' },
          { name: 'KNIGHT', col: '#facc15' },
          { name: 'MAGE', col: '#a855f7' }
        ];
        let recipe = [0, 1];
        let hand = [0, 1, 2];
        let step = 0;
        let fusions = 0;
        let dead = false;

        function nextFusion() {
          const a = Math.floor(api.rng() * 3);
          const b = (a + 1 + Math.floor(api.rng() * 2)) % 3;
          recipe = [a, b];
          hand = [0, 1, 2];
          for (let i = 2; i > 0; i--) {
            const j = Math.floor(api.rng() * (i + 1));
            const tmp = hand[i]; hand[i] = hand[j]; hand[j] = tmp;
          }
          step = 0;
        }
        nextFusion();

        return {
          update(dt, inp) {
            if (dead) return;
            let slot = -1;
            if (inp.pointerJustDown) slot = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) slot = 0;
            else if (inp.actionJustPressed) slot = 1;
            else if (inp.rightJustPressed) slot = 2;

            if (slot >= 0) {
              if (hand[slot] === recipe[step]) {
                step++;
                api.addScore(90);
                api.sfx('blip');
                if (step >= 2) {
                  fusions++;
                  api.addScore(150);
                  api.sfx('win');
                  api.shake();
                  if (api.isDocket) api.win();
                  else nextFusion();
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
            ctx.fillStyle = '#1b0f2e';
            ctx.fillRect(0, 0, w, h);

            const cy = 132;
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(w / 2, cy, 40, 0, Math.PI * 2); ctx.stroke();

            [0, 1].forEach((idx) => {
              const rx = w / 2 + (idx === 0 ? -74 : 74);
              const t = types[recipe[idx]];
              const done = idx < step;
              ctx.fillStyle = done ? '#22c55e' : t.col;
              ctx.fillRect(rx - 38, cy - 26, 76, 52);
              ctx.strokeStyle = idx === step ? '#ffffff' : '#0f172a';
              ctx.lineWidth = idx === step ? 3 : 2;
              ctx.strokeRect(rx - 38, cy - 26, 76, 52);
              drawCenterText(ctx, done ? 'FUSED!' : t.name, rx, cy + 5, 'bold 11px "Silkscreen", monospace', '#0f172a');
            });
            drawCenterText(ctx, '+', w / 2, cy + 10, 'bold 30px "Jersey 10", monospace', '#facc15');

            const cw = (w - 44) / 3;
            const keys = ['[A]', '[SPACE]', '[D]'];
            hand.forEach((typeIdx, i) => {
              const t = types[typeIdx];
              const x = 12 + i * (cw + 10);
              const y = h - 134;
              ctx.fillStyle = t.col;
              ctx.fillRect(x, y, cw, 64);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2;
              ctx.strokeRect(x, y, cw, 64);
              drawCenterText(ctx, t.name, x + cw / 2, y + 28, 'bold 17px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, keys[i], x + cw / 2, y + 50, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, `STEP ${step + 1}/2: PICK ${types[recipe[Math.min(1, step)]].name}`, '#c084fc');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. TYPE ADVANTAGE (POKÉMON TCG COUNTER)
       ---------------------------------------------------------------------- */
    {
      id: 'p09-type-matchup',
      title: 'TYPE ADVANTAGE',
      desc: 'Counter the enemy card’s elemental weakness—Water beats Fire, Grass beats Water, Fire beats Grass!',
      command: 'SUPER EFFECTIVE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A = FIRE • SPACE = WATER • D = GRASS (OR TAP CARD)',
      create(api) {
        const elems = [
          { name: 'FIRE', col: '#ef4444', beats: 2 },
          { name: 'WATER', col: '#38bdf8', beats: 0 },
          { name: 'GRASS', col: '#22c55e', beats: 1 }
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let enemy = Math.floor(api.rng() * 3);
        let wins = 0;
        let timer = 2.6;
        let dead = false;

        function nextFoe() {
          enemy = Math.floor(api.rng() * 3);
          timer = Math.max(1.2, (2.6 - wins * 0.14) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (elems[pick].beats === enemy) {
                wins++;
                api.addScore(120);
                api.sfx('score');
                if (api.isDocket && wins >= goal) api.win();
                else nextFoe();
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

            const foe = elems[enemy];
            ctx.fillStyle = foe.col;
            ctx.fillRect(w / 2 - 54, 86, 108, 92);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - 54, 86, 108, 92);
            drawCenterText(ctx, 'ENEMY', w / 2, 106, 'bold 10px "Silkscreen", monospace', '#0f172a');
            drawCenterText(ctx, foe.name, w / 2, 148, 'bold 34px "Jersey 10", monospace', '#ffffff');

            const cw = (w - 44) / 3;
            const keys = ['[A]', '[SPACE]', '[D]'];
            elems.forEach((el, i) => {
              const x = 12 + i * (cw + 10);
              const y = h - 134;
              ctx.fillStyle = el.col;
              ctx.fillRect(x, y, cw, 64);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2;
              ctx.strokeRect(x, y, cw, 64);
              drawCenterText(ctx, el.name, x + cw / 2, y + 30, 'bold 20px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, keys[i], x + cw / 2, y + 52, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, api.isDocket ? `KO ${wins}/${goal}` : 'HIT WEAKNESS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. MANA TAP RUSH (FIXED: DYNAMIC RIGHT-EDGE SPAWN + RING CUE)
       ---------------------------------------------------------------------- */
    {
      id: 'p09-mana-tap',
      title: 'MANA TAP RUSH',
      desc: 'Tap glowing blue Mana Crystals as they scroll into the casting ring—let red Burn curses pass right by!',
      command: 'TAP MANA!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN BLUE MANA CROSSES CENTER RING',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let orbs = [];
        let inited = false;
        let spawnT = 0;
        let tapped = 0;
        let ringFlash = 0;
        let popups = [];
        let dead = false;

        function ensureInit(w) {
          if (inited) return;
          inited = true;
          // Spawn first blue mana orb cleanly off the right edge for fair reaction time
          orbs.push({ x: w + 32, good: true });
          spawnT = 0.85 / api.speed;
        }

        return {
          update(dt, inp, w, h) {
            ensureInit(w);
            if (dead) return;
            ringFlash = Math.max(0, ringFlash - dt * 4);

            for (let i = popups.length - 1; i >= 0; i--) {
              popups[i].y -= 36 * dt;
              popups[i].life -= dt;
              if (popups[i].life <= 0) popups.splice(i, 1);
            }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.82 / api.speed);
              const good = api.isDocket && tapped === 0 ? true : api.rng() < 0.7;
              orbs.push({ x: w + 30, good });
            }

            const cx = w / 2;
            const speed = 215 * api.speed;
            for (let i = orbs.length - 1; i >= 0; i--) {
              orbs[i].x -= speed * dt;
              if (orbs[i].x < -30) {
                if (orbs[i].good && !api.isDocket) {
                  dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
                }
                if (!orbs[i].good) api.addScore(25);
                orbs.splice(i, 1);
              }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              let bestIdx = -1;
              let bestDist = Infinity;
              for (let i = 0; i < orbs.length; i++) {
                const d = Math.abs(orbs[i].x - cx);
                if (d < bestDist) { bestDist = d; bestIdx = i; }
              }

              if (bestIdx >= 0 && bestDist <= 46) {
                if (orbs[bestIdx].good) {
                  tapped++;
                  ringFlash = 1;
                  orbs.splice(bestIdx, 1);
                  popups.push({ x: cx, y: h * 0.44, txt: '+MANA!', life: 0.5 });
                  api.addScore(110);
                  api.sfx('score');
                  if (api.isDocket && tapped >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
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
            ensureInit(w);
            ctx.fillStyle = '#0c1624';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.52;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, cy - 28, w, 56);

            // Detect if a blue orb is currently inside the casting sweet spot
            const blueReady = orbs.some((o) => o.good && Math.abs(o.x - cx) <= 46);

            // Casting ring
            ctx.fillStyle = ringFlash > 0 ? 'rgba(74, 222, 128, 0.32)' : (blueReady ? 'rgba(56, 189, 248, 0.24)' : 'transparent');
            ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = ringFlash > 0 ? '#4ade80' : (blueReady ? '#fef08a' : '#38bdf8');
            ctx.lineWidth = blueReady ? 5 : 4;
            ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.stroke();

            orbs.forEach((o) => {
              ctx.fillStyle = o.good ? '#38bdf8' : '#ef4444';
              ctx.beginPath(); ctx.arc(o.x, cy, 18, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2;
              ctx.stroke();
              drawCenterText(ctx, o.good ? '◆' : 'X', o.x, cy + 7, 'bold 18px monospace', '#ffffff');
            });

            popups.forEach((p) => {
              drawCenterText(ctx, p.txt, p.x, p.y, 'bold 20px "Jersey 10", monospace', '#4ade80');
            });

            drawGoalBadge(
              ctx,
              w,
              api.isDocket ? `MANA ${tapped}/${goal}` : (blueReady ? 'TAP NOW!!' : 'TAP BLUE MANA IN RING!'),
              blueReady ? '#fef08a' : '#38bdf8'
            );
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. SLEEVE SHUFFLE
       ---------------------------------------------------------------------- */
    {
      id: 'p09-sleeve-shuffle',
      title: 'SLEEVE SHUFFLE',
      desc: 'Keep your eyes glued to the Gold Holo card through rapid table swaps, then pick its sleeve!',
      command: 'TRACK THE GOLD!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WATCH SWAPS • PRESS A / SPACE / D (OR TAP SLEEVE)',
      create(api) {
        let phase = 'peek';
        let slots = [0, 1, 2];
        let timer = 0.65;
        let swapsLeft = api.mode === 'turbo' ? 4 : 3;
        let swapPair = null;
        let swapProg = 0;

        function startSwap() {
          const a = Math.floor(api.rng() * 3);
          const b = (a + 1 + Math.floor(api.rng() * 2)) % 3;
          swapPair = [a, b];
          swapProg = 0;
        }

        function resetRound() {
          phase = 'peek';
          slots = [0, 1, 2];
          timer = 0.65;
          swapsLeft = api.mode === 'turbo' ? 4 : 3;
          swapPair = null;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'peek') {
              timer -= dt;
              if (timer <= 0) {
                phase = 'swap';
                startSwap();
              }
            } else if (phase === 'swap') {
              swapProg += (2.8 * api.speed) * dt;
              if (swapProg >= 1) {
                const [a, b] = swapPair;
                const tmp = slots[a]; slots[a] = slots[b]; slots[b] = tmp;
                swapsLeft--;
                api.sfx('blip');
                if (swapsLeft <= 0) {
                  phase = 'pick';
                  swapPair = null;
                } else {
                  startSwap();
                }
              }
            } else if (phase === 'pick') {
              let chosen = -1;
              if (inp.pointerJustDown) chosen = clamp(Math.floor(inp.pointerX * 3), 0, 2);
              else if (inp.leftJustPressed) chosen = 0;
              else if (inp.actionJustPressed) chosen = 1;
              else if (inp.rightJustPressed) chosen = 2;

              if (chosen >= 0) {
                if (slots[chosen] === 0) {
                  api.addScore(180);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else resetRound();
                } else {
                  phase = 'dead';
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f2620';
            ctx.fillRect(0, 0, w, h);

            const colW = w / 3;
            const cy = h * 0.54;
            const keys = ['[A]', '[SPACE]', '[D]'];

            slots.forEach((cardId, posIdx) => {
              let cx = posIdx * colW + colW / 2;
              let oy = 0;
              if (phase === 'swap' && swapPair) {
                if (posIdx === swapPair[0]) {
                  const tx = swapPair[1] * colW + colW / 2;
                  cx = cx + (tx - cx) * swapProg;
                  oy = -Math.sin(swapProg * Math.PI) * 28;
                } else if (posIdx === swapPair[1]) {
                  const tx = swapPair[0] * colW + colW / 2;
                  cx = cx + (tx - cx) * swapProg;
                  oy = Math.sin(swapProg * Math.PI) * 28;
                }
              }

              const showGold = phase === 'peek' && cardId === 0;
              ctx.fillStyle = showGold ? '#facc15' : '#1e3a8a';
              ctx.fillRect(cx - 34, cy - 48 + oy, 68, 96);
              ctx.strokeStyle = showGold ? '#ffffff' : '#93c5fd';
              ctx.lineWidth = 3;
              ctx.strokeRect(cx - 34, cy - 48 + oy, 68, 96);
              drawCenterText(ctx, showGold ? '★' : 'TCG', cx, cy + 8 + oy, showGold ? 'bold 34px "Jersey 10", monospace' : 'bold 14px "Silkscreen", monospace', showGold ? '#0f172a' : '#93c5fd');

              if (phase === 'pick') {
                drawCenterText(ctx, keys[posIdx], posIdx * colW + colW / 2, h - 56, 'bold 11px "Silkscreen", monospace', '#fef08a');
              }
            });

            const txt = phase === 'peek' ? 'SPOT THE GOLD ★!' : (phase === 'swap' ? 'SHUFFLING...' : 'PICK THE GOLD SLEEVE!');
            drawGoalBadge(ctx, w, txt, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. TRIBUTE SUMMON
       ---------------------------------------------------------------------- */
    {
      id: 'p09-tribute-summon',
      title: 'TRIBUTE SUMMON',
      desc: 'Sacrifice both field tokens ([A] then [D]), then slam [SPACE] to summon your 3000 ATK Dragon!',
      command: 'SUMMON DRAGON!',
      mobileControl: 'tap-zones',
      controlsHint: '1) A / LEFT • 2) D / RIGHT • 3) SPACE / TAP TO SUMMON!',
      create(api) {
        let step = 0;
        let summonedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (summonedT > 0) {
              summonedT -= dt;
              if (summonedT <= 0) {
                step = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            if (step === 0 && (inp.leftJustPressed || inp.pointerJustDown && inp.pointerX < 0.5)) {
              step = 1;
              api.addScore(60);
              api.sfx('blip');
            } else if (step === 1 && (inp.rightJustPressed || inp.pointerJustDown && inp.pointerX >= 0.5)) {
              step = 2;
              api.addScore(60);
              api.sfx('blip');
            } else if (step === 2 && (inp.actionJustPressed || inp.pointerJustDown)) {
              step = 3;
              summonedT = 0.8;
              api.addScore(180);
              api.sfx('slam');
              api.shake();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            if (summonedT > 0) {
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(w / 2 - 58, 92, 116, 152);
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 4;
              ctx.strokeRect(w / 2 - 58, 92, 116, 152);
              drawCenterText(ctx, 'BLUE DRAGON', w / 2, 134, 'bold 20px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, 'ATK 3000', w / 2, 186, 'bold 26px "Jersey 10", monospace', '#ffffff');
              drawCenterText(ctx, 'SUMMONED!!', w / 2, 224, 'bold 12px "Silkscreen", monospace', '#fef08a');
            } else {
              const y = h * 0.52;
              const lDone = step >= 1;
              const rDone = step >= 2;

              ctx.fillStyle = lDone ? '#334155' : (step === 0 ? '#facc15' : '#64748b');
              ctx.fillRect(w * 0.25 - 38, y - 42, 76, 84);
              drawCenterText(ctx, lDone ? 'OFFERED' : '[A] TRIBUTE', w * 0.25, y + 6, 'bold 10px "Silkscreen", monospace', '#0f172a');

              ctx.fillStyle = rDone ? '#334155' : (step === 1 ? '#facc15' : '#64748b');
              ctx.fillRect(w * 0.75 - 38, y - 42, 76, 84);
              drawCenterText(ctx, rDone ? 'OFFERED' : '[D] TRIBUTE', w * 0.75, y + 6, 'bold 10px "Silkscreen", monospace', '#0f172a');

              if (step === 2) {
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(w / 2 - 76, h - 118, 152, 42);
                drawCenterText(ctx, '[SPACE] SUMMON!', w / 2, h - 91, 'bold 14px "Silkscreen", monospace', '#052e16');
              }
            }

            const labels = ['1) PRESS [A] TRIBUTE', '2) PRESS [D] TRIBUTE', '3) SLAM [SPACE] SUMMON!', '3000 ATK SUMMONED!'];
            drawGoalBadge(ctx, w, labels[step], step === 2 ? '#22c55e' : '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. PSA 10 GRADE
       ---------------------------------------------------------------------- */
    {
      id: 'p09-psa-grade',
      title: 'PSA 10 GRADE',
      desc: 'Slide the vintage holo card dead-center inside the crystal grading slab for a Gem Mint 10!',
      command: 'GEM MINT 10!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CARD CENTERS INSIDE RED SLAB',
      create(api) {
        let cx = 0.16;
        let dir = 1;
        let slabbedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (slabbedT > 0) {
              slabbedT -= dt;
              if (slabbedT <= 0) {
                cx = 0.16;
                if (api.isDocket) api.win();
              }
              return;
            }

            cx += dir * (0.85 * api.speed) * dt;
            if (cx < 0.16) { cx = 0.16; dir = 1; }
            if (cx > 0.84) { cx = 0.84; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (Math.abs(cx - 0.5) <= (api.mode === 'turbo' ? 0.065 : 0.095)) {
                cx = 0.5;
                slabbedT = 0.75;
                api.addScore(220);
                api.sfx('win');
                api.shake();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);

            const sx = w / 2;
            const sy = h * 0.54;

            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 4;
            ctx.strokeRect(sx - 56, sy - 86, 112, 168);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(sx - 52, sy - 82, 104, 26);
            drawCenterText(ctx, slabbedT > 0 ? 'GEM MT 10' : 'GRADE SLAB', sx, sy - 64, 'bold 11px "Silkscreen", monospace', '#ffffff');

            const cardX = cx * w;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(cardX - 44, sy - 48, 88, 122);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(cardX - 36, sy - 38, 72, 64);
            drawCenterText(ctx, 'CHAR', cardX, sy + 2, 'bold 24px "Jersey 10", monospace', '#fef08a');
            drawCenterText(ctx, 'HP 120', cardX, sy + 52, 'bold 10px "Silkscreen", monospace', '#0f172a');

            drawGoalBadge(ctx, w, slabbedT > 0 ? 'GEM MINT 10!!' : 'CENTER THE CARD!', slabbedT > 0 ? '#4ade80' : '#ef4444');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-09',
    num: 'P09',
    name: 'TCG & Card Chaos',
    accent: '#facc15',
    games: GAMES
  });
})();
