/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 07: NINTENDO MICROGAMES (10 GAMES)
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.84)';
    ctx.fillRect(w / 2 - 86, 52, 172, 22);
    ctx.strokeStyle = color || '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 86, 52, 172, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#ef4444';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. EXCELLENT THROW (POKÉMON CAPTURE RING)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-go-plus-catch',
      title: 'EXCELLENT THROW',
      desc: 'Toss your capture ball the instant the shrinking circle hits the inner green Excellent ring!',
      command: 'CATCH IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN RING SHRINKS INTO GREEN ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let ring = 1.0; // shrinks 1.0 -> 0.15
        let throwAnim = null;
        let catches = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (throwAnim) {
              throwAnim.t += dt * 2.5;
              if (throwAnim.t >= 1) {
                const ok = throwAnim.good;
                throwAnim = null;
                ring = 1.0;
                if (ok) {
                  catches++;
                  api.addScore(180);
                  api.sfx('win');
                  if (api.isDocket && catches >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
              return;
            }

            ring -= 0.72 * api.speed * dt;
            if (ring < 0.12) ring = 1.0;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const good = ring >= 0.16 && ring <= (api.mode === 'turbo' ? 0.42 : 0.48);
              throwAnim = { t: 0, good };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Grassy Kanto route backdrop
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(0, 0, w, h * 0.56);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.56, w, h * 0.44);

            const cx = w / 2;
            const cy = h * 0.45;

            // Cute pixel fire-lizard creature
            const bob = Math.sin(performance.now() * 0.008) * 5;
            ctx.fillStyle = '#f97316';
            ctx.fillRect(cx - 22, cy - 22 + bob, 44, 44);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(cx - 12, cy + 2 + bob, 24, 18);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - 12, cy - 10 + bob, 6, 8);
            ctx.fillRect(cx + 6, cy - 10 + bob, 6, 8);
            // Tail flame
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(cx + 22, cy - 16 + bob, 10, 14);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(cx + 24, cy - 14 + bob, 6, 8);

            // Outer white circle + inner Excellent target ring
            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();

            ctx.strokeStyle = 'rgba(34, 197, 94, 0.42)';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();

            // Active shrinking colored ring
            const rr = 10 + ring * 46;
            const inSweet = ring <= (api.mode === 'turbo' ? 0.42 : 0.48);
            ctx.strokeStyle = inSweet ? '#22c55e' : '#facc15';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();

            // Red/White Capture Ball
            const by = throwAnim ? (h - 74) + (cy - (h - 74)) * throwAnim.t - Math.sin(throwAnim.t * Math.PI) * 55 : (h - 74);
            const br = throwAnim ? 16 - throwAnim.t * 4 : 16;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(cx, by, br, Math.PI, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, by, br, 0, Math.PI); ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - br, by - 2, br * 2, 4);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, by, 4, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `CAUGHT ${catches}/${goal}` : (inSweet ? 'EXCELLENT — THROW!' : 'WAIT FOR GREEN RING'), inSweet ? '#22c55e' : '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. SILENT BEAT TAP (RHYTHM HEAVEN VISUAL MARCH)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-rhythm-beat',
      title: 'SILENT BEAT TAP',
      desc: 'Follow the silent visual 1-2-3 bounce rhythm and snap the 4th beat right on the gold star!',
      command: 'HIT BEAT 4!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP ON BEAT 4 (GOLD STAR)!',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let beatPos = 0; // 0 -> 4.0 continuous beat counter
        let bpm = (api.mode === 'turbo' ? 148 : 122) * Math.max(0.9, api.speed * 0.88);
        let hits = 0;
        let tappedThisBar = false;
        let flash = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            flash = Math.max(0, flash - dt * 4);
            const prevBeat = Math.floor(beatPos);
            beatPos += (bpm / 60) * dt;
            const curBeat = Math.floor(beatPos);

            if (curBeat > prevBeat && curBeat < 3) {
              api.sfx('tick');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (!tappedThisBar && Math.abs(beatPos - 3.0) <= 0.34) {
                tappedThisBar = true;
                hits++;
                flash = 1;
                api.addScore(180);
                api.sfx('win');
                if (api.isDocket && hits >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            if (beatPos >= 3.45) {
              if (!tappedThisBar) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              beatPos = 0;
              tappedThisBar = false;
              bpm = Math.min(185, bpm + 8);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(0, 0, w, h);

            // Stage floor
            const floorY = h - 90;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(0, floorY, w, h - floorY);

            // 4 Rhythm Heaven beat markers across screen
            const padX = w * 0.14;
            const span = w * 0.72;
            const step = span / 3;

            for (let i = 0; i < 4; i++) {
              const bx = padX + i * step;
              const active = Math.abs(beatPos - i) < 0.25;
              const isTarget = i === 3;

              ctx.fillStyle = isTarget ? (active ? '#22c55e' : '#f59e0b') : (active ? '#ef4444' : '#cbd5e1');
              ctx.beginPath(); ctx.arc(bx, floorY - 36, isTarget ? 24 : 18, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#1c1917';
              ctx.lineWidth = 3;
              ctx.stroke();

              drawCenterText(ctx, isTarget ? '★' : String(i + 1), bx, floorY - 29, 'bold 20px "Jersey 10", monospace', '#1c1917');
            }

            // Bouncing music-note runner hopping from 1 -> 2 -> 3 -> 4!
            const clampedB = clamp(beatPos, 0, 3.2);
            const rx = padX + clampedB * step;
            const hop = Math.abs(Math.sin(clampedB * Math.PI)) * 46;
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(rx, floorY - 76 - hop, 14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(rx, floorY - 76 - hop, 9, 0, Math.PI * 2); ctx.fill();

            if (flash > 0) {
              drawCenterText(ctx, 'SUPERB!!', w / 2, 118, 'bold 42px "Jersey 10", monospace', '#15803d');
            }

            drawGoalBadge(ctx, w, api.isDocket ? `BEATS ${hits}/${goal}` : '1 • 2 • 3 • TAP ON ★!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. TURF WAR PAINT (SPLATOON INK COVERAGE)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-splat-turf',
      title: 'TURF WAR PAINT',
      desc: 'Sweep your ink roller across the arena floor to paint 65% bright teal before rival ink spreads!',
      command: 'INK THE TURF!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO SPRAY TEAL INK ACROSS TILES',
      create(api) {
        const cols = 10;
        const tiles = new Array(cols).fill(0); // 0 = gray, 1 = player teal, -1 = rival purple
        tiles[2] = -1;
        tiles[7] = -1;
        let px = 0.5;
        let rivalX = 0.2;
        let rivalDir = 1;
        let dead = false;
        const winPct = api.mode === 'turbo' ? 70 : 60;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) px -= 0.98 * dt;
            if (inp.right) px += 0.98 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(190, w);
            px = clamp(px, 0.05, 0.95);

            // Paint tile under player
            const pCol = clamp(Math.floor(px * cols), 0, cols - 1);
            if (tiles[pCol] !== 1) {
              tiles[pCol] = 1;
              api.addScore(30);
              api.sfx('blip');
            }

            // Rival roller sweeps & paints purple
            rivalX += rivalDir * 0.42 * api.speed * dt;
            if (rivalX < 0.08 || rivalX > 0.92) rivalDir *= -1;
            const rCol = clamp(Math.floor(rivalX * cols), 0, cols - 1);
            if (rCol !== pCol) tiles[rCol] = -1;

            const playerCount = tiles.filter((t) => t === 1).length;
            const pct = Math.round((playerCount / cols) * 100);

            if (pct >= winPct) {
              api.addScore(180);
              api.sfx('win');
              if (api.isDocket) {
                api.win();
              } else {
                tiles.fill(0);
                tiles[Math.floor(api.rng() * cols)] = -1;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, h);

            const tileW = w / cols;
            const floorY = h * 0.42;
            const floorH = h * 0.44;

            tiles.forEach((t, i) => {
              ctx.fillStyle = t === 1 ? '#2dd4bf' : (t === -1 ? '#a855f7' : '#475569');
              ctx.fillRect(i * tileW + 2, floorY, tileW - 4, floorH);
              // Splat highlight bubbles
              if (t !== 0) {
                ctx.fillStyle = 'rgba(255,255,255,0.22)';
                ctx.beginPath(); ctx.arc(i * tileW + tileW / 2, floorY + 26 + (i % 3) * 28, 10, 0, Math.PI * 2); ctx.fill();
              }
            });

            // Rival Inkling top strip
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(rivalX * w - 18, floorY - 12, 36, 18);
            drawCenterText(ctx, 'RIVAL', rivalX * w, floorY - 18, 'bold 8px "Silkscreen", monospace', '#c084fc');

            // Player Ink Roller at bottom
            const sx = px * w;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(sx - 24, floorY + floorH - 16, 48, 14);
            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(sx - 22, floorY + floorH - 14, 44, 10);

            const pct = Math.round((tiles.filter((t) => t === 1).length / cols) * 100);
            drawGoalBadge(ctx, w, `TEAL TURF: ${pct}% (GOAL ${winPct}%)`, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. KART ROCKET START (MARIO KART 3-2-1 BOOST)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-kart-boost',
      title: 'KART ROCKET START',
      desc: 'Hold gas right after the 2nd countdown light hits to unleash a blazing Rocket Boost off the grid!',
      command: 'ROCKET START!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN ON LIGHT #2 FOR TURBO BOOST!',
      create(api) {
        let clock = 0; // 0..3.0 countdown
        let holdTime = 0;
        let overheated = false;
        let launched = false;
        let kartX = 0.2;
        let dead = false;

        function resetGrid() {
          clock = 0;
          holdTime = 0;
          overheated = false;
          launched = false;
          kartX = 0.2;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (launched) {
              kartX += 1.45 * dt;
              if (kartX > 1.05) {
                if (api.isDocket) api.win();
                else resetGrid();
              }
              return;
            }

            clock += dt * api.speed;
            const gas = inp.action || inp.pointerDown;

            if (gas) {
              holdTime += dt * api.speed;
              if (clock < 1.25 || holdTime > 1.45) {
                overheated = true;
              }
            }

            if (clock >= 2.75) {
              if (!overheated && gas && holdTime >= 0.35) {
                launched = true;
                api.addScore(200);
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
            // Sky & Asphalt starting grid
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(0, 0, w, h * 0.56);
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, h * 0.56, w, h * 0.44);

            // Checkered start line
            for (let i = 0; i < 6; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#0f172a';
              ctx.fillRect(w * 0.34, h * 0.56 + i * 16, 16, 16);
            }

            // Hanging 3-light traffic signal
            const lx = w / 2;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(lx - 68, 86, 136, 44);
            const litCount = clock >= 2.7 ? 3 : (clock >= 1.55 ? 2 : (clock >= 0.55 ? 1 : 0));
            const cols = ['#ef4444', '#facc15', '#22c55e'];
            for (let i = 0; i < 3; i++) {
              ctx.fillStyle = i < litCount ? cols[i] : '#0f172a';
              ctx.beginPath(); ctx.arc(lx - 42 + i * 42, 108, 13, 0, Math.PI * 2); ctx.fill();
            }

            // Red Pixel Kart
            const kx = kartX * w;
            const ky = h * 0.72;
            const rumble = (inpOrHold(holdTime) && !launched) ? (Math.random() - 0.5) * 4 : 0;
            ctx.fillStyle = overheated ? '#52525b' : '#ef4444';
            ctx.fillRect(kx - 28 + rumble, ky - 14, 56, 22);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(kx - 22, ky + 4, 14, 10);
            ctx.fillRect(kx + 10, ky + 4, 14, 10);
            if (launched) {
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(kx - 60, ky - 8, 32, 12);
              drawCenterText(ctx, 'TURBO BOOST!!', w / 2, 162, 'bold 38px "Jersey 10", monospace', '#fef08a');
            }

            const msg = overheated ? 'ENGINE OVERHEATED!' : (clock >= 1.4 ? 'HOLD GAS NOW!!' : 'WAIT FOR YELLOW LIGHT #2!');
            drawGoalBadge(ctx, w, msg, overheated ? '#ef4444' : (clock >= 1.4 ? '#22c55e' : '#fbbf24'));
          }
        };

        function inpOrHold(ht) { return ht > 0; }
      }
    },

    /* ----------------------------------------------------------------------
       5. RAINBOW SHELL RUN
       ---------------------------------------------------------------------- */
    {
      id: 'p07-blue-shell',
      title: 'RAINBOW SHELL RUN',
      desc: 'Weave across glowing Rainbow Road lanes to dodge homing red and spiky blue shells!',
      command: 'DODGE SHELLS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO SWITCH RAINBOW LANES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let shells = [];
        let spawnT = 0.25;
        let dodged = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.68 / api.speed;
              const safe = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== safe && (api.rng() < 0.72 || l === (safe + 1) % 3)) {
                  shells.push({ lane: l, y: 54, blue: api.rng() < 0.35, cleared: false });
                }
              }
            }

            const ky = h - 86;
            for (let i = shells.length - 1; i >= 0; i--) {
              const s = shells[i];
              s.y += (s.blue ? 260 : 215) * api.speed * dt;
              if (s.lane === lane && Math.abs(s.y - ky) < 22) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (!s.cleared && s.y > ky + 22) {
                s.cleared = true;
                dodged++;
                api.addScore(75);
                api.sfx('score');
                if (api.isDocket && dodged >= goal) api.win();
              }
              if (s.y > h) shells.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Starry space background + 3 rainbow lanes
            ctx.fillStyle = '#09071a';
            ctx.fillRect(0, 0, w, h);

            const roadX = w * 0.14;
            const roadW = w * 0.72;
            const lw = roadW / 3;
            const laneCols = ['rgba(239,68,68,0.22)', 'rgba(250,204,21,0.22)', 'rgba(56,189,248,0.22)'];

            for (let i = 0; i < 3; i++) {
              ctx.fillStyle = laneCols[i];
              ctx.fillRect(roadX + i * lw, 0, lw - 2, h);
            }

            shells.forEach((s) => {
              const sx = roadX + s.lane * lw + lw / 2;
              ctx.fillStyle = s.blue ? '#2563eb' : '#dc2626';
              ctx.beginPath(); ctx.arc(sx, s.y, 16, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3;
              ctx.stroke();
              if (s.blue) drawCenterText(ctx, '▲', sx, s.y + 6, 'bold 14px monospace', '#ffffff');
            });

            // Player Kart
            const kx = roadX + lane * lw + lw / 2;
            const ky = h - 86;
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(kx - 16, ky - 20, 32, 38);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(kx - 10, ky - 10, 20, 14);

            if (api.isDocket) drawGoalBadge(ctx, w, `SHELLS ${dodged}/${goal}`, '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. BARREL GIRDER (DONKEY KONG)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-barrel-hop',
      title: 'BARREL GIRDER',
      desc: 'Leap cleanly over rolling wooden barrels tumbling down classic red arcade steel girders!',
      command: 'JUMP BARRELS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO JUMP OVER BARRELS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let py = 0;
        let vy = 0;
        let barrels = [];
        let spawnT = 0.35;
        let cleared = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if ((inp.actionJustPressed || inp.pointerJustDown) && py === 0) {
              vy = 415;
              api.sfx('jump');
            }
            py += vy * dt;
            if (py > 0) vy -= 1240 * dt;
            if (py < 0) { py = 0; vy = 0; }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.9 + api.rng() * 0.35) / api.speed;
              barrels.push({ x: w + 20, r: 15, cleared: false });
            }

            const px = w * 0.24;
            for (let i = barrels.length - 1; i >= 0; i--) {
              const b = barrels[i];
              b.x -= 225 * api.speed * dt;
              if (!b.cleared && b.x < px - 18) {
                b.cleared = true;
                cleared++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && cleared >= goal) api.win();
              }
              if (Math.abs(b.x - px) < 20 && py < 26) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (b.x < -30) barrels.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#09090b';
            ctx.fillRect(0, 0, w, h);

            // Red Steel Girder floor
            const gy = h - 76;
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(0, gy, w, 18);
            ctx.strokeStyle = '#7f1d1d';
            ctx.lineWidth = 2;
            for (let x = 0; x < w; x += 24) {
              ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + 12, gy + 18); ctx.lineTo(x + 24, gy); ctx.stroke();
            }

            // Rolling wooden barrels
            barrels.forEach((b) => {
              ctx.fillStyle = '#b45309';
              ctx.beginPath(); ctx.arc(b.x, gy - b.r, b.r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.5;
              ctx.stroke();
            });

            // Jumping hero avatar
            api.drawAvatar(ctx, w * 0.24, gy - py, 1.45, py > 10 ? 'celebrate' : 'patrol');
            if (api.isDocket) drawGoalBadge(ctx, w, `BARRELS ${cleared}/${goal}`, '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. DICE BLOCK STAR (MARIO PARTY)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-party-star',
      title: 'DICE BLOCK STAR',
      desc: 'Punch the spinning Mario Party dice block on the exact roll needed to steal the Golden Star!',
      command: 'ROLL THE STAR!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN DICE SHOWS TARGET NUMBER',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let target = 5 + Math.floor(api.rng() * 5); // 5..9
        let curNum = 1;
        let rollAcc = 0;
        let stars = 0;
        let hitAnim = 0;
        let dead = false;

        function nextRoll() {
          target = 4 + Math.floor(api.rng() * 6);
          hitAnim = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (hitAnim > 0) {
              hitAnim -= dt;
              if (hitAnim <= 0) {
                if (api.isDocket && stars >= goal) api.win();
                else nextRoll();
              }
              return;
            }

            rollAcc += (api.mode === 'turbo' ? 9.5 : 7.0) * api.speed * dt;
            if (rollAcc >= 1) {
              rollAcc -= 1;
              curNum = (curNum % 10) + 1;
              api.sfx('tick');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (curNum === target || (!api.mode.includes('turbo') && Math.abs(curNum - target) <= 1)) {
                stars++;
                hitAnim = 0.65;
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
            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(0, 0, w, h);

            // Board tiles along bottom
            const floorY = h - 72;
            for (let i = 0; i < 6; i++) {
              ctx.fillStyle = i === 5 ? '#facc15' : '#2563eb';
              ctx.beginPath(); ctx.ellipse(46 + i * ((w - 92) / 5), floorY + 14, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
            }

            // Floating Spinning Dice Block
            const dx = w / 2;
            const dy = h * 0.44 - (hitAnim > 0 ? 18 : 0);
            const match = curNum === target;
            ctx.fillStyle = match ? '#4ade80' : '#f8fafc';
            ctx.fillRect(dx - 38, dy - 38, 76, 76);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 4;
            ctx.strokeRect(dx - 38, dy - 38, 76, 76);
            drawCenterText(ctx, String(curNum), dx, dy + 18, 'bold 52px "Jersey 10", monospace', '#dc2626');

            api.drawAvatar(ctx, dx, floorY - (hitAnim > 0 ? 28 : 0), 1.45, hitAnim > 0 ? 'celebrate' : 'calm');

            drawGoalBadge(ctx, w, `HIT EXACT ROLL: ${target}`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. STAR INHALE (KIRBY)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-kirby-inhale',
      title: 'STAR INHALE',
      desc: 'Hold to inhale yellow warp stars for points—stop inhaling before spiky black Gordos fly in!',
      command: 'EAT STARS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO INHALE STARS • RELEASE FOR SPIKES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let objs = [];
        let spawnT = 0.25;
        let eaten = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            const sucking = inp.action || inp.pointerDown;

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.72 / api.speed);
              const bad = api.rng() < 0.36;
              objs.push({ x: w + 24, bad, yOff: (api.rng() - 0.5) * 28 });
            }

            const mouthX = w * 0.24;
            for (let i = objs.length - 1; i >= 0; i--) {
              const o = objs[i];
              const spd = (sucking ? 340 : 120) * api.speed;
              o.x -= spd * dt;

              if (o.x <= mouthX + 26) {
                if (sucking) {
                  if (o.bad) {
                    dead = true;
                    api.shake();
                    api.sfx('fail');
                    api.lose();
                    return;
                  } else {
                    eaten++;
                    api.addScore(100);
                    api.sfx('score');
                    objs.splice(i, 1);
                    if (api.isDocket && eaten >= goal) api.win();
                  }
                } else {
                  objs.splice(i, 1);
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(0, h - 76, w, 76);

            const cx = w * 0.22;
            const cy = h - 108;

            // Pink Puffball Hero
            ctx.fillStyle = '#f472b6';
            ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - 22, cy + 20, 18, 10);
            ctx.fillRect(cx + 4, cy + 20, 18, 10);
            // Open mouth
            ctx.fillStyle = '#831843';
            ctx.beginPath(); ctx.arc(cx + 12, cy + 4, 12, 0, Math.PI * 2); ctx.fill();

            // Incoming Stars & Spiky Gordos
            objs.forEach((o) => {
              const oy = cy + o.yOff;
              if (o.bad) {
                ctx.fillStyle = '#18181b';
                ctx.beginPath(); ctx.arc(o.x, oy, 16, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.stroke();
                drawCenterText(ctx, 'X', o.x, oy + 6, 'bold 14px "Silkscreen", monospace', '#ef4444');
              } else {
                drawCenterText(ctx, '★', o.x, oy + 12, 'bold 34px "Jersey 10", monospace', '#facc15');
              }
            });

            drawGoalBadge(ctx, w, api.isDocket ? `STARS ${eaten}/${goal}` : 'INHALE ★ — DODGE SPIKES', '#f472b6');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. SPROUT PLUCK (PIKMIN)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-pikmin-pluck',
      title: 'SPROUT PLUCK',
      desc: 'Pluck the glowing blooming sprouts before they wilt—never grab a snapping red Bulborb!',
      command: 'PLUCK SPROUTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP LEFT / MID / RIGHT MOUND)',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const slots = [null, null, null];
        let spawnT = 0.2;
        let plucked = 0;
        let dead = false;

        function spawnSlot() {
          const empty = [0, 1, 2].filter((i) => !slots[i]);
          if (!empty.length) return;
          const idx = empty[Math.floor(api.rng() * empty.length)];
          const trap = !api.isDocket && api.rng() < 0.28;
          slots[idx] = { trap, life: 1.55 / api.speed, col: ['#ef4444', '#facc15', '#38bdf8'][idx] };
        }
        spawnSlot();

        return {
          update(dt, inp) {
            if (dead) return;
            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.65 / api.speed;
              spawnSlot();
            }

            for (let i = 0; i < 3; i++) {
              if (!slots[i]) continue;
              slots[i].life -= dt;
              if (slots[i].life <= 0) slots[i] = null;
            }

            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              const s = slots[pick];
              if (s && !s.trap) {
                plucked++;
                slots[pick] = null;
                api.addScore(100);
                api.sfx('jump');
                if (api.isDocket && plucked >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, 0, w, h);

            const colW = w / 3;
            const keys = ['[A]', '[SPACE]', '[D]'];
            const gy = h - 102;

            for (let i = 0; i < 3; i++) {
              const cx = i * colW + colW / 2;
              // Dirt mound
              ctx.fillStyle = '#78350f';
              ctx.beginPath(); ctx.ellipse(cx, gy + 16, 36, 14, 0, 0, Math.PI * 2); ctx.fill();

              const s = slots[i];
              if (s) {
                if (s.trap) {
                  ctx.fillStyle = '#dc2626';
                  ctx.beginPath(); ctx.arc(cx, gy - 14, 22, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(cx - 10, gy - 22, 6, 6);
                  ctx.fillRect(cx + 4, gy - 22, 6, 6);
                } else {
                  ctx.strokeStyle = s.col;
                  ctx.lineWidth = 5;
                  ctx.beginPath(); ctx.moveTo(cx, gy + 10); ctx.lineTo(cx, gy - 34); ctx.stroke();
                  ctx.fillStyle = '#ffffff';
                  ctx.beginPath(); ctx.arc(cx, gy - 38, 12, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = '#facc15';
                  ctx.beginPath(); ctx.arc(cx, gy - 38, 5, 0, Math.PI * 2); ctx.fill();
                }
              }

              drawCenterText(ctx, keys[i], cx, h - 54, 'bold 11px "Silkscreen", monospace', '#fef08a');
            }

            drawGoalBadge(ctx, w, api.isDocket ? `PLUCKED ${plucked}/${goal}` : 'PLUCK FLOWERS ONLY!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. JOY-CON SNAP (SWITCH 2 MAGNETIC CLICK)
       ---------------------------------------------------------------------- */
    {
      id: 'p07-switch-snap',
      title: 'JOY-CON SNAP',
      desc: 'Snap the sliding neon Joy-Con onto the magnetic rail right as it lines up with the console screen!',
      command: 'SNAP IT IN!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN JOY-CON ALIGNS WITH SCREEN',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let offsetY = -110;
        let dir = 1;
        let snaps = 0;
        let clickAnim = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (clickAnim > 0) {
              clickAnim -= dt;
              if (clickAnim <= 0) {
                offsetY = -110;
                if (api.isDocket && snaps >= goal) api.win();
              }
              return;
            }

            offsetY += dir * (215 + snaps * 32) * api.speed * dt;
            if (offsetY < -118) { offsetY = -118; dir = 1; }
            if (offsetY > 118) { offsetY = 118; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (Math.abs(offsetY) <= (api.mode === 'turbo' ? 22 : 30)) {
                snaps++;
                offsetY = 0;
                clickAnim = 0.65;
                api.addScore(180);
                api.sfx('slam');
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

            const cx = w / 2;
            const cy = h / 2 + 8;

            // Left Neon Blue Joy-Con (already docked)
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(cx - 102, cy - 52, 30, 104);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx - 87, cy - 22, 8, 0, Math.PI * 2); ctx.fill();

            // Center Switch Screen
            ctx.fillStyle = '#1f2937';
            ctx.fillRect(cx - 72, cy - 52, 144, 104);
            ctx.fillStyle = clickAnim > 0 ? '#ef4444' : '#090d16';
            ctx.fillRect(cx - 64, cy - 44, 128, 88);
            if (clickAnim > 0) {
              drawCenterText(ctx, 'CLICK!!', cx, cy + 12, 'bold 34px "Jersey 10", monospace', '#ffffff');
            }

            // Right Neon Red Joy-Con sliding vertically
            const ry = cy + offsetY;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(cx + 76, ry - 52, 30, 104);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx + 91, ry + 14, 8, 0, Math.PI * 2); ctx.fill();

            // Alignment guide markers
            ctx.fillStyle = Math.abs(offsetY) <= 26 ? '#4ade80' : '#fbbf24';
            ctx.fillRect(cx + 71, cy - 52, 4, 104);

            drawGoalBadge(ctx, w, api.isDocket ? `SNAPS ${snaps}/${goal}` : 'ALIGN & SNAP JOY-CON!', '#ef4444');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-07',
    num: 'P07',
    name: 'Nintendo Microgames',
    accent: '#ef4444',
    games: GAMES
  });
})();
