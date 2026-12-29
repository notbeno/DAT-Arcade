/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 18: CASINO & HIGH-ROLLER (10 GAMES)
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
    ctx.fillStyle = 'rgba(10, 16, 22, 0.86)';
    ctx.fillRect(w / 2 - 90, 52, 180, 22);
    ctx.strokeStyle = color || '#14b8a6';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 90, 52, 180, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#2dd4bf';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  function drawPlayingCard(ctx, x, y, w, h, rank, red) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    drawCenterText(ctx, rank, x, y + 12, 'bold 34px "Jersey 10", monospace', red ? '#dc2626' : '#0f172a');
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. BLACKJACK 21
       ---------------------------------------------------------------------- */
    {
      id: 'p18-blackjack-21',
      title: 'BLACKJACK 21',
      desc: 'Read your Vegas felt hand total—HIT on low hands, STAND on 17+ to beat the house without busting!',
      command: 'HIT OR STAND!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT = HIT • D / TAP RIGHT = STAND',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let hand = 14;
        let handsWon = 0;
        let timer = 2.6;
        let dead = false;

        function nextHand() {
          // Clear crisp basic-strategy hands: 10..15 => HIT, 17..20 => STAND
          const low = api.rng() > 0.5;
          hand = low ? (10 + Math.floor(api.rng() * 5)) : (17 + Math.floor(api.rng() * 4));
          timer = Math.max(1.2, (2.6 - handsWon * 0.14) / api.speed);
        }
        nextHand();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pick = null;
            if (inp.leftJustPressed) pick = 'hit';
            else if (inp.rightJustPressed) pick = 'stand';

            if (pick) {
              const correct = (hand <= 15 && pick === 'hit') || (hand >= 17 && pick === 'stand');
              if (correct) {
                handsWon++;
                api.addScore(130);
                api.sfx('score');
                if (api.isDocket && handsWon >= goal) api.win();
                else nextHand();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Emerald Vegas Blackjack Felt
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(w / 2, 42, w * 0.45, 0, Math.PI); ctx.stroke();

            // Two dealt cards summing to `hand`
            const c1 = Math.min(10, Math.floor(hand / 2));
            const c2 = hand - c1;
            drawPlayingCard(ctx, w / 2 - 40, 146, 62, 86, String(c1), false);
            drawPlayingCard(ctx, w / 2 + 40, 146, 62, 86, String(c2), true);

            drawCenterText(ctx, `TOTAL: ${hand}`, w / 2, 222, 'bold 30px "Jersey 10", monospace', '#fef08a');

            // HIT vs STAND Felt Buttons
            const bw = Math.min(138, w * 0.4);
            const by = h - 122;
            ctx.fillStyle = '#14b8a6';
            ctx.fillRect(w / 2 - bw - 10, by, bw, 52);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(w / 2 + 10, by, bw, 52);
            drawCenterText(ctx, '[A] HIT (≤15)', w / 2 - bw / 2 - 10, by + 33, 'bold 18px "Jersey 10", monospace', '#042f2e');
            drawCenterText(ctx, '[D] STAND (17+)', w / 2 + bw / 2 + 10, by + 33, 'bold 18px "Jersey 10", monospace', '#451a03');

            drawGoalBadge(ctx, w, api.isDocket ? `HANDS ${handsWon}/${goal}` : 'PLAY BASIC STRATEGY!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. ROULETTE DROP
       ---------------------------------------------------------------------- */
    {
      id: 'p18-roulette-drop',
      title: 'ROULETTE DROP',
      desc: 'Drop the ivory roulette ball right into the glowing emerald 00 jackpot pocket as the wheel spins!',
      command: 'HIT GREEN 00!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN IVORY BALL CROSSES GREEN 00',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let wheelAng = 0;
        let ballAng = Math.PI;
        let wins = 0;
        let popT = 0;
        let dead = false;

        function norm(a) {
          let r = a % (Math.PI * 2);
          return r < 0 ? r + Math.PI * 2 : r;
        }
        function dist(a, b) {
          const d = Math.abs(norm(a) - norm(b));
          return Math.min(d, Math.PI * 2 - d);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (popT > 0) {
              popT -= dt;
              if (popT <= 0 && api.isDocket && wins >= goal) api.win();
              return;
            }

            wheelAng = norm(wheelAng + 1.4 * api.speed * dt);
            ballAng = norm(ballAng - 2.3 * api.speed * dt);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (dist(ballAng, wheelAng) <= (api.mode === 'turbo' ? 0.36 : 0.48)) {
                wins++;
                popT = 0.72;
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
            ctx.fillStyle = '#072a24';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.54;
            const r = Math.min(w, h) * 0.3;

            // Mahogany Wheel Rim
            ctx.fillStyle = '#78350f';
            ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();

            // 12 Alternating Red/Black Pockets + 1 Bright Emerald 00 Pocket
            for (let i = 0; i < 12; i++) {
              const a1 = wheelAng + (i / 12) * Math.PI * 2 - Math.PI / 12;
              const a2 = a1 + (Math.PI * 2) / 12;
              ctx.fillStyle = i === 0 ? '#22c55e' : (i % 2 === 1 ? '#dc2626' : '#09090b');
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.arc(cx, cy, r, a1, a2);
              ctx.closePath(); ctx.fill();
            }

            // Gold center turret
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2); ctx.fill();
            drawCenterText(ctx, '00', cx, cy + 8, 'bold 24px "Jersey 10", monospace', '#0f172a');

            // Orbiting Ivory Ball
            const br = popT > 0 ? r * 0.65 : r * 0.86;
            const bx = cx + Math.cos(ballAng) * br;
            const by = cy + Math.sin(ballAng) * br;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();

            if (popT > 0) {
              drawCenterText(ctx, '35 TO 1 PAYOUT!!', cx, 108, 'bold 34px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, api.isDocket ? `HITS ${wins}/${goal}` : 'DROP IN GREEN 00!', '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. LUCKY 777
       ---------------------------------------------------------------------- */
    {
      id: 'p18-lucky-777',
      title: 'LUCKY 777',
      desc: 'Lock each spinning Vegas slot reel right onto the blazing gold 7 to trigger a high-roller jackpot!',
      command: 'HIT 7-7-7!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO STOP EACH REEL ON GOLD 7',
      create(api) {
        const syms = ['7', '★', '♦', '♣'];
        const reels = [
          { idx: 0, acc: 0, spd: 5.0 * api.speed, locked: false },
          { idx: 1, acc: 0, spd: 5.8 * api.speed, locked: false },
          { idx: 2, acc: 0, spd: 6.4 * api.speed, locked: false }
        ];
        let cur = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            for (let i = cur; i < 3; i++) {
              reels[i].acc += reels[i].spd * dt;
              if (reels[i].acc >= 1) {
                reels[i].acc -= 1;
                reels[i].idx = (reels[i].idx + 1) % syms.length;
              }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const r = reels[cur];
              if (r.idx === 0) {
                r.locked = true;
                cur++;
                api.addScore(100);
                api.sfx('score');
                if (cur >= 3) {
                  api.addScore(220);
                  api.sfx('win');
                  api.shake();
                  if (api.isDocket) api.win();
                  else {
                    cur = 0;
                    reels.forEach((rl) => { rl.locked = false; rl.spd *= 1.1; });
                  }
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
            ctx.fillStyle = '#1f0b18';
            ctx.fillRect(0, 0, w, h);

            // Gold Slot Machine Cabinet
            const cw = Math.min(284, w - 32);
            const cx = (w - cw) / 2;
            const cy = 104;
            ctx.fillStyle = '#ca8a04';
            ctx.fillRect(cx - 8, cy - 8, cw + 16, 138);
            ctx.fillStyle = '#09090b';
            ctx.fillRect(cx, cy, cw, 122);

            const rw = (cw - 24) / 3;
            reels.forEach((r, i) => {
              const rx = cx + 6 + i * (rw + 6);
              const is7 = r.idx === 0;
              ctx.fillStyle = r.locked ? '#dcfce7' : '#ffffff';
              ctx.fillRect(rx, cy + 12, rw, 98);
              if (i === cur) {
                ctx.strokeStyle = '#14b8a6';
                ctx.lineWidth = 4;
                ctx.strokeRect(rx, cy + 12, rw, 98);
              }
              drawCenterText(ctx, syms[r.idx], rx + rw / 2, cy + 78, 'bold 54px "Jersey 10", monospace', is7 ? '#dc2626' : '#334155');
            });

            drawGoalBadge(ctx, w, `REEL ${Math.min(3, cur + 1)}/3 — STOP ON 7!`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. CRAPS SEVEN
       ---------------------------------------------------------------------- */
    {
      id: 'p18-craps-seven',
      title: 'CRAPS SEVEN',
      desc: 'Freeze the rattling pair of crimson Vegas dice right as their total flashes a winning 7 or 11!',
      command: 'ROLL A 7!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN DICE TOTAL EQUALS 7 OR 11',
      create(api) {
        const pairs = [[3, 4], [2, 5], [5, 6], [1, 2], [2, 2], [4, 5], [6, 6], [1, 6]];
        let idx = 0;
        let acc = 0;
        let winT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (winT > 0) {
              winT -= dt;
              if (winT <= 0 && api.isDocket) api.win();
              return;
            }

            acc += (api.mode === 'turbo' ? 5.2 : 3.9) * api.speed * dt;
            if (acc >= 1) {
              acc -= 1;
              idx = (idx + 1) % pairs.length;
              api.sfx('tick');
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const sum = pairs[idx][0] + pairs[idx][1];
              if (sum === 7 || sum === 11) {
                winT = 0.7;
                api.addScore(190);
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
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);

            const [d1, d2] = pairs[idx];
            const sum = d1 + d2;
            const hot = sum === 7 || sum === 11;

            // Two Crisp Red Vegas Dice
            [d1, d2].forEach((val, i) => {
              const dx = w / 2 + (i === 0 ? -56 : 56);
              const dy = h * 0.48;
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(dx - 38, dy - 38, 76, 76);
              ctx.strokeStyle = hot ? '#facc15' : '#ffffff';
              ctx.lineWidth = 3;
              ctx.strokeRect(dx - 38, dy - 38, 76, 76);
              drawCenterText(ctx, String(val), dx, dy + 18, 'bold 52px "Jersey 10", monospace', '#ffffff');
            });

            drawCenterText(ctx, `TOTAL: ${sum}`, w / 2, h * 0.74, 'bold 42px "Jersey 10", monospace', hot ? '#4ade80' : '#cbd5e1');
            drawGoalBadge(ctx, w, winT > 0 ? 'WINNER ON THE PASS LINE!' : 'STOP ON 7 OR 11!', hot ? '#4ade80' : '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. POKER TELL
       ---------------------------------------------------------------------- */
    {
      id: 'p18-poker-bluff',
      title: 'POKER TELL',
      desc: 'Read the high-roller’s face across the table—CALL if they nervously SWEAT (bluff), FOLD if they’re COOL!',
      command: 'READ THE TELL!',
      mobileControl: 'tap-zones',
      controlsHint: 'SWEATING = [D] CALL BLUFF • COOL SHADES = [A] FOLD',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let bluffing = api.rng() > 0.5;
        let reads = 0;
        let timer = 2.4;
        let dead = false;

        function nextHand() {
          bluffing = api.rng() > 0.5;
          timer = Math.max(1.1, (2.4 - reads * 0.14) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pickCall = null;
            if (inp.leftJustPressed) pickCall = false;
            else if (inp.rightJustPressed) pickCall = true;

            if (pickCall !== null) {
              if (pickCall === bluffing) {
                reads++;
                api.addScore(130);
                api.sfx('score');
                if (api.isDocket && reads >= goal) api.win();
                else nextHand();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f2922';
            ctx.fillRect(0, 0, w, h);

            // Opponent sitting across green poker felt
            const cx = w / 2;
            const cy = h * 0.52;
            api.drawProf(ctx, cx, cy, 2.1, bluffing ? 'coldcall' : 'calm');

            if (bluffing) {
              // Giant bright blue nervous sweat drops!
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath(); ctx.arc(cx - 38, cy - 68, 7, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(cx + 38, cy - 56, 7, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, 'SWEATING!!', cx, cy - 92, 'bold 14px "Silkscreen", monospace', '#38bdf8');
            } else {
              drawCenterText(ctx, 'ICE COLD...', cx, cy - 92, 'bold 14px "Silkscreen", monospace', '#facc15');
            }

            // Action Buttons
            const bw = Math.min(138, w * 0.4);
            const by = h - 122;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(w / 2 - bw - 10, by, bw, 52);
            ctx.fillStyle = '#14b8a6';
            ctx.fillRect(w / 2 + 10, by, bw, 52);
            drawCenterText(ctx, '[A] FOLD', w / 2 - bw / 2 - 10, by + 33, 'bold 20px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, '[D] CALL BLUFF', w / 2 + bw / 2 + 10, by + 33, 'bold 20px "Jersey 10", monospace', '#042f2e');

            drawGoalBadge(ctx, w, api.isDocket ? `READS ${reads}/${goal}` : 'SWEAT = CALL • COOL = FOLD', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. CHIP STACKER
       ---------------------------------------------------------------------- */
    {
      id: 'p18-chip-stack',
      title: 'CHIP STACKER',
      desc: 'Drop oscillating $500 clay casino chips dead onto your high-roller tower without spilling the stack!',
      command: 'STACK CHIPS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO DROP CASINO CHIP ONTO TOWER',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const chips = [{ x: 0.5, w: 0.34, col: '#14b8a6' }];
        const cols = ['#14b8a6', '#f43f5e', '#facc15', '#a855f7'];
        let moverX = 0.2;
        let dir = 1;
        let dropped = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            moverX += dir * (0.78 + dropped * 0.1) * api.speed * dt;
            if (moverX < 0.16) { moverX = 0.16; dir = 1; }
            if (moverX > 0.84) { moverX = 0.84; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const top = chips[chips.length - 1];
              if (Math.abs(moverX - top.x) <= top.w * 0.55) {
                dropped++;
                chips.push({ x: moverX, w: Math.max(0.18, top.w - 0.015), col: cols[dropped % cols.length] });
                api.addScore(115);
                api.sfx('score');
                if (api.isDocket && dropped >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#072a24';
            ctx.fillRect(0, 0, w, h);

            const baseY = h - 76;
            const chipH = 20;
            const cam = Math.max(0, (chips.length - 6) * chipH);

            chips.forEach((c, i) => {
              const cw = c.w * w;
              const cy = baseY - i * chipH + cam;
              ctx.fillStyle = c.col;
              ctx.fillRect(c.x * w - cw / 2, cy, cw, chipH - 3);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(c.x * w - cw / 2 + 12, cy, 8, chipH - 3);
              ctx.fillRect(c.x * w + cw / 2 - 20, cy, 8, chipH - 3);
            });

            // Moving chip above stack
            const top = chips[chips.length - 1];
            const mw = top.w * w;
            const my = baseY - chips.length * chipH + cam - 6;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(moverX * w - mw / 2, my, mw, chipH - 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(moverX * w - 6, my, 12, chipH - 3);

            drawGoalBadge(ctx, w, api.isDocket ? `CHIPS ${dropped}/${goal}` : 'STACK THE $500 CHIPS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. THREE-CUP SHUFFLE
       ---------------------------------------------------------------------- */
    {
      id: 'p18-shell-cup',
      title: 'THREE-CUP SHUFFLE',
      desc: 'Follow the gleaming $10,000 gold chip beneath 3 lightning-fast velvet cups and pick the winner!',
      command: 'FIND THE CHIP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WATCH CUPS • PRESS A / SPACE / D (OR TAP WINNING CUP)',
      create(api) {
        let phase = 'peek'; // 'peek' | 'swap' | 'pick' | 'dead'
        let cups = [0, 1, 2]; // 0 = gold chip
        let timer = 0.65;
        let swapsLeft = api.mode === 'turbo' ? 4 : 3;
        let pair = null;
        let prog = 0;

        function nextSwap() {
          const a = Math.floor(api.rng() * 3);
          const b = (a + 1 + Math.floor(api.rng() * 2)) % 3;
          pair = [a, b];
          prog = 0;
        }

        function reset() {
          phase = 'peek';
          cups = [0, 1, 2];
          timer = 0.65;
          swapsLeft = api.mode === 'turbo' ? 4 : 3;
          pair = null;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'peek') {
              timer -= dt;
              if (timer <= 0) { phase = 'swap'; nextSwap(); }
            } else if (phase === 'swap') {
              prog += (3.0 * api.speed) * dt;
              if (prog >= 1) {
                const [a, b] = pair;
                const t = cups[a]; cups[a] = cups[b]; cups[b] = t;
                swapsLeft--;
                api.sfx('blip');
                if (swapsLeft <= 0) { phase = 'pick'; pair = null; }
                else nextSwap();
              }
            } else if (phase === 'pick') {
              let pick = -1;
              if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
              else if (inp.leftJustPressed) pick = 0;
              else if (inp.actionJustPressed) pick = 1;
              else if (inp.rightJustPressed) pick = 2;

              if (pick >= 0) {
                if (cups[pick] === 0) {
                  api.addScore(190);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else reset();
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
            ctx.fillStyle = '#063d33';
            ctx.fillRect(0, 0, w, h);

            const colW = w / 3;
            const cy = h * 0.56;
            const keys = ['[A]', '[SPACE]', '[D]'];

            cups.forEach((id, pos) => {
              let cx = pos * colW + colW / 2;
              let oy = 0;
              if (phase === 'swap' && pair) {
                if (pos === pair[0]) {
                  const tx = pair[1] * colW + colW / 2;
                  cx = cx + (tx - cx) * prog;
                  oy = -Math.sin(prog * Math.PI) * 28;
                } else if (pos === pair[1]) {
                  const tx = pair[0] * colW + colW / 2;
                  cx = cx + (tx - cx) * prog;
                  oy = Math.sin(prog * Math.PI) * 28;
                }
              }

              // Gold $10K chip underneath during peek
              if (phase === 'peek' && id === 0) {
                ctx.fillStyle = '#facc15';
                ctx.beginPath(); ctx.arc(cx, cy + 28, 16, 0, Math.PI * 2); ctx.fill();
                drawCenterText(ctx, '$', cx, cy + 34, 'bold 18px "Jersey 10", monospace', '#0f172a');
              }

              // Velvet Casino Cup (lifted slightly during peek!)
              const lift = (phase === 'peek' && id === 0) ? -32 : 0;
              ctx.fillStyle = '#be123c';
              ctx.beginPath();
              ctx.moveTo(cx - 24, cy - 32 + oy + lift);
              ctx.lineTo(cx + 24, cy - 32 + oy + lift);
              ctx.lineTo(cx + 34, cy + 28 + oy + lift);
              ctx.lineTo(cx - 34, cy + 28 + oy + lift);
              ctx.closePath(); ctx.fill();
              ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();

              if (phase === 'pick') {
                drawCenterText(ctx, keys[pos], pos * colW + colW / 2, h - 54, 'bold 11px "Silkscreen", monospace', '#fef08a');
              }
            });

            const msg = phase === 'peek' ? 'EYES ON THE $10K CHIP!' : (phase === 'swap' ? 'SHUFFLING CUPS...' : 'PICK THE WINNING CUP!');
            drawGoalBadge(ctx, w, msg, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. HIGH-LOW FLIP
       ---------------------------------------------------------------------- */
    {
      id: 'p18-hi-lo-flip',
      title: 'HIGH-LOW FLIP',
      desc: 'Compare the Dealer’s number to 7—call LOW ([A]) if it’s under 7, or HIGH ([D]) if it’s over 7!',
      command: 'HIGH OR LOW!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT = UNDER 7 • D / TAP RIGHT = OVER 7',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const deck = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13];
        const labels = { 11: 'J', 12: 'Q', 13: 'K' };
        let val = 4;
        let streak = 0;
        let timer = 2.4;
        let dead = false;

        function nextCard() {
          val = deck[Math.floor(api.rng() * deck.length)];
          timer = Math.max(1.1, (2.4 - streak * 0.14) / api.speed);
        }
        nextCard();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pickHigh = null;
            if (inp.leftJustPressed) pickHigh = false;
            else if (inp.rightJustPressed) pickHigh = true;

            if (pickHigh !== null) {
              const isHigh = val > 7;
              if (pickHigh === isHigh) {
                streak++;
                api.addScore(115);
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
            ctx.fillStyle = '#072a24';
            ctx.fillRect(0, 0, w, h);

            const rank = labels[val] || String(val);
            drawPlayingCard(ctx, w / 2, 148, 84, 112, rank, val > 7);

            const bw = Math.min(138, w * 0.4);
            const by = h - 122;
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(w / 2 - bw - 10, by, bw, 52);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(w / 2 + 10, by, bw, 52);
            drawCenterText(ctx, '[A] LOW (2-6)', w / 2 - bw / 2 - 10, by + 33, 'bold 18px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, '[D] HIGH (8-K)', w / 2 + bw / 2 + 10, by + 33, 'bold 18px "Jersey 10", monospace', '#ffffff');

            drawGoalBadge(ctx, w, api.isDocket ? `CALLS ${streak}/${goal}` : 'LOW (2-6) OR HIGH (8-K)?', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. DEALER FLICK
       ---------------------------------------------------------------------- */
    {
      id: 'p18-card-flick',
      title: 'DEALER FLICK',
      desc: 'Slide crisp cards out of the blackjack shoe and land them cleanly inside the moving gold betting circle!',
      command: 'DEAL THE SEAT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLICK CARD INTO MOVING BET CIRCLE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let seatX = 0.25;
        let seatDir = 1;
        let card = null;
        let dealt = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            seatX += seatDir * (0.58 * api.speed) * dt;
            if (seatX < 0.18) { seatX = 0.18; seatDir = 1; }
            if (seatX > 0.82) { seatX = 0.82; seatDir = -1; }

            if (card) {
              card.y -= 440 * dt;
              if (card.y <= h * 0.34) {
                if (Math.abs(card.x - seatX * w) < 38) {
                  dealt++;
                  api.addScore(160);
                  api.sfx('score');
                  card = null;
                  if (api.isDocket && dealt >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
            } else if (inp.actionJustPressed || inp.pointerJustDown) {
              card = { x: w / 2, y: h - 90 };
              api.sfx('blip');
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);

            // Moving Gold High-Roller Betting Circle
            const sx = seatX * w;
            const sy = h * 0.34;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(sx, sy, 32, 0, Math.PI * 2); ctx.stroke();
            drawCenterText(ctx, 'BET', sx, sy + 6, 'bold 12px "Silkscreen", monospace', '#facc15');

            // Flying Playing Card
            if (card) {
              drawPlayingCard(ctx, card.x, card.y, 36, 48, 'A', true);
            }

            // Dealer Shoe at bottom center
            ctx.fillStyle = '#18181b';
            ctx.fillRect(w / 2 - 28, h - 86, 56, 32);
            ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 2; ctx.strokeRect(w / 2 - 28, h - 86, 56, 32);
            drawCenterText(ctx, 'SHOE', w / 2, h - 66, 'bold 9px "Silkscreen", monospace', '#2dd4bf');

            drawGoalBadge(ctx, w, api.isDocket ? `DEALT ${dealt}/${goal}` : 'FLICK INTO GOLD RING!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. VIP CHIP RAIN
       ---------------------------------------------------------------------- */
    {
      id: 'p18-vault-chips',
      title: 'VIP CHIP RAIN',
      desc: 'Slide your teal VIP velvet tray to catch raining $1K casino chips while dodging red House Debt markers!',
      command: 'CATCH $1K CHIPS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TRAY TO CATCH TEAL CHIPS & DODGE RED DEBT',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let px = 0.5;
        let drops = [];
        let spawnT = 0.2;
        let caught = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) px -= 0.94 * dt;
            if (inp.right) px += 0.94 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.12, 0.88);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.44 / api.speed;
              const bad = api.rng() < 0.35;
              drops.push({ x: 0.12 + api.rng() * 0.76, y: 54, vy: (185 + api.rng() * 65) * api.speed, bad });
            }

            const trayY = h - 84;
            for (let i = drops.length - 1; i >= 0; i--) {
              const d = drops[i];
              d.y += d.vy * dt;
              if (Math.abs(d.x * w - px * w) < 34 && Math.abs(d.y - trayY) < 22) {
                if (d.bad) {
                  dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
                } else {
                  caught++;
                  drops.splice(i, 1);
                  api.addScore(110);
                  api.sfx('score');
                  if (api.isDocket && caught >= goal) api.win();
                }
                continue;
              }
              if (d.y > h - 34) drops.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#091818';
            ctx.fillRect(0, 0, w, h);

            drops.forEach((d) => {
              const dx = d.x * w;
              ctx.fillStyle = d.bad ? '#ef4444' : '#14b8a6';
              ctx.beginPath(); ctx.arc(dx, d.y, 16, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = d.bad ? '#fca5a5' : '#facc15';
              ctx.lineWidth = 3;
              ctx.stroke();
              drawCenterText(ctx, d.bad ? 'X' : '1K', dx, d.y + 5, 'bold 10px "Silkscreen", monospace', '#ffffff');
            });

            // Velvet Casino Chip Tray
            const tx = px * w;
            const ty = h - 84;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(tx - 34, ty - 6, 68, 16);
            ctx.fillStyle = '#042f2e';
            ctx.fillRect(tx - 28, ty - 3, 56, 10);
            drawCenterText(ctx, 'VIP', tx, ty + 6, 'bold 8px "Silkscreen", monospace', '#2dd4bf');

            drawGoalBadge(ctx, w, api.isDocket ? `CHIPS ${caught}/${goal}` : 'CATCH TEAL — DODGE RED!', '#2dd4bf');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-18',
    num: 'P18',
    name: 'Casino & High-Roller',
    accent: '#14b8a6',
    games: GAMES
  });
})();
