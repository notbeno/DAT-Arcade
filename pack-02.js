/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 02: LAW SCHOOL & COURTROOM CHAOS (REWORKED)
   High-Detail Animations • Win/Loss Payoffs • Mobile Tap/Hold Native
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
    ctx.fillRect(w / 2 - 86, 52, 172, 22);
    ctx.strokeStyle = color || '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 86, 52, 172, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  function drawMeter(ctx, x, y, w, h, ratio, color, label) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(ratio, 0, 1), h - 4);
    if (label) drawCenterText(ctx, label, x + w / 2, y - 6, 'bold 9px "Silkscreen", monospace', '#cbd5e1');
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. QUIET CHIP BAG (Harder: Faster Noise + Countdown Timer + Foil FX)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-chip-bag',
      title: 'QUIET CHIP BAG',
      desc: 'Pulse-hold to peel the foil bag open before the timer runs out—spike the noise meter and you’re busted!',
      command: 'OPEN QUIETLY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PULSE SPACE / HOLD TO PEEL BEFORE TIME RUNS OUT',
      create(api) {
        let opened = 0;
        let noise = 0;
        let timeLeft = api.mode === 'turbo' ? 3.8 : 4.8;
        const maxTime = timeLeft;
        let waveT = 0;
        let crunched = false;

        return {
          update(dt, inp, w, h) {
            waveT += dt * 12;
            if (api.payoff) return;

            if (!api.isDocket) {
              timeLeft -= dt * api.speed;
              if (timeLeft <= 0) {
                api.fx?.text(w / 2, h * 0.45, 'TOO SLOW!', '#ef4444');
                api.lose();
                return;
              }
            }

            const pulling = inp.action || inp.pointerDown;
            if (pulling) {
              opened += 48 * api.speed * dt;
              noise += 118 * api.speed * dt; // Spikes much faster!
            } else {
              noise = Math.max(0, noise - 82 * dt);
            }

            if (noise >= 100) {
              crunched = true;
              api.fx?.ring(w / 2, h * 0.52, '#ef4444', 110);
              api.fx?.burst(w / 2, h * 0.52, ['#ef4444', '#facc15', '#ffffff'], 24, 210);
              api.fx?.text(w / 2, h * 0.36, 'CRUNCH!!', '#ef4444');
              api.sfx('slam');
              api.lose();
              return;
            }

            if (opened >= 100) {
              opened = 100;
              api.addScore(250);
              api.fx?.burst(w / 2, h * 0.42, ['#facc15', '#fbbf24', '#fef08a'], 22, 180);
              api.fx?.text(w / 2, h * 0.34, 'SILENT SNACK!', '#4ade80');
              if (api.isDocket) {
                api.win();
              } else {
                api.sfx('win');
                opened = 0;
                noise = 12;
                timeLeft = Math.max(2.8, maxTime - 0.35);
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = crunched ? '#2a0909' : '#131926';
            ctx.fillRect(0, 0, w, h);

            // Professor glancing in background when noise is high
            if (noise > 55 || crunched) {
              api.drawProf(ctx, w * 0.84, h * 0.42, 1.35, crunched ? 'coldcall' : 'squint');
            }

            const cx = w / 2, cy = h * 0.54;
            const jitter = noise > 45 ? (Math.random() - 0.5) * (noise * 0.1) : 0;
            const split = (opened / 100) * 32;

            // Sound crinkle rings radiating from bag
            if (noise > 20) {
              ctx.strokeStyle = noise > 70 ? 'rgba(239, 68, 68, 0.55)' : 'rgba(250, 204, 21, 0.35)';
              ctx.lineWidth = 2.5;
              const r = 46 + ((waveT * 10) % 45);
              ctx.beginPath(); ctx.arc(cx, cy - 10, r, 0, Math.PI * 2); ctx.stroke();
            }

            // Foil Chip Bag
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - 52 + jitter, cy - 54, 104, 114);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(cx - 46 + jitter, cy - 48, 22, 102); // Foil highlight
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(cx - 54 + jitter, cy - 60, 54 - split * 0.45, 12);
            ctx.fillRect(cx + split * 0.45 + jitter, cy - 60, 54 - split * 0.45, 12);

            if (opened > 15) {
              ctx.fillStyle = '#facc15';
              ctx.fillRect(cx - split, cy - 56, split * 2, 12);
            }
            drawCenterText(ctx, 'CRUNCH', cx + jitter, cy + 4, 'bold 26px "Jersey 10", monospace', '#fef08a');
            drawCenterText(ctx, 'CHIPS', cx + jitter, cy + 26, 'bold 20px "Jersey 10", monospace', '#ffffff');

            drawMeter(ctx, w * 0.16, 86, w * 0.68, 15, noise / 100, noise > 70 ? '#ef4444' : '#22c55e', 'CRINKLE NOISE');
            drawMeter(ctx, w * 0.16, h - 72, w * 0.68, 14, opened / 100, '#38bdf8', `OPENED: ${Math.floor(opened)}%`);

            if (!api.isDocket) {
              drawGoalBadge(ctx, w, `TIME: ${Math.max(0, timeLeft).toFixed(1)}s`, timeLeft < 1.5 ? '#ef4444' : '#fbbf24');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. FAKE TYPING MASH (Strict A -> SPACE/S -> D Order • Wrong Cuts Bar in Half!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-fake-typing',
      title: 'FAKE TYPING MASH',
      desc: 'Type A → SPACE (or S) → D in exact order fast! Wrong key cuts your credibility in half!',
      command: 'A → SPACE → D!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'TYPE [A] → [SPACE / S] → [D] IN ORDER (OR TAP LEFT / MID / RIGHT)',
      create(api) {
        const goalKeys = api.mode === 'turbo' ? 15 : 12;
        const sample = 'HOLDING: RES IPSA LOQUITUR ESTABLISHES PRIMA FACIE BREACH UNDER RULE 403 BALANCING AND PROXIMATE CAUSE.';
        let step = 0; // 0 = A, 1 = SPACE/S, 2 = D
        let typed = 0;
        let credibility = 72;
        let wrongFlash = 0;

        return {
          update(dt, inp, w, h) {
            wrongFlash = Math.max(0, wrongFlash - dt * 4);
            if (api.payoff) return;

            // Credibility drops fast!
            const drain = (34 + typed * 1.1) * api.speed;
            credibility -= drain * dt;
            if (credibility <= 0) {
              credibility = 0;
              api.fx?.text(w / 2, h * 0.45, 'BUSTED!', '#ef4444');
              api.lose();
              return;
            }

            let pressed = -1;
            if (inp.pointerJustDown) {
              pressed = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            } else if (inp.leftJustPressed) pressed = 0;
            else if (inp.downJustPressed || inp.actionJustPressed) pressed = 1;
            else if (inp.rightJustPressed) pressed = 2;

            if (pressed >= 0) {
              if (pressed === step) {
                step = (step + 1) % 3;
                typed++;
                credibility = Math.min(100, credibility + 13);
                api.addScore(45);
                api.sfx('blip');
                api.fx?.burst(w * (0.25 + pressed * 0.25), h - 115, '#22c55e', 6, 90);
                if (api.isDocket && typed >= goalKeys) api.win();
              } else {
                // Out of order -> cuts credibility bar in HALF!
                credibility = Math.max(2, credibility * 0.5);
                wrongFlash = 1;
                api.shake();
                api.sfx('hit');
                api.fx?.text(w / 2, h * 0.45, 'TYPO! -50%!', '#ef4444');
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = wrongFlash > 0 ? '#fee2e2' : '#f8fafc';
            ctx.fillRect(0, 0, w, h);

            // Fake Google Doc Header
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(0, 0, w, 52);
            drawCenterText(ctx, 'LECTURE_NOTES.DOC', w / 2, 34, 'bold 12px "Silkscreen", monospace', '#ffffff');

            // Professor peeking over the top-right corner
            api.drawProf(ctx, w - 34, 98, 1.15, credibility < 35 ? 'coldcall' : 'squint');

            // Typed text preview
            const chars = Math.min(sample.length, typed * 5);
            const txt = sample.slice(0, chars) + (Math.floor(performance.now() / 250) % 2 === 0 ? '|' : '');
            ctx.fillStyle = '#1e293b';
            ctx.font = 'bold 14px monospace';
            ctx.fillText(txt.slice(0, 28), 18, 98);
            ctx.fillText(txt.slice(28, 56), 18, 120);
            ctx.fillText(txt.slice(56, 84), 18, 142);

            // 3 Ordered Keycaps: [A] -> [SPACE/S] -> [D]
            const labels = ['[ A ]', '[SPACE/S]', '[ D ]'];
            const kw = (w - 48) / 3;
            const ky = h - 138;
            labels.forEach((lbl, i) => {
              const bx = 14 + i * (kw + 10);
              const active = step === i;
              ctx.fillStyle = active ? '#22c55e' : '#cbd5e1';
              ctx.fillRect(bx, ky + (active ? -4 : 0), kw, 48);
              ctx.strokeStyle = '#0f172a';
              ctx.lineWidth = active ? 3 : 1.5;
              ctx.strokeRect(bx, ky + (active ? -4 : 0), kw, 48);
              drawCenterText(ctx, lbl, bx + kw / 2, ky + 30 + (active ? -4 : 0), 'bold 15px "Jersey 10", monospace', '#0f172a');
            });

            drawMeter(ctx, w * 0.14, h - 72, w * 0.72, 16, credibility / 100, credibility < 35 ? '#ef4444' : '#2563eb', api.isDocket ? `KEYS ${typed}/${goalKeys} • CREDIBILITY` : 'CREDIBILITY (DROP FAST!)');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. GAVEL SLAM (Centered Gavel Strike + Wood Splinters & Shockwaves)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-gavel-slam',
      title: 'GAVEL SLAM',
      desc: 'Slam the oak gavel dead-center on the sound block inside the gold sweet spot!',
      command: 'ORDER IN COURT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN POINTER HITS GOLD ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let cursor = 0.1, dir = 1, speed = 1.2 * api.speed;
        let zoneX = 0.5, zoneW = api.mode === 'turbo' ? 0.16 : 0.22;
        let slams = 0, slamAnim = 0;

        return {
          update(dt, inp, w, h) {
            slamAnim = Math.max(0, slamAnim - dt * 4.5);
            if (api.payoff) return;

            cursor += dir * speed * dt;
            if (cursor < 0.05) { cursor = 0.05; dir = 1; }
            if (cursor > 0.95) { cursor = 0.95; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              slamAnim = 1;
              const bx = w / 2, by = h * 0.62;
              if (Math.abs(cursor - zoneX) <= zoneW / 2) {
                slams++;
                api.addScore(120);
                api.sfx('slam');
                api.shake();
                api.fx?.burst(bx, by - 10, ['#fbbf24', '#d97706', '#ffffff'], 18, 170);
                api.fx?.ring(bx, by - 10, '#fbbf24', 72);
                api.fx?.text(bx, by - 58, 'ORDER!!', '#fbbf24');
                speed = Math.min(2.65, speed + 0.18);
                zoneW = Math.max(0.11, zoneW - 0.015);
                zoneX = 0.22 + api.rng() * 0.56;
                if (api.isDocket && slams >= goal) api.win();
              } else {
                api.fx?.burst(bx, by - 10, '#ef4444', 18, 160);
                api.fx?.text(bx, by - 58, 'MISTRIAL!', '#ef4444');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#24160f';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#472c1b';
            ctx.fillRect(0, h * 0.62, w, h * 0.38);
            ctx.fillStyle = '#2e1b10';
            ctx.fillRect(0, h * 0.62, w, 6);

            // Sound Block centered at (bx, by)
            const bx = w / 2, by = h * 0.62;
            ctx.fillStyle = '#92400e';
            ctx.fillRect(bx - 42, by - 12, 84, 16);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(bx - 36, by - 15, 72, 6);

            // Perfectly centered Gavel Swing: pivot at (bx + 74, by - 26), head lands at (bx, by - 15)!
            ctx.save();
            ctx.translate(bx + 74, by - 26);
            const rot = slamAnim > 0.25 ? 0.0 : -0.88;
            ctx.rotate(rot);
            // Handle extending left from pivot to x = -74
            ctx.fillStyle = '#b45309';
            ctx.fillRect(-74, -5, 74, 10);
            // Gavel Head centered directly at x = -74 (lands dead-center on sound block!)
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-91, -20, 34, 34);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(-85, -20, 5, 34);
            ctx.fillRect(-68, -20, 5, 34);
            ctx.restore();

            // Timing Bar
            const barX = w * 0.12, barW = w * 0.76, barY = h * 0.78;
            ctx.fillStyle = '#0f172a'; ctx.fillRect(barX, barY, barW, 22);
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(barX + (zoneX - zoneW / 2) * barW, barY + 2, zoneW * barW, 18);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(barX + cursor * barW - 4, barY - 4, 8, 30);

            if (api.isDocket) drawGoalBadge(ctx, w, `SLAMS ${slams}/${goal}`, '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. CROSS-EXAM IMPEACH (Time-Drain Mode: Wrong Cuts Time, Right Adds Time!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-cross-exam',
      title: 'CROSS-EXAM IMPEACH',
      desc: 'Compare Exhibit A to the witness! Correct answers add time; wrong answers slash your clock!',
      command: 'SPOT THE LIE!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT = TRUE • D / TAP RIGHT = IMPEACH!',
      create(api) {
        const pairs = [
          ['BLUE SEDAN', 'RED SEDAN'], ['9:00 PM', '11:30 PM'], ['SIGNED DEED', 'UNSIGNED COPY'],
          ['RAINING HARD', 'CLEAR SKIES'], ['EAST GATE', 'WEST GATE'], ['$5,000 CHECK', '$500 CASH'],
          ['FRONT DOOR', 'BACK ALLEY'], ['TWO WITNESSES', 'ALONE INSIDE']
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let exhibit = '', testimony = '', isLie = false, solved = 0;
        let clock = 5.5, maxClock = 7.0, stampTxt = '', stampCol = '#4ade80', stampT = 0;

        function nextPrompt() {
          const p = pairs[Math.floor(api.rng() * pairs.length)];
          exhibit = p[0];
          isLie = api.rng() > 0.45;
          testimony = isLie ? p[1] : p[0];
        }
        nextPrompt();

        return {
          update(dt, inp, w, h) {
            stampT = Math.max(0, stampT - dt * 3);
            if (api.payoff) return;

            clock -= dt * api.speed;
            if (clock <= 0) {
              clock = 0;
              api.fx?.text(w / 2, h * 0.45, 'TIME UP!', '#ef4444');
              api.lose();
              return;
            }

            let pick = null;
            if (inp.leftJustPressed) pick = false;
            else if (inp.rightJustPressed) pick = true;

            if (pick !== null) {
              if (pick === isLie) {
                solved++;
                clock = Math.min(maxClock, clock + 1.45); // Correct adds time!
                stampTxt = isLie ? 'IMPEACHED! +1.5s' : 'VERIFIED! +1.5s';
                stampCol = '#4ade80';
                stampT = 1;
                api.addScore(110);
                api.fx?.burst(w / 2, 175, '#4ade80', 14, 150);
                api.sfx(isLie ? 'slam' : 'score');
                if (api.isDocket && solved >= goal) api.win();
                else nextPrompt();
              } else {
                // Wrong cuts time significantly instead of instant death!
                clock = Math.max(0, clock - 2.4);
                stampTxt = 'OVERRULED! -2.4s';
                stampCol = '#ef4444';
                stampT = 1;
                api.shake();
                api.sfx('hit');
                if (clock <= 0) { api.lose(); return; }
                nextPrompt();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);

            // Exhibit A
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(w * 0.12, 82, w * 0.76, 52);
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.12, 82, w * 0.76, 52);
            drawCenterText(ctx, 'SIGNED EXHIBIT A:', w / 2, 99, 'bold 9px "Silkscreen", monospace', '#92400e');
            drawCenterText(ctx, exhibit, w / 2, 124, 'bold 25px "Jersey 10", monospace', '#1c1917');

            // Witness Box
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.12, 146, w * 0.76, 52);
            ctx.strokeStyle = '#38bdf8';
            ctx.strokeRect(w * 0.12, 146, w * 0.76, 52);
            drawCenterText(ctx, 'WITNESS SAYS:', w / 2, 163, 'bold 9px "Silkscreen", monospace', '#38bdf8');
            drawCenterText(ctx, `"${testimony}"`, w / 2, 188, 'bold 25px "Jersey 10", monospace', '#ffffff');

            // Clock Bar
            drawMeter(ctx, w * 0.14, h - 148, w * 0.72, 14, clock / maxClock, clock < 2 ? '#ef4444' : '#fbbf24', `TIME: ${clock.toFixed(1)}s`);

            // Buttons
            const bw = Math.min(136, w * 0.39), by = h - 118;
            ctx.fillStyle = '#15803d'; ctx.fillRect(w / 2 - bw - 10, by, bw, 46);
            ctx.fillStyle = '#b91c1c'; ctx.fillRect(w / 2 + 10, by, bw, 46);
            drawCenterText(ctx, '[A] TRUE', w / 2 - bw / 2 - 10, by + 30, 'bold 20px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, '[D] IMPEACH!', w / 2 + bw / 2 + 10, by + 30, 'bold 20px "Jersey 10", monospace', '#ffffff');

            if (stampT > 0) {
              drawCenterText(ctx, stampTxt, w / 2, 224, 'bold 24px "Jersey 10", monospace', stampCol);
            }

            if (api.isDocket) drawGoalBadge(ctx, w, `VERIFIED ${solved}/${goal}`, '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. NOTE PASS (Way Faster • Real Characters • Player's Arm Aim Indicator)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-note-pass',
      title: 'NOTE PASS',
      desc: 'Swing your arm to flick a folded paper note at high speed to your friend—dodge the pacing Professor!',
      command: 'PASS THE NOTE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLICK NOTE WITH YOUR ARM',
      create(api) {
        let aim = 0, aimDir = 1, note = null;
        let targetX = 0.5, targetDir = 1;
        let blockerX = 0.35, blockerDir = 1;

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;

            targetX += targetDir * 0.52 * api.speed * dt;
            if (targetX < 0.2 || targetX > 0.8) targetDir *= -1;

            blockerX += blockerDir * 0.72 * api.speed * dt;
            if (blockerX < 0.18 || blockerX > 0.82) blockerDir *= -1;

            if (!note) {
              aim += aimDir * 3.1 * api.speed * dt; // Much faster aim sweep!
              if (aim < -0.95) { aim = -0.95; aimDir = 1; }
              if (aim > 0.95) { aim = 0.95; aimDir = -1; }
              if (inp.actionJustPressed || inp.pointerJustDown) {
                const spd = 680 * api.speed; // Way faster note!
                note = { x: w / 2 + Math.sin(aim) * 34, y: h - 78 - Math.cos(aim) * 34, vx: Math.sin(aim) * spd, vy: -Math.cos(aim) * spd, rot: 0 };
                api.sfx('jump');
              }
            } else {
              note.x += note.vx * dt;
              note.y += note.vy * dt;
              note.rot += 16 * dt;
              if (note.x < 16 || note.x > w - 16) {
                note.vx *= -1;
                api.fx?.burst(note.x, note.y, '#fef08a', 6, 90);
                api.sfx('blip');
              }

              // Professor intercepts
              if (Math.abs(note.x - blockerX * w) < 28 && Math.abs(note.y - h * 0.48) < 26) {
                api.fx?.burst(note.x, note.y, '#ef4444', 18, 170);
                api.fx?.text(note.x, note.y - 20, 'INTERCEPTED!', '#ef4444');
                api.lose();
                return;
              }

              // Friend catches!
              if (Math.abs(note.x - targetX * w) < 34 && note.y < 118) {
                api.addScore(150);
                api.fx?.burst(targetX * w, 96, '#4ade80', 18, 160);
                api.fx?.text(targetX * w, 82, 'CAUGHT!', '#4ade80');
                note = null;
                if (api.isDocket) api.win();
                else api.sfx('win');
                return;
              }

              if (note.y < 40) {
                note = null;
                api.sfx('hit');
                if (!api.isDocket) api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#24170f';
            ctx.fillRect(0, 0, w, h);

            // Lecture hall wooden row dividers
            ctx.fillStyle = '#3b2416';
            ctx.fillRect(0, 114, w, 10);
            ctx.fillRect(0, h * 0.56, w, 10);

            // Friend Character at top desk (not a box!)
            const tx = targetX * w;
            api.drawAvatar(ctx, tx, 114, 1.3, 'celebrate');
            drawCenterText(ctx, 'FRIEND', tx, 66, 'bold 9px "Silkscreen", monospace', '#4ade80');

            // Patrolling Professor Character in mid-aisle
            api.drawProf(ctx, blockerX * w, h * 0.52, 1.45, 'patrol');

            // Player's Arm as the Aiming Indicator!
            const baseX = w / 2, baseY = h - 54;
            ctx.save();
            ctx.translate(baseX, baseY);
            ctx.rotate(aim);
            // Sleeve
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(-8, -36, 16, 36);
            // Forearm & Hand
            ctx.fillStyle = '#f0c29e';
            ctx.fillRect(-6, -54, 12, 20);
            ctx.beginPath(); ctx.arc(0, -56, 7, 0, Math.PI * 2); ctx.fill();
            // Folded paper triangle held in hand before flick
            if (!note) {
              ctx.fillStyle = '#f7eb9c';
              ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(-8, -56); ctx.lineTo(8, -56); ctx.closePath(); ctx.fill();
            }
            ctx.restore();

            // Spinning folded note in flight
            if (note) {
              ctx.save();
              ctx.translate(note.x, note.y);
              ctx.rotate(note.rot);
              ctx.fillStyle = '#f7eb9c';
              ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-9, 8); ctx.lineTo(9, 8); ctx.closePath(); ctx.fill();
              ctx.restore();
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. SNOOZE CATCHER (Escalating Mash Speed the Longer You Last!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-snooze-catcher',
      title: 'SNOOZE CATCHER',
      desc: 'Fight off 8 AM lecture drowsiness—the longer you last, the faster you must mash to stay awake!',
      command: 'STAY AWAKE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP FASTER AS DROWSINESS ESCALATES',
      create(api) {
        let awake = 70, survived = 0, zzzs = [];
        const winSec = api.mode === 'turbo' ? 2.6 : 3.2;

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;
            survived += dt;

            // Exponentially escalating drowsiness drain!
            const drain = (24 + survived * 7.5 + survived * survived * 0.8) * api.speed;
            awake -= drain * dt;

            if (api.rng() < 0.1) zzzs.push({ x: 40 + api.rng() * (w - 80), y: h - 70, vy: 62 });
            for (let i = zzzs.length - 1; i >= 0; i--) {
              zzzs[i].y -= zzzs[i].vy * dt;
              if (zzzs[i].y < 50) zzzs.splice(i, 1);
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              awake = Math.min(100, awake + 15);
              api.addScore(30);
              api.sfx('blip');
              if (zzzs.length) zzzs.pop();
            }

            if (awake <= 0) {
              awake = 0;
              api.fx?.text(w / 2, h / 2, 'Zzz... ASLEEP!', '#93c5fd');
              api.lose();
              return;
            }
            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1f4232';
            ctx.fillRect(0, 0, w, h);

            const sway = Math.sin(survived * 2.5) * 8;
            drawCenterText(ctx, 'RULE AGAINST PERPETUITIES...', w / 2 + sway, h * 0.45, 'bold 16px "DotGothic16", monospace', 'rgba(255,255,255,0.45)');
            drawCenterText(ctx, 'VESTS WITHIN 21 YEARS...', w / 2 - sway, h * 0.54, 'bold 13px "DotGothic16", monospace', 'rgba(255,255,255,0.3)');

            zzzs.forEach((z) => drawCenterText(ctx, 'Zzz', z.x, z.y, 'bold 18px "Jersey 10", monospace', '#93c5fd'));

            const shut = (1 - clamp(awake / 100, 0, 1)) * (h * 0.5);
            ctx.fillStyle = '#05070c';
            ctx.fillRect(0, 0, w, shut);
            ctx.fillRect(0, h - shut, w, shut);

            drawGoalBadge(ctx, w, api.isDocket ? `AWAKE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : `ALERT: ${Math.ceil(awake)}%`, awake < 35 ? '#ef4444' : '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. CHALKBOARD BLINDSPOT (Fast Exposure + Real Sitting Person + Classroom)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-blindspot',
      title: 'CHALKBOARD BLINDSPOT',
      desc: 'Slide behind your tall classmate’s shadow in the lecture hall—exposure spikes fast if spotted!',
      command: 'STAY HIDDEN!',
      mobileControl: 'hold-lr',
      controlsHint: 'A/D OR HOLD LEFT/RIGHT HALF TO STAY IN SHADOW',
      create(api) {
        let px = 0.5, profX = 0.5, profDir = 1, exposed = 0, survived = 0;
        const winSec = api.mode === 'turbo' ? 2.6 : 3.0;

        return {
          update(dt, inp, w) {
            if (api.payoff) return;
            survived += dt;
            profX += profDir * 0.42 * api.speed * dt;
            if (profX < 0.18 || profX > 0.82) profDir *= -1;

            if (inp.left) px -= 0.78 * dt;
            if (inp.right) px += 0.78 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.14, 0.86);

            const shadowCenter = 0.5 + (0.5 - profX) * 0.72;
            const hidden = Math.abs(px - shadowCenter) < 0.135;

            if (hidden) {
              exposed = Math.max(0, exposed - 42 * dt);
              api.addScore(Math.ceil(95 * dt));
            } else {
              exposed += 125 * api.speed * dt; // Spikes MUCH faster when exposed!
            }

            if (exposed >= 100) {
              exposed = 100;
              api.fx?.text(px * w, 240, 'SPOTTED!!', '#ef4444');
              api.lose();
              return;
            }
            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Classroom wood floor & green chalkboard at front
            ctx.fillStyle = '#3b281c';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#1f4232';
            ctx.fillRect(w * 0.14, 52, w * 0.72, 42);
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
            ctx.strokeRect(w * 0.14, 52, w * 0.72, 42);

            // Wooden student desk rows
            ctx.fillStyle = '#593a24';
            ctx.fillRect(0, h * 0.48, w, 16);
            ctx.fillRect(0, h - 82, w, 16);

            const shadowCenter = (0.5 + (0.5 - profX) * 0.72) * w;

            // Safe dark blindspot shadow cast behind the tall classmate
            ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
            ctx.beginPath();
            ctx.moveTo(w * 0.5 - 24, h * 0.48);
            ctx.lineTo(w * 0.5 + 24, h * 0.48);
            ctx.lineTo(shadowCenter + 54, h);
            ctx.lineTo(shadowCenter - 54, h);
            ctx.closePath();
            ctx.fill();

            // Professor pacing at front
            api.drawProf(ctx, profX * w, 128, 1.4, exposed > 35 ? 'coldcall' : 'patrol');

            // Actual Tall Classmate sitting in front row (not a box!)
            const tx = w * 0.5, ty = h * 0.48;
            ctx.fillStyle = '#1e3a8a'; // Hoodie shoulders
            ctx.fillRect(tx - 24, ty - 26, 48, 28);
            ctx.fillStyle = '#e4b087'; // Neck & Head
            ctx.fillRect(tx - 12, ty - 48, 24, 24);
            ctx.fillStyle = '#1c1917'; // Tall curly hair
            ctx.beginPath(); ctx.arc(tx, ty - 48, 15, Math.PI, Math.PI * 2); ctx.fill();
            ctx.fillRect(tx - 14, ty - 50, 28, 14);

            // Your student avatar sliding in back row
            api.drawAvatar(ctx, px * w, h - 62, 1.65, exposed > 35 ? 'squint' : 'calm');

            drawMeter(ctx, w * 0.2, 76, w * 0.6, 12, exposed / 100, exposed > 50 ? '#ef4444' : '#22c55e', api.isDocket ? `HIDE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'EXPOSURE');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. JURY SWAY (UNIQUE: Sweeping Spotlight — Tap ONLY on Red Jurors!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-jury-sway',
      title: 'JURY SWAY',
      desc: 'Lock eyes with undecided RED jurors as the spotlight sweeps across the box—never over-argue a GREEN juror!',
      command: 'FLIP THE JURY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN SPOTLIGHT HITS A RED JUROR',
      create(api) {
        const count = 6;
        const jurors = Array.from({ length: count }, () => false); // false = red/undecided, true = green/swayed
        let spot = 0; // 0..5.99
        let dir = 1;
        let speed = (3.4 + (api.mode === 'turbo' ? 0.9 : 0)) * api.speed;

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;

            spot += dir * speed * dt;
            if (spot < 0) { spot = 0; dir = 1; }
            if (spot > count - 0.01) { spot = count - 0.01; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const idx = Math.floor(spot);
              const boxW = Math.min(300, w - 36);
              const jx = (w - boxW) / 2 + idx * (boxW / count) + (boxW / count) / 2;

              if (!jurors[idx]) {
                jurors[idx] = true;
                api.addScore(100);
                api.fx?.burst(jx, 140, '#4ade80', 12, 130);
                api.sfx('score');
                speed = Math.min(6.4, speed + 0.25);

                if (jurors.every(Boolean)) {
                  api.addScore(200);
                  if (api.isDocket) api.win();
                  else {
                    api.sfx('win');
                    jurors.fill(false);
                  }
                }
              } else {
                // Tapping an already-swayed juror loses them!
                jurors[idx] = false;
                api.shake();
                api.sfx('hit');
                api.fx?.text(jx, 118, 'OVER-ARGUED!', '#ef4444');
                if (!api.isDocket) api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1b1410';
            ctx.fillRect(0, 0, w, h);

            const boxW = Math.min(300, w - 36);
            const sx = (w - boxW) / 2;
            const step = boxW / count;
            const activeIdx = Math.floor(spot);

            // Wooden Jury Box
            ctx.fillStyle = '#4a2e1b';
            ctx.fillRect(sx - 8, 108, boxW + 16, 86);

            // Sweeping Gold Spotlight Cone
            const spotX = sx + activeIdx * step + step / 2;
            ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
            ctx.beginPath();
            ctx.moveTo(w / 2, h - 68);
            ctx.lineTo(spotX - step * 0.55, 108);
            ctx.lineTo(spotX + step * 0.55, 108);
            ctx.closePath(); ctx.fill();

            jurors.forEach((swayed, i) => {
              const jx = sx + i * step + step / 2;
              const isLit = i === activeIdx;
              ctx.fillStyle = swayed ? '#22c55e' : '#ef4444';
              ctx.fillRect(jx - 14, 138, 28, 36);
              ctx.fillStyle = '#fde68a';
              ctx.fillRect(jx - 9, 120, 18, 16);
              if (isLit) {
                ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
                ctx.strokeRect(jx - 18, 114, 36, 66);
              }
              drawCenterText(ctx, swayed ? '✓' : '?', jx, 160, 'bold 14px "Silkscreen", monospace', '#0f172a');
            });

            api.drawAvatar(ctx, w / 2, h - 54, 1.8, 'celebrate');
            const flipped = jurors.filter(Boolean).length;
            drawGoalBadge(ctx, w, `JURORS SWAYED: ${flipped}/${count}`, '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. EXHIBIT SHREDDER (UNIQUE: Conveyor Feed — Hold to Shred Red, Release for Green!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-exhibit-shred',
      title: 'EXHIBIT SHREDDER',
      desc: 'Documents feed into the shredder! HOLD to shred RED memos—RELEASE to let GREEN exhibits pass safely!',
      command: 'HOLD = SHRED RED!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO SHRED RED • RELEASE FOR GREEN',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let docs = [{ x: 1.05, red: true, done: false }];
        let spawnT = 0.9;
        let shredded = 0;
        let bladeSpin = 0;

        return {
          update(dt, inp, w, h) {
            const active = inp.action || inp.pointerDown;
            if (active) bladeSpin += dt * 24;
            if (api.payoff) return;

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.92 / api.speed);
              docs.push({ x: 1.08, red: api.rng() < 0.62, done: false });
            }

            const shredX = 0.34;
            for (let i = docs.length - 1; i >= 0; i--) {
              const d = docs[i];
              d.x -= (0.48 * api.speed) * dt;

              if (!d.done && Math.abs(d.x - shredX) < 0.065) {
                if (active) {
                  d.done = true;
                  docs.splice(i, 1);
                  if (d.red) {
                    shredded++;
                    api.addScore(110);
                    api.fx?.burst(shredX * w, h * 0.62, ['#ef4444', '#ffffff'], 16, 160);
                    api.sfx('score');
                    if (api.isDocket && shredded >= goal) { api.win(); return; }
                  } else {
                    api.fx?.burst(shredX * w, h * 0.56, '#22c55e', 20, 170);
                    api.fx?.text(shredX * w, h * 0.42, 'SHREDDED EVIDENCE!', '#ef4444');
                    api.lose();
                    return;
                  }
                  continue;
                }
              }

              if (d.x < shredX - 0.12 && !d.done) {
                d.done = true;
                if (d.red) {
                  api.fx?.text(shredX * w, h * 0.42, 'LEAKED RED MEMO!', '#ef4444');
                  api.lose();
                  return;
                } else {
                  api.addScore(50);
                  api.sfx('blip');
                }
              }
              if (d.x < -0.15) docs.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const beltY = h * 0.54;
            // Conveyor belt
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, beltY + 14, w, 18);

            const sx = w * 0.34;
            const running = bladeSpin > 0 && (Math.floor(bladeSpin) % 2 === 0);

            // Shredder Machine housing
            ctx.fillStyle = '#475569';
            ctx.fillRect(sx - 34, beltY - 26, 68, 86);
            ctx.fillStyle = running ? '#ef4444' : '#020617';
            ctx.fillRect(sx - 26, beltY - 12, 52, 22);
            drawCenterText(ctx, running ? 'SHREDDING' : 'BYPASS', sx, beltY + 46, 'bold 8px "Silkscreen", monospace', running ? '#fca5a5' : '#94a3b8');

            // Feeding Documents
            docs.forEach((d) => {
              const dx = d.x * w;
              ctx.fillStyle = d.red ? '#ef4444' : '#22c55e';
              ctx.fillRect(dx - 20, beltY - 24, 40, 36);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(dx - 14, beltY - 16, 28, 4);
              drawCenterText(ctx, d.red ? 'REDACT' : 'KEEP', dx, beltY + 4, 'bold 8px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, api.isDocket ? `SHREDDED ${shredded}/${goal}` : 'HOLD = SHRED RED!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. ALT-TAB PANIC (Play a Mini-Runner Inside Your Laptop • Hands Off When Prof Looks!)
       ---------------------------------------------------------------------- */
    {
      id: 'p02-alttab-panic',
      title: 'ALT-TAB PANIC',
      desc: 'Play the mini arcade runner on your laptop—freeze hands-off to Alt-Tab whenever the Prof turns!',
      command: 'PLAY & ALT-TAB!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'TAP SPACE / SCREEN TO JUMP COINS • HANDS OFF WHEN WATCHED!',
      create(api) {
        let state = 'safe'; // 'safe' | 'warn' | 'watch'
        let stateT = 1.2 + api.rng() * 0.8;
        let runnerY = 0, runnerVy = 0;
        let coinX = 0.85, coins = 0;
        const goalCoins = api.mode === 'turbo' ? 3 : 2;

        return {
          update(dt, inp, w, h) {
            if (api.payoff) return;

            stateT -= dt * api.speed;
            if (stateT <= 0) {
              if (state === 'safe') { state = 'warn'; stateT = 0.55; api.sfx('tick'); }
              else if (state === 'warn') { state = 'watch'; stateT = 0.85 + api.rng() * 0.45; }
              else { state = 'safe'; stateT = 1.25 + api.rng() * 0.85; }
            }

            const tapped = inp.actionJustPressed || inp.pointerJustDown;
            if (tapped) {
              if (state === 'watch') {
                api.fx?.text(w / 2, h * 0.42, 'CAUGHT GAMING!!', '#ef4444');
                api.lose();
                return;
              }
              if (runnerY === 0) {
                runnerVy = 210;
                api.sfx('jump');
              }
            }

            // Mini-game inside the laptop runs when safe/warn!
            if (state !== 'watch') {
              runnerY += runnerVy * dt;
              if (runnerY > 0) runnerVy -= 680 * dt;
              if (runnerY < 0) { runnerY = 0; runnerVy = 0; }

              coinX -= 0.72 * api.speed * dt;
              if (coinX < 0.08) coinX = 0.94;

              if (Math.abs(coinX - 0.28) < 0.09 && runnerY > 14) {
                coins++;
                coinX = 0.95;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && coins >= goalCoins) api.win();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = state === 'watch' ? '#3b0d0d' : '#172030';
            ctx.fillRect(0, 0, w, h);

            api.drawProf(ctx, w / 2, h * 0.44, 2.0, state === 'watch' ? 'coldcall' : (state === 'warn' ? 'squint' : 'calm'));

            const bannerCol = state === 'watch' ? '#ef4444' : (state === 'warn' ? '#fbbf24' : '#22c55e');
            const bannerTxt = state === 'watch' ? 'WATCHING! HANDS OFF!' : (state === 'warn' ? 'TURNING AROUND...!' : 'SAFE — JUMP FOR COINS!');
            drawGoalBadge(ctx, w, bannerTxt, bannerCol);

            // Mini-Laptop Screen Frame at bottom (Meta reference to Dewey's Alt-Tab Arcade!)
            const lx = w / 2 - 110, ly = h * 0.54, lw = 220, lh = 104;
            ctx.fillStyle = '#334155'; ctx.fillRect(lx - 6, ly - 6, lw + 12, lh + 12);

            if (state === 'watch') {
              // Auto Alt-Tabbed to Fake Google Doc!
              ctx.fillStyle = '#f8fafc'; ctx.fillRect(lx, ly, lw, lh);
              ctx.fillStyle = '#2563eb'; ctx.fillRect(lx, ly, lw, 16);
              drawCenterText(ctx, 'TORTS_OUTLINE.DOC', lx + lw / 2, ly + 12, 'bold 8px monospace', '#ffffff');
              ctx.fillStyle = '#94a3b8';
              for (let r = 0; r < 5; r++) ctx.fillRect(lx + 12, ly + 26 + r * 14, lw - 24 - (r % 2) * 30, 5);
            } else {
              // Live Mini-Arcade Runner!
              ctx.fillStyle = '#090d16'; ctx.fillRect(lx, ly, lw, lh);
              ctx.fillStyle = '#2dd4bf'; ctx.fillRect(lx, ly + lh - 18, lw, 3);
              // Jumping mini-runner
              ctx.fillStyle = '#2dd4bf';
              ctx.fillRect(lx + lw * 0.25, ly + lh - 32 - runnerY, 14, 14);
              // High floating gold coin (jump to grab!)
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.arc(lx + lw * coinX, ly + lh - 52, 7, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, `COINS: ${coins}${api.isDocket ? '/' + goalCoins : ''}`, lx + lw / 2, ly + 16, 'bold 9px "Silkscreen", monospace', '#fbbf24');
            }
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-02',
    num: 'P02',
    name: 'Law School & Courtroom Chaos',
    accent: '#38bdf8',
    games: GAMES
  });
})();
