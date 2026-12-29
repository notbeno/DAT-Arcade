/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 03: COURTROOM CHAOS (10 GAMES)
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.82)';
    ctx.fillRect(w / 2 - 78, 52, 156, 22);
    ctx.strokeStyle = color || '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 78, 52, 156, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#f59e0b';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. GAVEL SLAM
       ---------------------------------------------------------------------- */
    {
      id: 'p03-gavel-slam',
      title: 'GAVEL SLAM',
      desc: 'Slam the oak gavel right inside the gold sweet spot to restore order in the court.',
      command: 'ORDER IN COURT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN POINTER HITS GOLD ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let cursor = 0.1;
        let dir = 1;
        let speed = 1.15 * api.speed;
        let zoneX = 0.5;
        let zoneW = api.mode === 'turbo' ? 0.16 : 0.22;
        let slams = 0;
        let slamAnim = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            slamAnim = Math.max(0, slamAnim - dt * 4);
            cursor += dir * speed * dt;
            if (cursor < 0.05) { cursor = 0.05; dir = 1; }
            if (cursor > 0.95) { cursor = 0.95; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              slamAnim = 1;
              if (Math.abs(cursor - zoneX) <= zoneW / 2) {
                slams++;
                api.addScore(120);
                api.sfx('slam');
                api.shake();
                speed = Math.min(2.6, speed + 0.18);
                zoneW = Math.max(0.11, zoneW - 0.015);
                zoneX = 0.22 + api.rng() * 0.56;
                if (api.isDocket && slams >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#24160f';
            ctx.fillRect(0, 0, w, h);

            // Wood bench backdrop
            ctx.fillStyle = '#472c1b';
            ctx.fillRect(0, h * 0.62, w, h * 0.38);
            ctx.fillStyle = '#2e1b10';
            ctx.fillRect(0, h * 0.62, w, 6);

            // Strike sound block
            const bx = w / 2;
            const by = h * 0.62;
            ctx.fillStyle = '#92400e';
            ctx.fillRect(bx - 42, by - 12, 84, 16);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(bx - 36, by - 15, 72, 6);

            // Animated wooden gavel
            ctx.save();
            ctx.translate(bx + 54, by - 26);
            const rot = slamAnim > 0.2 ? -0.15 : -0.92;
            ctx.rotate(rot);
            ctx.fillStyle = '#b45309';
            ctx.fillRect(-76, -6, 78, 10);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-94, -22, 34, 42);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(-86, -22, 6, 42);
            ctx.fillRect(-72, -22, 6, 42);
            ctx.restore();

            if (slamAnim > 0.3) {
              drawCenterText(ctx, 'ORDER!', bx, by - 78, 'bold 42px "Jersey 10", monospace', '#fbbf24');
            }

            // Timing bar
            const barX = w * 0.12;
            const barW = w * 0.76;
            const barY = h * 0.78;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(barX, barY, barW, 22);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(barX + (zoneX - zoneW / 2) * barW, barY + 2, zoneW * barW, 18);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(barX + cursor * barW - 4, barY - 4, 8, 30);

            if (api.isDocket) drawGoalBadge(ctx, w, `SLAMS ${slams}/${goal}`, '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. OBJECTION SNIPE
       ---------------------------------------------------------------------- */
    {
      id: 'p03-objection-snipe',
      title: 'OBJECTION SNIPE',
      desc: 'Object to illegal testimony like HEARSAY and LEADING—let valid FACTS pass to the jury!',
      command: 'OBJECT BAD!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP ONLY ON RED OBJECTIONABLE STATEMENTS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const pool = [
          { txt: 'HEARSAY!', bad: true },
          { txt: 'LEADING!', bad: true },
          { txt: 'SPECULATION!', bad: true },
          { txt: 'BADGERING!', bad: true },
          { txt: 'DIRECT FACT', bad: false },
          { txt: 'STIPULATED', bad: false }
        ];
        let bubbles = [];
        let spawnT = 0.25;
        let caught = 0;
        let objFlash = 0;
        let dead = false;

        function spawn(w) {
          const item = pool[Math.floor(api.rng() * (api.isDocket && caught === 0 ? 4 : pool.length))];
          bubbles.push({
            x: w + 40,
            y: 120 + api.rng() * 85,
            txt: item.txt,
            bad: item.bad,
            speed: (145 + api.rng() * 35) * api.speed
          });
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            objFlash = Math.max(0, objFlash - dt * 4);
            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (api.mode === 'turbo' ? 0.85 : 1.05) / Math.max(0.85, api.speed * 0.85);
              spawn(w);
            }

            for (let i = bubbles.length - 1; i >= 0; i--) {
              const b = bubbles[i];
              b.x -= b.speed * dt;
              if (b.x < 56) {
                if (b.bad) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                } else {
                  api.addScore(40);
                  bubbles.splice(i, 1);
                }
              }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              // Target leftmost bubble currently on screen
              let targetIdx = -1;
              let minX = Infinity;
              bubbles.forEach((b, idx) => {
                if (b.x < w - 10 && b.x < minX) { minX = b.x; targetIdx = idx; }
              });

              if (targetIdx >= 0) {
                const b = bubbles[targetIdx];
                if (b.bad) {
                  bubbles.splice(targetIdx, 1);
                  caught++;
                  objFlash = 1;
                  api.addScore(110);
                  api.sfx('slam');
                  api.shake();
                  if (api.isDocket && caught >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#18141f';
            ctx.fillRect(0, 0, w, h);

            // Left Jury Box danger line
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 0, 56, h);
            drawCenterText(ctx, 'JURY', 28, h / 2, 'bold 12px "Silkscreen", monospace', '#fbbf24');

            // Opposing counsel on right
            api.drawProf(ctx, w - 34, h - 62, 1.5, 'coldcall');

            bubbles.forEach((b) => {
              const bw = 124;
              const bh = 32;
              ctx.fillStyle = b.bad ? '#991b1b' : '#14532d';
              ctx.fillRect(b.x - bw / 2, b.y - bh / 2, bw, bh);
              ctx.strokeStyle = b.bad ? '#fca5a5' : '#86efac';
              ctx.lineWidth = 2;
              ctx.strokeRect(b.x - bw / 2, b.y - bh / 2, bw, bh);
              drawCenterText(ctx, b.txt, b.x, b.y + 5, 'bold 11px "Silkscreen", monospace', '#ffffff');
            });

            if (objFlash > 0) {
              drawCenterText(ctx, 'SUSTAINED!', w / 2, h - 84, 'bold 34px "Jersey 10", monospace', '#4ade80');
            }

            if (api.isDocket) drawGoalBadge(ctx, w, `OBJECTIONS ${caught}/${goal}`, '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. JURY SWAY
       ---------------------------------------------------------------------- */
    {
      id: 'p03-jury-sway',
      title: 'JURY SWAY',
      desc: 'Hammer your argument to flip all 6 jurors to your side before opposing counsel wins them over!',
      command: 'WIN THE JURY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO PERSUADE THE JURY',
      create(api) {
        let sway = 48; // 0..100, need 100 to win
        let rounds = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            const pushBack = (24 + rounds * 4) * api.speed;
            sway -= pushBack * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              sway += 10.5;
              api.addScore(15);
              api.sfx('blip');
            }

            if (sway <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (sway >= 100) {
              rounds++;
              api.addScore(250);
              api.sfx('win');
              if (api.isDocket) {
                api.win();
              } else {
                sway = 50;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1b1410';
            ctx.fillRect(0, 0, w, h);

            // Jury box with 6 pixel jurors
            const wonCount = Math.floor((sway / 100) * 6);
            const boxW = Math.min(300, w - 36);
            const sx = (w - boxW) / 2;
            const step = boxW / 6;

            ctx.fillStyle = '#4a2e1b';
            ctx.fillRect(sx - 8, 86, boxW + 16, 62);

            for (let i = 0; i < 6; i++) {
              const jx = sx + i * step + step / 2;
              const swayed = i < wonCount;
              ctx.fillStyle = swayed ? '#22c55e' : '#ef4444';
              ctx.fillRect(jx - 13, 102, 26, 26);
              ctx.fillStyle = '#fde68a';
              ctx.fillRect(jx - 8, 92, 16, 14);
              drawCenterText(ctx, swayed ? '✓' : '?', jx, 121, 'bold 14px "Silkscreen", monospace', '#0f172a');
            }

            // Tug-of-war persuasion gauge
            const barX = w * 0.12;
            const barW = w * 0.76;
            const barY = h * 0.58;
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(barX, barY, barW, 24);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(barX, barY, barW * clamp(sway / 100, 0, 1), 24);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(barX, barY, barW, 24);

            api.drawAvatar(ctx, w * 0.25, h - 62, 1.75, 'celebrate');
            api.drawProf(ctx, w * 0.75, h - 62, 1.75, 'coldcall');
            drawGoalBadge(ctx, w, `VERDICT: ${wonCount}/6 JURORS`, '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. EXHIBIT SHREDDER
       ---------------------------------------------------------------------- */
    {
      id: 'p03-exhibit-shred',
      title: 'EXHIBIT SHREDDER',
      desc: 'Slide the shredder to chew red REDACT memos—never shred green COURT EXHIBITS!',
      command: 'SHRED RED!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG SHREDDER TO CATCH RED MEMOS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let px = 0.5;
        let docs = [];
        let spawnT = 0.2;
        let shredded = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) px -= 0.92 * dt;
            if (inp.right) px += 0.92 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.12, 0.88);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.62 + api.rng() * 0.25) / api.speed;
              const isRed = api.rng() < 0.68;
              docs.push({ x: 0.14 + api.rng() * 0.72, y: 54, vy: (155 + api.rng() * 50) * api.speed, red: isRed });
            }

            const catchY = h - 88;
            for (let i = docs.length - 1; i >= 0; i--) {
              const d = docs[i];
              d.y += d.vy * dt;
              if (d.y >= catchY - 12 && d.y <= catchY + 26 && Math.abs(d.x * w - px * w) < 42) {
                if (d.red) {
                  shredded++;
                  api.addScore(90);
                  api.sfx('score');
                  docs.splice(i, 1);
                  if (api.isDocket && shredded >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                }
                continue;
              }
              if (d.y > h - 42) {
                if (d.red && !api.isDocket) {
                  dead = true;
                  api.sfx('fail');
                  api.lose();
                  return;
                }
                docs.splice(i, 1);
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            docs.forEach((d) => {
              const dx = d.x * w;
              ctx.fillStyle = d.red ? '#ef4444' : '#22c55e';
              ctx.fillRect(dx - 16, d.y - 18, 32, 36);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(dx - 11, d.y - 10, 22, 4);
              ctx.fillRect(dx - 11, d.y - 2, 16, 4);
              drawCenterText(ctx, d.red ? 'X' : 'EX', dx, d.y + 13, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            // Paper Shredder
            const sx = px * w;
            const sy = h - 88;
            ctx.fillStyle = '#475569';
            ctx.fillRect(sx - 34, sy, 68, 30);
            ctx.fillStyle = '#020617';
            ctx.fillRect(sx - 28, sy + 4, 56, 7);
            drawCenterText(ctx, 'SHRED', sx, sy + 23, 'bold 9px "Silkscreen", monospace', '#fbbf24');

            if (api.isDocket) drawGoalBadge(ctx, w, `SHREDDED ${shredded}/${goal}`, '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. CASEBOOK BALANCE
       ---------------------------------------------------------------------- */
    {
      id: 'p03-casebook-balance',
      title: 'CASEBOOK TOWER',
      desc: 'Keep a towering stack of giant 1,400-page law casebooks balanced as you walk to class.',
      command: 'BALANCE IT!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR HOLD LEFT/RIGHT TO COUNTER LEAN',
      create(api) {
        let angle = (api.rng() > 0.5 ? 1 : -1) * 0.14;
        let angVel = 0;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 2.9;

        return {
          update(dt, inp) {
            if (dead) return;
            survived += dt;

            // Gravity pulls stack further over; player counter-steers
            const gravity = Math.sin(angle) * (2.65 * api.speed);
            const wind = Math.sin(survived * 3.1) * 0.45;
            let steer = 0;
            if (inp.left) steer -= 3.6;
            if (inp.right) steer += 3.6;

            angVel += (gravity + wind + steer) * dt;
            angVel *= 0.94;
            angle += angVel * dt;

            api.addScore(Math.ceil(85 * dt));

            if (Math.abs(angle) > 0.88) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
              return;
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1d1814';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const baseY = h - 70;

            api.drawAvatar(ctx, cx, baseY, 1.85, Math.abs(angle) > 0.45 ? 'squint' : 'calm');

            // Rotating stack of 5 thick casebooks
            const bookCols = ['#991b1b', '#1e3a8a', '#065f46', '#78350f', '#581c87'];
            const labels = ['TORTS', 'CIV PRO', 'CONTRACTS', 'PROPERTY', 'EVIDENCE'];
            ctx.save();
            ctx.translate(cx, baseY - 68);
            ctx.rotate(angle);
            for (let i = 0; i < 5; i++) {
              const by = -i * 22 - 20;
              ctx.fillStyle = bookCols[i];
              ctx.fillRect(-46, by, 92, 20);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(-46, by + 2, 6, 16);
              drawCenterText(ctx, labels[i], 3, by + 14, 'bold 9px "Silkscreen", monospace', '#f8fafc');
            }
            ctx.restore();

            drawGoalBadge(ctx, w, api.isDocket ? `HOLD ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'KEEP STACK UPRIGHT!', Math.abs(angle) > 0.5 ? '#ef4444' : '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. CROSS-EXAM IMPEACH
       ---------------------------------------------------------------------- */
    {
      id: 'p03-cross-exam',
      title: 'CROSS-EXAM IMPEACH',
      desc: 'Compare the witness testimony to the signed Exhibit—tap IMPEACH if they lie, ACCEPT if it matches!',
      command: 'SPOT THE LIE!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT = TRUE • D / TAP RIGHT = IMPEACH!',
      create(api) {
        const pairs = [
          ['BLUE SEDAN', 'RED SEDAN'],
          ['9:00 PM', '11:30 PM'],
          ['SIGNED DEED', 'UNSIGNED COPY'],
          ['RAINING HARD', 'CLEAR SKIES'],
          ['EAST GATE', 'WEST GATE'],
          ['$5,000 CHECK', '$500 CASH']
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let exhibit = '';
        let testimony = '';
        let isLie = false;
        let solved = 0;
        let timer = 2.8;
        let dead = false;

        function nextPrompt() {
          const p = pairs[Math.floor(api.rng() * pairs.length)];
          exhibit = p[0];
          isLie = api.rng() > 0.45;
          testimony = isLie ? p[1] : p[0];
          timer = Math.max(1.3, (2.8 - solved * 0.15) / api.speed);
        }
        nextPrompt();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pick = null;
            if (inp.leftJustPressed) pick = false;
            else if (inp.rightJustPressed) pick = true;

            if (pick !== null) {
              if (pick === isLie) {
                solved++;
                api.addScore(110);
                api.sfx(isLie ? 'slam' : 'score');
                if (api.isDocket && solved >= goal) api.win();
                else nextPrompt();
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

            // Exhibit box (Truth)
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(w * 0.14, 82, w * 0.72, 54);
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.14, 82, w * 0.72, 54);
            drawCenterText(ctx, 'SIGNED EXHIBIT A:', w / 2, 100, 'bold 9px "Silkscreen", monospace', '#92400e');
            drawCenterText(ctx, exhibit, w / 2, 126, 'bold 26px "Jersey 10", monospace', '#1c1917');

            // Witness testimony box
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.14, 152, w * 0.72, 54);
            ctx.strokeStyle = '#38bdf8';
            ctx.strokeRect(w * 0.14, 152, w * 0.72, 54);
            drawCenterText(ctx, 'WITNESS SAYS:', w / 2, 170, 'bold 9px "Silkscreen", monospace', '#38bdf8');
            drawCenterText(ctx, `"${testimony}"`, w / 2, 196, 'bold 26px "Jersey 10", monospace', '#ffffff');

            // Buttons
            const bw = Math.min(136, w * 0.39);
            const by = h - 122;
            ctx.fillStyle = '#15803d';
            ctx.fillRect(w / 2 - bw - 10, by, bw, 46);
            ctx.fillStyle = '#b91c1c';
            ctx.fillRect(w / 2 + 10, by, bw, 46);
            drawCenterText(ctx, '[A] TRUE', w / 2 - bw / 2 - 10, by + 30, 'bold 20px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, '[D] IMPEACH!', w / 2 + bw / 2 + 10, by + 30, 'bold 20px "Jersey 10", monospace', '#ffffff');

            if (api.isDocket) drawGoalBadge(ctx, w, `VERIFIED ${solved}/${goal}`, '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. BILLABLE TICKS
       ---------------------------------------------------------------------- */
    {
      id: 'p03-billable-dash',
      title: 'BILLABLE TICKS',
      desc: 'Stamp the 0.1-hour clock ticks cleanly inside the green ledger zone to log biglaw hours.',
      command: 'LOG 0.1 HRS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN HAND PASSES GREEN 0.1 MARK',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let hand = 0;
        let speed = 2.7 * api.speed;
        let mark = 1.4;
        let logged = 0;
        let dead = false;

        function dist(a, b) {
          const d = Math.abs((a % (Math.PI * 2)) - (b % (Math.PI * 2)));
          return Math.min(d, Math.PI * 2 - d);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            hand = (hand + speed * dt) % (Math.PI * 2);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (dist(hand, mark) < 0.44) {
                logged++;
                api.addScore(100);
                api.sfx('score');
                mark = (mark + 1.4 + api.rng() * 2.5) % (Math.PI * 2);
                speed = Math.min(5.2, speed + 0.25);
                if (api.isDocket && logged >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c121e';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 + 10;
            const r = Math.min(w, h) * 0.28;

            // Clock face
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 6;
            ctx.stroke();

            // Green 0.1 billable slice
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.arc(cx, cy, r - 9, mark - 0.36, mark + 0.36);
            ctx.stroke();

            // Clock hand
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(hand) * (r - 12), cy + Math.sin(hand) * (r - 12));
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, `BILLED: ${(logged * 0.1).toFixed(1)} HRS`, '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. CLERK FILING DASH
       ---------------------------------------------------------------------- */
    {
      id: 'p03-bench-sprint',
      title: 'FILING DEADLINE',
      desc: 'Sprint down the courthouse hall before 5:00 PM—leap over briefcases and rolling chairs!',
      command: 'BEAT 5 PM!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO JUMP OBSTACLES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let py = 0;
        let vy = 0;
        let obstacles = [];
        let spawnT = 0.45;
        let jumped = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if ((inp.actionJustPressed || inp.pointerJustDown) && py === 0) {
              vy = 420;
              api.sfx('jump');
            }

            py += vy * dt;
            if (py > 0) vy -= 1220 * dt;
            if (py < 0) { py = 0; vy = 0; }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.95 + api.rng() * 0.35) / api.speed;
              obstacles.push({ x: w + 24, w: 26, h: 28 + api.rng() * 14, cleared: false });
            }

            const runnerX = w * 0.22;
            for (let i = obstacles.length - 1; i >= 0; i--) {
              const o = obstacles[i];
              o.x -= 240 * api.speed * dt;
              if (!o.cleared && o.x + o.w < runnerX - 12) {
                o.cleared = true;
                jumped++;
                api.addScore(80);
                api.sfx('blip');
                if (api.isDocket && jumped >= goal) api.win();
              }
              if (Math.abs(o.x - runnerX) < 18 && py < o.h - 4) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (o.x < -40) obstacles.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, h);

            const groundY = h - 78;
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, groundY, w, h - groundY);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(0, groundY, w, 3);

            // Obstacles (leather briefcases)
            obstacles.forEach((o) => {
              ctx.fillStyle = '#78350f';
              ctx.fillRect(o.x - o.w / 2, groundY - o.h, o.w, o.h);
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(o.x - 5, groundY - o.h + 4, 10, 4);
            });

            // Sprinting student avatar
            api.drawAvatar(ctx, w * 0.22, groundY - py, 1.45, py > 10 ? 'celebrate' : 'patrol');

            drawGoalBadge(ctx, w, api.isDocket ? `HURDLES ${jumped}/${goal}` : '4:59 PM — RUN!', '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. SCALES OF JUSTICE
       ---------------------------------------------------------------------- */
    {
      id: 'p03-justice-scales',
      title: 'SCALES OF JUSTICE',
      desc: 'Add gold weights to the lighter pan to hold Lady Justice’s beam perfectly level.',
      command: 'LEVEL SCALES!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT TO ADD WEIGHT',
      create(api) {
        let tilt = (api.rng() > 0.5 ? 1 : -1) * 0.32; // -1..1
        let drift = (api.rng() > 0.5 ? 1 : -1) * 0.28;
        let driftT = 0.9;
        let holdSec = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.4 : 2.8;

        return {
          update(dt, inp) {
            if (dead) return;
            driftT -= dt;
            if (driftT <= 0) {
              driftT = 0.8 + api.rng() * 0.6;
              drift = (api.rng() > 0.5 ? 1 : -1) * (0.35 + api.rng() * 0.25) * api.speed;
            }
            tilt += drift * dt;

            if (inp.leftJustPressed) { tilt -= 0.22; api.sfx('blip'); }
            if (inp.rightJustPressed) { tilt += 0.22; api.sfx('blip'); }

            if (Math.abs(tilt) <= 0.24) {
              holdSec += dt;
              api.addScore(Math.ceil(95 * dt));
              if (api.isDocket && holdSec >= winSec) api.win();
            }

            if (Math.abs(tilt) >= 0.92) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#121521';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.44;
            const balanced = Math.abs(tilt) <= 0.24;

            // Center brass pillar
            ctx.fillStyle = '#d97706';
            ctx.fillRect(cx - 6, cy, 12, 118);
            ctx.fillRect(cx - 38, cy + 114, 76, 12);

            // Tilting beam
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tilt * 0.65);
            ctx.fillStyle = balanced ? '#4ade80' : '#fbbf24';
            ctx.fillRect(-98, -5, 196, 10);

            // Left & Right hanging pans
            [-88, 88].forEach((px) => {
              ctx.strokeStyle = '#cbd5e1';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(px, 4); ctx.lineTo(px - 18, 48);
              ctx.moveTo(px, 4); ctx.lineTo(px + 18, 48);
              ctx.stroke();
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(px - 22, 48, 44, 10);
            });
            ctx.restore();

            drawCenterText(ctx, '[A] +LEFT', w * 0.24, h - 78, 'bold 12px "Silkscreen", monospace', '#94a3b8');
            drawCenterText(ctx, '[D] +RIGHT', w * 0.76, h - 78, 'bold 12px "Silkscreen", monospace', '#94a3b8');
            drawGoalBadge(ctx, w, api.isDocket ? `LEVEL ${holdSec.toFixed(1)}/${winSec.toFixed(1)}s` : (balanced ? 'BALANCED!' : 'LEVEL THE BEAM!'), balanced ? '#4ade80' : '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. CLOSING ARGUMENT
       ---------------------------------------------------------------------- */
    {
      id: 'p03-closing-arg',
      title: 'CLOSING ARGUMENT',
      desc: 'Steer your lectern across 3 lanes to catch gold FACT points and dodge red FALLACIES.',
      command: 'CATCH FACTS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO SWITCH LANE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1; // 0, 1, 2
        let items = [];
        let spawnT = 0.25;
        let caught = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.58 / api.speed;
              const l = Math.floor(api.rng() * 3);
              const good = api.rng() < 0.65;
              items.push({ lane: l, y: 54, good, txt: good ? 'FACT' : 'FALLACY' });
            }

            const py = h - 86;
            for (let i = items.length - 1; i >= 0; i--) {
              const it = items[i];
              it.y += 205 * api.speed * dt;
              if (it.y >= py - 18 && it.y <= py + 22 && it.lane === lane) {
                if (it.good) {
                  caught++;
                  api.addScore(100);
                  api.sfx('score');
                  items.splice(i, 1);
                  if (api.isDocket && caught >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                }
                continue;
              }
              if (it.y > h - 38) items.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14111a';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            items.forEach((it) => {
              const cx = it.lane * lw + lw / 2;
              ctx.fillStyle = it.good ? '#f59e0b' : '#dc2626';
              ctx.fillRect(cx - 34, it.y - 14, 68, 28);
              drawCenterText(ctx, it.txt, cx, it.y + 5, 'bold 10px "Silkscreen", monospace', '#ffffff');
            });

            // Lectern + Avatar
            const px = lane * lw + lw / 2;
            const py = h - 86;
            api.drawAvatar(ctx, px, py + 12, 1.35, 'calm');
            ctx.fillStyle = '#78350f';
            ctx.fillRect(px - 26, py - 4, 52, 22);

            if (api.isDocket) drawGoalBadge(ctx, w, `POINTS ${caught}/${goal}`, '#f59e0b');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-03',
    num: 'P03',
    name: 'Courtroom Chaos',
    accent: '#f59e0b',
    games: GAMES
  });
})();
