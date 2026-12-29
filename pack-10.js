/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 10: BEATS, INK, PSP & WILDCARDS (10 GAMES)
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
    ctx.strokeStyle = color || '#ec4899';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#ec4899';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. 808 BEAT DROP (DAW TIMELINE RHYTHM)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-808-drop',
      title: '808 BEAT DROP',
      desc: 'Punch in heavy 808 bass hits right as the glowing pink beat markers cross the DAW playhead!',
      command: 'DROP THE 808!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN PINK 808 HITS WHITE PLAYHEAD',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let notes = [{ x: 300 }];
        let spawnT = 0.55;
        let hits = 0;
        let flash = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            flash = Math.max(0, flash - dt * 5);
            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.68 / api.speed);
              notes.push({ x: w + 24 });
            }

            const hitX = w * 0.28;
            for (let i = notes.length - 1; i >= 0; i--) {
              notes[i].x -= 220 * api.speed * dt;
              if (notes[i].x < hitX - 38) {
                notes.splice(i, 1);
                if (!api.isDocket) { dead = true; api.sfx('fail'); api.lose(); return; }
              }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              let best = -1;
              for (let i = 0; i < notes.length; i++) {
                if (Math.abs(notes[i].x - hitX) <= 34) { best = i; break; }
              }
              if (best >= 0) {
                notes.splice(best, 1);
                hits++;
                flash = 1;
                api.addScore(110);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && hits >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Dark studio DAW track lanes
            ctx.fillStyle = '#0d0b16';
            ctx.fillRect(0, 0, w, h);

            const trackY = h * 0.52;
            ctx.fillStyle = '#1e1b2e';
            ctx.fillRect(0, trackY - 36, w, 72);
            ctx.strokeStyle = '#334155';
            for (let gx = 0; gx < w; gx += 44) {
              ctx.beginPath(); ctx.moveTo(gx, trackY - 36); ctx.lineTo(gx, trackY + 36); ctx.stroke();
            }

            // Vertical Playhead line
            const hitX = w * 0.28;
            ctx.fillStyle = flash > 0 ? '#4ade80' : '#ffffff';
            ctx.fillRect(hitX - 3, trackY - 52, 6, 104);

            // Scrolling 808 Bass Blocks
            notes.forEach((n) => {
              ctx.fillStyle = '#ec4899';
              ctx.fillRect(n.x - 20, trackY - 22, 40, 44);
              drawCenterText(ctx, '808', n.x, trackY + 6, 'bold 12px "Silkscreen", monospace', '#ffffff');
            });

            drawGoalBadge(ctx, w, api.isDocket ? `808 HITS ${hits}/${goal}` : 'HIT 808 ON PLAYHEAD!', '#ec4899');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. VOCAL MIX LEVELS
       ---------------------------------------------------------------------- */
    {
      id: 'p10-vocal-levels',
      title: 'VOCAL MIX LEVELS',
      desc: 'Ride the studio fader to hold your vocal take inside the crisp green -6dB sweet spot without clipping!',
      command: 'DIAL THE MIX!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD / RELEASE SPACE OR SCREEN TO STAY IN GREEN ZONE',
      create(api) {
        let level = 0.5;
        let vel = 0;
        let holdSec = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.4 : 2.8;

        return {
          update(dt, inp) {
            if (dead) return;
            const boost = inp.action || inp.pointerDown;
            vel += (boost ? 1.55 : -1.45) * api.speed * dt;
            vel = clamp(vel, -0.95, 0.95);
            level += vel * dt;

            if (level <= 0.04 || level >= 0.96) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (level >= 0.36 && level <= 0.72) {
              holdSec += dt;
              api.addScore(Math.ceil(95 * dt));
              if (api.isDocket && holdSec >= winSec) api.win();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);

            // Mixing board VU bars
            const bx = w / 2 - 36;
            const by = 86;
            const bh = h - 166;
            ctx.fillStyle = '#1f2937';
            ctx.fillRect(bx, by, 72, bh);

            // Red clip zone top
            ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
            ctx.fillRect(bx + 4, by + 4, 64, bh * 0.24);
            // Green sweet spot
            ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
            ctx.fillRect(bx + 4, by + bh * 0.28, 64, bh * 0.36);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 4, by + bh * 0.28, 64, bh * 0.36);

            // Live LED signal level
            const fillH = clamp(level, 0, 1) * bh;
            ctx.fillStyle = level > 0.74 ? '#ef4444' : (level < 0.34 ? '#f59e0b' : '#4ade80');
            ctx.fillRect(bx + 16, by + bh - fillH, 40, fillH);

            drawCenterText(ctx, 'CLIP', bx + 104, by + 22, 'bold 9px "Silkscreen", monospace', '#ef4444');
            drawCenterText(ctx, '-6dB', bx + 104, by + bh * 0.48, 'bold 10px "Silkscreen", monospace', '#4ade80');

            drawGoalBadge(ctx, w, api.isDocket ? `CLEAN ${holdSec.toFixed(1)}/${winSec.toFixed(1)}s` : 'KEEP VOCALS IN -6dB!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. FREESTYLE BAR (RHYME COMPLETION)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-freestyle-bar',
      title: 'FREESTYLE BAR',
      desc: 'Lock in the booth and pick the true rhyme word to complete the verse before the beat loops!',
      command: 'FINISH THE BAR!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT TO PICK THE RHYME',
      create(api) {
        const bars = [
          { setup: 'STACKING THE CHIPS...', good: 'HAND ME THE FIFTH', bad: 'OPEN THE DOOR' },
          { setup: 'CEILING IS HIGH...', good: 'HEALING MY MIND', bad: 'PASSING THE BALL' },
          { setup: 'CLEANING THE SLATE...', good: 'NEVER TOO LATE', bad: 'WALKING OUTSIDE' },
          { setup: 'CUTTING THE CHECK...', good: 'ARCHITECT', bad: 'SUMMER HEAT' },
          { setup: 'TURBULENCE HITS...', good: 'NEVER WOULD QUIT', bad: 'READING A BOOK' },
          { setup: 'WRIST IS WET...', good: 'NOTHING LEFT', bad: 'MORNING RAIN' }
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let cur = null;
        let leftIsGood = true;
        let solved = 0;
        let timer = 2.6;
        let dead = false;

        function nextBar() {
          cur = bars[Math.floor(api.rng() * bars.length)];
          leftIsGood = api.rng() > 0.5;
          timer = Math.max(1.25, (2.6 - solved * 0.14) / api.speed);
        }
        nextBar();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pickLeft = null;
            if (inp.leftJustPressed) pickLeft = true;
            else if (inp.rightJustPressed) pickLeft = false;

            if (pickLeft !== null) {
              if (pickLeft === leftIsGood) {
                solved++;
                api.addScore(120);
                api.sfx('score');
                if (api.isDocket && solved >= goal) api.win();
                else nextBar();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#180d1e';
            ctx.fillRect(0, 0, w, h);

            // Studio Mic & Lyric Sheet
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.1, 86, w * 0.8, 74);
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(w * 0.1, 86, w * 0.8, 74);
            drawCenterText(ctx, 'BOOTH TAKE:', w / 2, 108, 'bold 9px "Silkscreen", monospace', '#f472b6');
            drawCenterText(ctx, `"${cur.setup}"`, w / 2, 140, 'bold 26px "Jersey 10", monospace', '#ffffff');

            const bw = Math.min(148, w * 0.42);
            const by = h * 0.58;
            const lTxt = leftIsGood ? cur.good : cur.bad;
            const rTxt = leftIsGood ? cur.bad : cur.good;

            ctx.fillStyle = '#312e81';
            ctx.fillRect(w / 2 - bw - 8, by, bw, 58);
            ctx.fillRect(w / 2 + 8, by, bw, 58);
            ctx.strokeStyle = '#c084fc';
            ctx.strokeRect(w / 2 - bw - 8, by, bw, 58);
            ctx.strokeRect(w / 2 + 8, by, bw, 58);

            drawCenterText(ctx, `[A]`, w / 2 - bw / 2 - 8, by + 20, 'bold 10px "Silkscreen", monospace', '#facc15');
            drawCenterText(ctx, lTxt, w / 2 - bw / 2 - 8, by + 44, 'bold 17px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, `[D]`, w / 2 + bw / 2 + 8, by + 20, 'bold 10px "Silkscreen", monospace', '#facc15');
            drawCenterText(ctx, rTxt, w / 2 + bw / 2 + 8, by + 44, 'bold 17px "Jersey 10", monospace', '#ffffff');

            drawGoalBadge(ctx, w, api.isDocket ? `BARS ${solved}/${goal}` : 'COMPLETE THE RHYME!', '#ec4899');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. 0.7 INK TRACE
       ---------------------------------------------------------------------- */
    {
      id: 'p10-ink-trace',
      title: '0.7 INK TRACE',
      desc: 'Steer your 0.7 black ink pen smoothly along the winding abstract path without bleeding outside!',
      command: 'STAY ON LINE!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO KEEP 0.7 PEN ON THE INK RIBBON',
      create(api) {
        let px = 0.5;
        let t = 0;
        let offTime = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        function pathCenterAt(phase) {
          return 0.5 + Math.sin(phase * 1.9) * 0.24 + Math.cos(phase * 0.9) * 0.08;
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            t += dt * api.speed;
            if (inp.left) px -= 0.82 * dt;
            if (inp.right) px += 0.82 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.1, 0.9);

            const target = pathCenterAt(t);
            const onTrack = Math.abs(px - target) <= (api.mode === 'turbo' ? 0.11 : 0.14);
            if (onTrack) {
              offTime = Math.max(0, offTime - dt * 1.4);
              api.addScore(Math.ceil(95 * dt));
            } else {
              offTime += dt;
              if (offTime > 0.45) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            if (api.isDocket && t >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Crisp cream sketchbook page!
            ctx.fillStyle = '#fefce8';
            ctx.fillRect(0, 0, w, h);

            // Winding abstract ribbon scrolling downward
            const penY = h - 98;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = (api.mode === 'turbo' ? 0.2 : 0.25) * w;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let s = 0; s <= 24; s++) {
              const sy = penY - s * 14;
              const sx = pathCenterAt(t + s * 0.09) * w;
              if (s === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();

            // Inner sharp black ink guide line
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let s = 0; s <= 24; s++) {
              const sy = penY - s * 14;
              const sx = pathCenterAt(t + s * 0.09) * w;
              if (s === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();

            // 0.7 Sharpie Pen nib
            const curX = px * w;
            ctx.fillStyle = offTime > 0.05 ? '#ef4444' : '#09090b';
            ctx.beginPath(); ctx.arc(curX, penY, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#334155';
            ctx.fillRect(curX - 6, penY + 8, 12, 42);
            drawCenterText(ctx, '0.7', curX, penY + 34, 'bold 8px "Silkscreen", monospace', '#ffffff');

            drawGoalBadge(ctx, w, api.isDocket ? `INKED ${t.toFixed(1)}/${winSec.toFixed(1)}s` : 'TRACE THE INK LINE!', '#1c1917');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. PAPER BAG RUN
       ---------------------------------------------------------------------- */
    {
      id: 'p10-paper-bag-run',
      title: 'PAPER BAG RUN',
      desc: 'Sprint across a hand-inked sketchbook page as the Paper Bag Hero, jumping over spilling ink blots!',
      command: 'JUMP BLOTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO LEAP OVER INK BLOTS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let py = 0;
        let vy = 0;
        let blots = [{ x: 340, r: 16, cleared: false }];
        let spawnT = 0.75;
        let jumped = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if ((inp.actionJustPressed || inp.pointerJustDown) && py === 0) {
              vy = 425;
              api.sfx('jump');
            }
            py += vy * dt;
            if (py > 0) vy -= 1260 * dt;
            if (py < 0) { py = 0; vy = 0; }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.85 + api.rng() * 0.35) / api.speed;
              blots.push({ x: w + 24, r: 15 + api.rng() * 7, cleared: false });
            }

            const hx = w * 0.24;
            for (let i = blots.length - 1; i >= 0; i--) {
              const b = blots[i];
              b.x -= 235 * api.speed * dt;
              if (!b.cleared && b.x < hx - 16) {
                b.cleared = true;
                jumped++;
                api.addScore(90);
                api.sfx('score');
                if (api.isDocket && jumped >= goal) api.win();
              }
              if (Math.abs(b.x - hx) < b.r + 10 && py < b.r + 12) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (b.x < -30) blots.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Black-and-white sketchbook world
            ctx.fillStyle = '#fafaf9';
            ctx.fillRect(0, 0, w, h);

            const gy = h - 76;
            ctx.fillStyle = '#1c1917';
            ctx.fillRect(0, gy, w, 4);

            // Hand-inked blots
            blots.forEach((b) => {
              ctx.fillStyle = '#1c1917';
              ctx.beginPath(); ctx.arc(b.x, gy - b.r + 2, b.r, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(b.x - 5, gy - b.r - 2, 4, 4);
              ctx.fillRect(b.x + 2, gy - b.r - 2, 4, 4);
            });

            // Iconic Brown Paper-Bag-Headed Sketch Hero!
            const hx = w * 0.24;
            const hy = gy - py;
            ctx.fillStyle = '#1c1917';
            ctx.fillRect(hx - 10, hy - 26, 20, 26); // Ink torso/legs
            // Cutout Paper Bag head
            ctx.fillStyle = '#c29263';
            ctx.fillRect(hx - 15, hy - 54, 30, 30);
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(hx - 15, hy - 54, 30, 30);
            // Eye cutouts
            ctx.fillStyle = '#09090b';
            ctx.fillRect(hx - 8, hy - 44, 5, 6);
            ctx.fillRect(hx + 3, hy - 44, 5, 6);

            drawGoalBadge(ctx, w, api.isDocket ? `BLOTS ${jumped}/${goal}` : 'JUMP INK BLOTS!', '#1c1917');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. RHYTHM DRUM MARCH (PSP PATAPON TRIBUTE)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-patapon-march',
      title: 'RHYTHM DRUM MARCH',
      desc: 'Beat the tribal PSP war-drum command (PATA-PATA-PATA-PON) to launch your tiny eye-warriors forward!',
      command: 'MARCH ON BEAT!',
      mobileControl: 'tap-zones',
      controlsHint: 'PRESS [A] [A] [A] [D] (OR TAP LEFT ×3, RIGHT ×1)',
      create(api) {
        const seq = [0, 0, 0, 1]; // 0 = PATA [A], 1 = PON [D]
        let step = 0;
        let pulse = 0;
        let marchX = 0.22;
        let fever = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            pulse = (pulse + dt * 2.4 * api.speed) % 1;

            let hit = -1;
            if (inp.leftJustPressed) hit = 0;
            else if (inp.rightJustPressed) hit = 1;

            if (hit >= 0) {
              if (hit === seq[step]) {
                step++;
                api.addScore(45);
                api.sfx(hit === 0 ? 'blip' : 'slam');
                if (step >= 4) {
                  step = 0;
                  fever++;
                  marchX = Math.min(0.84, marchX + 0.26);
                  api.addScore(140);
                  api.sfx('win');
                  if (api.isDocket) api.win();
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
            // Vivid Patapon sunset silhouette sky!
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#f97316');
            grad.addColorStop(0.65, '#facc15');
            grad.addColorStop(1, '#1c1917');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Pulsing rhythm border frame
            ctx.strokeStyle = pulse < 0.25 ? '#ffffff' : 'rgba(255,255,255,0.25)';
            ctx.lineWidth = pulse < 0.25 ? 8 : 3;
            ctx.strokeRect(10, 10, w - 20, h - 20);

            const gy = h - 86;
            ctx.fillStyle = '#09090b';
            ctx.fillRect(0, gy, w, h - gy);

            // 3 cute silhouette one-eyed Patapon warriors
            for (let i = 0; i < 3; i++) {
              const wx = marchX * w - i * 32;
              const hop = step > 0 ? Math.abs(Math.sin(pulse * Math.PI)) * 12 : 0;
              ctx.fillStyle = '#09090b';
              ctx.beginPath(); ctx.arc(wx, gy - 18 - hop, 14, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(wx + 2, gy - 18 - hop, 7, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#09090b';
              ctx.beginPath(); ctx.arc(wx + 4, gy - 18 - hop, 3.5, 0, Math.PI * 2); ctx.fill();
              // Tiny spear
              ctx.strokeStyle = '#09090b';
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(wx + 8, gy - 18 - hop); ctx.lineTo(wx + 22, gy - 40 - hop); ctx.stroke();
            }

            // 4-drum command prompt bar
            const names = ['PATA [A]', 'PATA [A]', 'PATA [A]', 'PON [D]'];
            const bw = (w - 46) / 4;
            names.forEach((n, i) => {
              const bx = 14 + i * (bw + 6);
              const done = i < step;
              const cur = i === step;
              ctx.fillStyle = done ? '#22c55e' : (cur ? '#ffffff' : 'rgba(9,9,11,0.7)');
              ctx.fillRect(bx, 92, bw, 36);
              drawCenterText(ctx, n, bx + bw / 2, 114, 'bold 8px "Silkscreen", monospace', cur || done ? '#09090b' : '#fef08a');
            });

            drawGoalBadge(ctx, w, fever > 0 ? `FEVER ×${fever}!` : 'PATA-PATA-PATA-PON!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. BLOCK TIMELINE (PSP LUMINES SWEEP)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-lumines-drop',
      title: 'BLOCK TIMELINE',
      desc: 'Flip the falling block color to match the glowing pad below before the neon sweep bar passes!',
      command: 'MATCH BLOCKS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLIP BLOCK COLOR TO MATCH FLOOR',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let targetCol = api.rng() > 0.5 ? 1 : 0; // 0 = white/cyan, 1 = hot pink
        let blockCol = 1 - targetCol;
        let blockY = 82;
        let sweepX = 0;
        let clears = 0;
        let dead = false;

        function nextBlock() {
          targetCol = api.rng() > 0.5 ? 1 : 0;
          blockCol = api.rng() > 0.5 ? 1 : 0;
          blockY = 82;
        }

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            sweepX = (sweepX + 190 * api.speed * dt) % w;

            if (inp.actionJustPressed || inp.pointerJustDown || inp.leftJustPressed || inp.rightJustPressed) {
              blockCol = 1 - blockCol;
              api.sfx('blip');
            }

            blockY += (135 + clears * 18) * api.speed * dt;
            const landY = h - 106;
            if (blockY >= landY) {
              if (blockCol === targetCol) {
                clears++;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && clears >= goal) api.win();
                else nextBlock();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);

            // Subtle Lumines grid
            ctx.strokeStyle = 'rgba(236, 72, 153, 0.14)';
            for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }

            // Vertical Timeline Sweep Laser
            ctx.fillStyle = 'rgba(45, 212, 191, 0.55)';
            ctx.fillRect(sweepX, 0, 4, h);

            const cx = w / 2;
            const landY = h - 106;

            // Target floor pad
            ctx.fillStyle = targetCol === 0 ? '#38bdf8' : '#ec4899';
            ctx.fillRect(cx - 44, landY + 26, 88, 22);
            drawCenterText(ctx, targetCol === 0 ? 'CYAN' : 'PINK', cx, landY + 41, 'bold 10px "Silkscreen", monospace', '#0f172a');

            // Falling 2x2 Block
            ctx.fillStyle = blockCol === 0 ? '#38bdf8' : '#ec4899';
            ctx.fillRect(cx - 24, blockY - 24, 48, 48);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 24, blockY - 24, 48, 48);

            drawGoalBadge(ctx, w, api.isDocket ? `CLEARS ${clears}/${goal}` : 'FLIP TO MATCH PAD!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. UMD DISC LOAD
       ---------------------------------------------------------------------- */
    {
      id: 'p10-umd-spin',
      title: 'UMD DISC LOAD',
      desc: 'Tap smoothly to spin the PSP UMD disc up to 100% boot without jamming the optical laser!',
      command: 'BOOT THE PSP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO SPIN UP UMD DISC',
      create(api) {
        let load = 0;
        let spin = 0;
        let bootedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (bootedT > 0) {
              bootedT -= dt;
              if (bootedT <= 0) {
                if (api.isDocket) api.win();
                else load = 0;
              }
              return;
            }

            load = Math.max(0, load - 14 * api.speed * dt);
            spin += (2 + load * 0.14) * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              load += (api.mode === 'turbo' ? 11 : 13.5);
              api.addScore(20);
              api.sfx('blip');
              if (load >= 100) {
                load = 100;
                bootedT = 0.72;
                api.addScore(180);
                api.sfx('win');
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#09090b';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.5;

            // Glossy PSP UMD Casing
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();

            // Spinning optical disc gleam
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(spin);
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 52, 0, 0.7); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 52, Math.PI, Math.PI + 0.7); ctx.closePath(); ctx.fill();
            ctx.restore();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();

            // Progress bar
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.16, h - 76, w * 0.68, 16);
            ctx.fillStyle = bootedT > 0 ? '#4ade80' : '#38bdf8';
            ctx.fillRect(w * 0.16 + 2, h - 74, (w * 0.68 - 4) * (load / 100), 12);

            drawGoalBadge(ctx, w, bootedT > 0 ? 'PSP READY!!' : `LOADING UMD: ${Math.floor(load)}%`, '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. HEADHUNTER FLICK (TACTICAL SHOOTER)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-chamber-flick',
      title: 'HEADHUNTER FLICK',
      desc: 'Snap your gold sidearm crosshair onto the popping tactical range bots for instant one-taps!',
      command: 'ONE-TAP BOTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A/D + SPACE (OR TAP DIRECTLY ON BOT HEAD)',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let aimX = 0.5;
        let bot = { x: 0.72, life: 2.2 };
        let kills = 0;
        let flash = 0;
        let dead = false;

        function nextBot() {
          bot = { x: 0.18 + api.rng() * 0.64, life: Math.max(0.95, 2.1 / api.speed) };
          if (Math.abs(bot.x - aimX) < 0.18) bot.x = aimX > 0.5 ? 0.24 : 0.76;
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            flash = Math.max(0, flash - dt * 6);
            if (inp.left) aimX -= 1.05 * dt;
            if (inp.right) aimX += 1.05 * dt;
            aimX = clamp(aimX, 0.1, 0.9);

            if (!api.isDocket) {
              bot.life -= dt;
              if (bot.life <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              flash = 1;
              const shotX = inp.pointerJustDown ? inp.pointerX : aimX;
              if (inp.pointerJustDown) aimX = shotX;
              if (Math.abs(shotX - bot.x) <= 0.1) {
                kills++;
                api.addScore(140);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && kills >= goal) api.win();
                else nextBot();
              } else {
                api.sfx('hit');
                if (!api.isDocket) { dead = true; api.lose(); }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Range horizon line
            const hy = h * 0.5;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, hy + 28, w, h - hy);

            // Tactical Practice Bot
            const bx = bot.x * w;
            ctx.fillStyle = '#475569';
            ctx.fillRect(bx - 16, hy - 2, 32, 46);
            // Glowing golden headshot dome!
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(bx, hy - 14, 13, 0, Math.PI * 2); ctx.fill();

            // Crisp cyan-gold crosshair
            const cx = aimX * w;
            ctx.strokeStyle = flash > 0 ? '#ffffff' : '#2dd4bf';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(cx - 14, hy - 14); ctx.lineTo(cx + 14, hy - 14);
            ctx.moveTo(cx, hy - 28); ctx.lineTo(cx, hy);
            ctx.stroke();

            drawGoalBadge(ctx, w, api.isDocket ? `HEADSHOTS ${kills}/${goal}` : 'ONE-TAP GOLD HEAD!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. CACHE COMPASS (GEOCACHING RADAR)
       ---------------------------------------------------------------------- */
    {
      id: 'p10-geocache-ping',
      title: 'CACHE COMPASS',
      desc: 'Sweep left and right until your GPS signal flashes blazing green, then tap to log the hidden cache!',
      command: 'FIND CACHE!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO FIND HOTTEST SIGNAL • SPACE / TAP TO LOG!',
      create(api) {
        let px = 0.5;
        let cacheX = 0.16 + api.rng() * 0.68;
        if (Math.abs(cacheX - 0.5) < 0.18) cacheX = 0.24;
        let foundT = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (foundT > 0) {
              foundT -= dt;
              if (foundT <= 0) {
                cacheX = 0.16 + api.rng() * 0.68;
                if (api.isDocket) api.win();
              }
              return;
            }

            if (inp.left) px -= 0.72 * dt;
            if (inp.right) px += 0.72 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.1, 0.9);

            const dist = Math.abs(px - cacheX);
            if (inp.actionJustPressed || (inp.pointerJustDown && Math.abs(inp.dragDeltaX) < 3)) {
              if (dist <= 0.11) {
                foundT = 0.75;
                api.addScore(180);
                api.sfx('win');
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Evergreen park trail
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);

            const dist = Math.abs(px - cacheX);
            const heat = clamp(1 - dist / 0.55, 0, 1);
            const hot = dist <= 0.11;

            // Trail line
            const ty = h * 0.68;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(24, ty, w - 48, 22);

            // GPS Radar Signal Dish at top center
            const sigCol = hot ? '#4ade80' : (heat > 0.55 ? '#facc15' : '#38bdf8');
            ctx.strokeStyle = sigCol;
            ctx.lineWidth = 4;
            for (let r = 18; r <= 54; r += 18) {
              ctx.beginPath(); ctx.arc(w / 2, 134, r * (0.65 + heat * 0.45), 0, Math.PI * 2); ctx.stroke();
            }
            drawCenterText(ctx, hot ? '0 FT — DIG!' : `${Math.round(dist * 90)} FT`, w / 2, 140, 'bold 20px "Jersey 10", monospace', sigCol);

            // Revealed cache tin on success
            if (foundT > 0) {
              ctx.fillStyle = '#facc15';
              ctx.fillRect(cacheX * w - 16, ty - 22, 32, 22);
              drawCenterText(ctx, 'LOGGED!', cacheX * w, ty - 30, 'bold 12px "Silkscreen", monospace', '#4ade80');
            }

            // Explorer Avatar
            api.drawAvatar(ctx, px * w, ty + 8, 1.45, foundT > 0 ? 'celebrate' : 'calm');

            drawGoalBadge(ctx, w, hot ? 'HOT SIGNAL — TAP SPACE!' : 'SCAN FOR GREEN GPS!', sigCol);
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-10',
    num: 'P10',
    name: 'Beats, Ink, PSP & Wildcards',
    accent: '#ec4899',
    games: GAMES
  });
})();
