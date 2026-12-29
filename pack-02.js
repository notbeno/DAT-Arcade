/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 02: BACK-ROW STEALTH (10 GAMES)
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

  function drawMeter(ctx, x, y, w, h, ratio, color, label) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(ratio, 0, 1), h - 4);
    if (label) {
      drawCenterText(ctx, label, x + w / 2, y - 6, 'bold 10px "Silkscreen", monospace', '#cbd5e1');
    }
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. ALT-TAB PANIC
       ---------------------------------------------------------------------- */
    {
      id: 'p02-alttab-panic',
      title: 'ALT-TAB PANIC',
      desc: 'Hold to play your hidden game—release the instant the professor spins around!',
      command: 'ALT-TAB FAST!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO PLAY • RELEASE WHEN WATCHED',
      create(api) {
        let state = 'safe'; // 'safe' | 'warn' | 'watch'
        let stateT = 1.1 + api.rng() * 0.8;
        let prog = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            stateT -= dt * api.speed;
            if (stateT <= 0) {
              if (state === 'safe') { state = 'warn'; stateT = 0.55; api.sfx('tick'); }
              else if (state === 'warn') { state = 'watch'; stateT = 0.75 + api.rng() * 0.55; }
              else { state = 'safe'; stateT = 1.0 + api.rng() * 0.9; }
            }

            const playing = inp.action || inp.pointerDown;
            if (playing) {
              if (state === 'watch') {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              prog += 42 * api.speed * dt;
              api.addScore(Math.ceil(120 * dt));
              if (api.isDocket && prog >= 100) api.win();
              else if (!api.isDocket && prog >= 100) {
                prog = 0;
                api.addScore(200);
                api.sfx('win');
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = state === 'watch' ? '#3b0d0d' : '#172030';
            ctx.fillRect(0, 0, w, h);

            // Professor at front
            api.drawProf(ctx, w / 2, h * 0.48, 2.3, state === 'watch' ? 'coldcall' : (state === 'warn' ? 'squint' : 'calm'));

            const bannerCol = state === 'watch' ? '#ef4444' : (state === 'warn' ? '#fbbf24' : '#22c55e');
            const bannerTxt = state === 'watch' ? 'WATCHING! HANDS OFF!' : (state === 'warn' ? 'TURNING AROUND...!' : 'LOOKING AWAY — PLAY!');
            drawCenterText(ctx, bannerTxt, w / 2, 76, 'bold 14px "Silkscreen", monospace', bannerCol);

            // Mini screen preview at bottom
            const playing = false;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(w / 2 - 90, h * 0.58, 180, 62);
            ctx.strokeStyle = bannerCol;
            ctx.strokeRect(w / 2 - 90, h * 0.58, 180, 62);
            drawMeter(ctx, w / 2 - 76, h * 0.58 + 24, 152, 18, prog / 100, '#2dd4bf', 'LEVEL PROGRESS');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. QUIET CHIP BAG
       ---------------------------------------------------------------------- */
    {
      id: 'p02-chip-bag',
      title: 'QUIET CHIP BAG',
      desc: 'Feather your hold to peel open a loud foil chip bag without spiking the noise meter.',
      command: 'OPEN QUIETLY!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PULSE SPACE / TAP TO OPEN WITHOUT CRINKLING',
      create(api) {
        let opened = 0;
        let noise = 0;
        let bags = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            const pulling = inp.action || inp.pointerDown;
            if (pulling) {
              opened += 44 * api.speed * dt;
              noise += 78 * api.speed * dt;
            } else {
              noise = Math.max(0, noise - 68 * dt);
            }

            if (noise >= 100) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
              return;
            }

            if (opened >= 100) {
              bags++;
              api.addScore(250);
              api.sfx('win');
              if (api.isDocket) {
                api.win();
              } else {
                opened = 0;
                noise = 15;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#141923';
            ctx.fillRect(0, 0, w, h);

            // Crinkly foil chip bag
            const cx = w / 2;
            const cy = h * 0.52;
            const jitter = noise > 60 ? (Math.random() - 0.5) * 6 : 0;
            const split = (opened / 100) * 28;

            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - 52 + jitter, cy - 58, 104, 118);
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(cx - 54 + jitter, cy - 62, 54 - split * 0.4, 12);
            ctx.fillRect(cx + split * 0.4 + jitter, cy - 62, 54 - split * 0.4, 12);

            // Exposed chips inside as bag opens
            if (opened > 15) {
              ctx.fillStyle = '#facc15';
              ctx.fillRect(cx - split, cy - 58, split * 2, 10);
            }
            drawCenterText(ctx, 'CRUNCH', cx + jitter, cy + 6, 'bold 26px "Jersey 10", monospace', '#fef08a');
            drawCenterText(ctx, 'CHIPS', cx + jitter, cy + 28, 'bold 20px "Jersey 10", monospace', '#ffffff');

            drawMeter(ctx, w * 0.16, 78, w * 0.68, 16, noise / 100, noise > 70 ? '#ef4444' : '#22c55e', 'CRINKLE NOISE (DON’T MAX!)');
            drawMeter(ctx, w * 0.16, h - 78, w * 0.68, 14, opened / 100, '#38bdf8', `BAG OPENED: ${Math.floor(opened)}%`);
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. NOTE PASS RICOCHET
       ---------------------------------------------------------------------- */
    {
      id: 'p02-note-pass',
      title: 'NOTE PASS',
      desc: 'Flick a folded note across the lecture hall to your friend’s desk without hitting the prof.',
      command: 'PASS THE NOTE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO FLICK FOLDED NOTE',
      create(api) {
        let aim = 0;
        let aimDir = 1;
        let note = null;
        let targetX = 0.5;
        let targetDir = 1;
        let blockerX = 0.35;
        let blockerDir = 1;
        let delivered = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            targetX += targetDir * 0.32 * api.speed * dt;
            if (targetX < 0.2 || targetX > 0.8) targetDir *= -1;

            blockerX += blockerDir * 0.46 * api.speed * dt;
            if (blockerX < 0.18 || blockerX > 0.82) blockerDir *= -1;

            if (!note) {
              aim += aimDir * 1.9 * api.speed * dt;
              if (aim < -0.95) { aim = -0.95; aimDir = 1; }
              if (aim > 0.95) { aim = 0.95; aimDir = -1; }
              if (inp.actionJustPressed || inp.pointerJustDown) {
                const spd = 430 * api.speed;
                note = { x: w / 2, y: h - 78, vx: Math.sin(aim) * spd, vy: -Math.cos(aim) * spd };
                api.sfx('jump');
              }
            } else {
              note.x += note.vx * dt;
              note.y += note.vy * dt;
              if (note.x < 16 || note.x > w - 16) { note.vx *= -1; api.sfx('blip'); }

              // Check blocker (professor patrolling mid-aisle)
              if (Math.abs(note.x - blockerX * w) < 26 && Math.abs(note.y - h * 0.48) < 22) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }

              // Check target friend desk
              if (Math.abs(note.x - targetX * w) < 34 && note.y < 105) {
                delivered++;
                api.addScore(150);
                api.sfx('win');
                note = null;
                if (api.isDocket) api.win();
                return;
              }

              if (note.y < 40) {
                note = null;
                api.sfx('hit');
                if (!api.isDocket) { dead = true; api.lose(); }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#24170f';
            ctx.fillRect(0, 0, w, h);

            // Friend's target desk
            const tx = targetX * w;
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(tx - 32, 74, 64, 22);
            drawCenterText(ctx, 'FRIEND', tx, 89, 'bold 9px "Silkscreen", monospace', '#052e16');

            // Patrolling professor blocker
            const bx = blockerX * w;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx - 24, h * 0.48 - 14, 48, 28);
            drawCenterText(ctx, 'PROF', bx, h * 0.48 + 4, 'bold 9px "Silkscreen", monospace', '#ffffff');

            // Aiming arrow
            if (!note) {
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(w / 2, h - 78);
              ctx.lineTo(w / 2 + Math.sin(aim) * 65, h - 78 - Math.cos(aim) * 65);
              ctx.stroke();
            } else {
              ctx.fillStyle = '#f7eb9c';
              ctx.fillRect(note.x - 10, note.y - 7, 20, 14);
            }

            // Launch desk
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 42, h - 74, 84, 16);
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. EYE-CONTACT CHICKEN
       ---------------------------------------------------------------------- */
    {
      id: 'p02-eye-chicken',
      title: 'EYE-CONTACT CHICKEN',
      desc: 'Hold to peek at your phone when the gaze cone passes away; look up before it sweeps you!',
      command: 'DODGE THE GAZE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO PEEK • RELEASE WHEN GAZE NEARS',
      create(api) {
        let gazeX = 0.15;
        let gazeDir = 1;
        let stealthPts = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            gazeX += gazeDir * (0.58 + (api.mode === 'turbo' ? 0.18 : 0)) * api.speed * dt;
            if (gazeX < 0.12) { gazeX = 0.12; gazeDir = 1; }
            if (gazeX > 0.88) { gazeX = 0.88; gazeDir = -1; }

            const peeking = inp.action || inp.pointerDown;
            const inSpotlight = Math.abs(gazeX - 0.5) < 0.14;

            if (peeking) {
              if (inSpotlight) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              stealthPts += 46 * api.speed * dt;
              api.addScore(Math.ceil(110 * dt));
              if (api.isDocket && stealthPts >= 100) api.win();
              else if (!api.isDocket && stealthPts >= 100) {
                stealthPts = 0;
                api.addScore(150);
                api.sfx('score');
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#121826';
            ctx.fillRect(0, 0, w, h);

            // Sweeping yellow gaze cone from front
            const gx = gazeX * w;
            ctx.fillStyle = Math.abs(gazeX - 0.5) < 0.14 ? 'rgba(239, 68, 68, 0.36)' : 'rgba(251, 191, 36, 0.25)';
            ctx.beginPath();
            ctx.moveTo(w / 2, 74);
            ctx.lineTo(gx - 58, h - 40);
            ctx.lineTo(gx + 58, h - 40);
            ctx.closePath();
            ctx.fill();

            api.drawProf(ctx, w / 2, 118, 1.5, Math.abs(gazeX - 0.5) < 0.14 ? 'coldcall' : 'squint');

            // Your back-row seat
            api.drawAvatar(ctx, w / 2, h - 66, 2.0, 'calm');
            drawMeter(ctx, w * 0.2, h - 54, w * 0.6, 12, stealthPts / 100, '#38bdf8', 'PHONE SCORE');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. FAKE TYPING MASH
       ---------------------------------------------------------------------- */
    {
      id: 'p02-fake-typing',
      title: 'FAKE TYPING MASH',
      desc: 'Professor is walking past your desk—mash alternating keys to type convincing fake notes!',
      command: 'TYPE FAST!',
      mobileControl: 'tap-zones',
      controlsHint: 'ALTERNATE A / D (OR TAP LEFT / RIGHT) FAST!',
      create(api) {
        const goalKeys = api.mode === 'turbo' ? 16 : 12;
        const sample = 'HOLDING: RES IPSA LOQUITUR ESTABLISHES PRIMA FACIE BREACH UNDER RULE 403 BALANCING.';
        let typed = 0;
        let expectLeft = true;
        let credibility = 65;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              credibility -= (24 + typed * 0.4) * api.speed * dt;
              if (credibility <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            const hitL = inp.leftJustPressed;
            const hitR = inp.rightJustPressed;
            const hitSpace = inp.actionJustPressed && !hitL && !hitR;

            if ((expectLeft && (hitL || hitSpace)) || (!expectLeft && (hitR || hitSpace))) {
              expectLeft = !expectLeft;
              typed++;
              credibility = Math.min(100, credibility + 14);
              api.addScore(40);
              api.sfx('blip');
              if (api.isDocket && typed >= goalKeys) api.win();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, w, h);

            // Fake doc header
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(0, 0, w, 52);
            drawCenterText(ctx, 'LECTURE_NOTES.DOC', w / 2, 34, 'bold 12px "Silkscreen", monospace', '#ffffff');

            // Typed text preview
            const chars = Math.min(sample.length, typed * 5);
            const txt = sample.slice(0, chars) + '_';
            ctx.fillStyle = '#1e293b';
            ctx.font = 'bold 15px monospace';
            const line1 = txt.slice(0, 28);
            const line2 = txt.slice(28, 56);
            const line3 = txt.slice(56, 84);
            ctx.fillText(line1, 22, 108);
            ctx.fillText(line2, 22, 132);
            ctx.fillText(line3, 22, 156);

            // Alternating key prompts
            const kw = 82;
            const ky = h - 135;
            ctx.fillStyle = expectLeft ? '#22c55e' : '#cbd5e1';
            ctx.fillRect(w / 2 - kw - 12, ky, kw, 44);
            ctx.fillStyle = !expectLeft ? '#22c55e' : '#cbd5e1';
            ctx.fillRect(w / 2 + 12, ky, kw, 44);
            drawCenterText(ctx, '[ A ]', w / 2 - kw / 2 - 12, ky + 28, 'bold 22px "Jersey 10", monospace', '#0f172a');
            drawCenterText(ctx, '[ D ]', w / 2 + kw / 2 + 12, ky + 28, 'bold 22px "Jersey 10", monospace', '#0f172a');

            drawMeter(ctx, w * 0.16, h - 72, w * 0.68, 14, api.isDocket ? typed / goalKeys : credibility / 100, '#2563eb', api.isDocket ? `KEYSTROKES ${typed}/${goalKeys}` : 'CREDIBILITY');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. DESK DRAWER STASH
       ---------------------------------------------------------------------- */
    {
      id: 'p02-desk-stash',
      title: 'DESK DRAWER STASH',
      desc: 'Hide contraband snacks & controllers as they cross your drawer—leave your casebook out!',
      command: 'STASH ITEMS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CONTRABAND CROSSES DRAWER',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const labels = [
          { name: 'PSP', bad: true, col: '#38bdf8' },
          { name: 'SNACK', bad: true, col: '#f59e0b' },
          { name: 'AIRPOD', bad: true, col: '#e2e8f0' },
          { name: 'BOOK', bad: false, col: '#22c55e' }
        ];
        let item = null;
        let stashed = 0;
        let dead = false;

        function spawnItem(w) {
          const pick = labels[Math.floor(api.rng() * (api.isDocket ? 3 : labels.length))];
          item = { x: -30, w: 54, speed: 220 * api.speed, ...pick };
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (!item) spawnItem(w);
            item.x += item.speed * dt;

            const inZone = Math.abs((item.x + item.w / 2) - w / 2) < 48;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (inZone && item.bad) {
                stashed++;
                api.addScore(100);
                api.sfx('score');
                item = null;
                if (api.isDocket && stashed >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (item && item.x > w + 30) {
              if (item.bad && !api.isDocket) {
                dead = true;
                api.sfx('fail');
                api.lose();
              } else {
                if (!item.bad) api.addScore(50);
                item = null;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#472d1c';
            ctx.fillRect(0, 0, w, h);

            // Center drawer slot
            ctx.fillStyle = '#1c120b';
            ctx.fillRect(w / 2 - 46, h * 0.42, 92, 74);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - 46, h * 0.42, 92, 74);
            drawCenterText(ctx, 'DRAWER', w / 2, h * 0.42 + 90, 'bold 10px "Silkscreen", monospace', '#fbbf24');

            if (item) {
              ctx.fillStyle = item.col;
              ctx.fillRect(item.x, h * 0.42 + 16, item.w, 40);
              ctx.strokeStyle = '#0f172a';
              ctx.lineWidth = 2;
              ctx.strokeRect(item.x, h * 0.42 + 16, item.w, 40);
              drawCenterText(ctx, item.name, item.x + item.w / 2, h * 0.42 + 41, 'bold 11px "Silkscreen", monospace', '#0f172a');
            }

            if (api.isDocket) drawCenterText(ctx, `STASHED ${stashed}/${goal}`, w / 2, 82, 'bold 12px "Silkscreen", monospace', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. AIRPOD HAIR TUCK
       ---------------------------------------------------------------------- */
    {
      id: 'p02-airpod-tuck',
      title: 'AIRPOD HAIR TUCK',
      desc: 'Keep your slipping wireless earbud tucked inside the green stealth zone without knocking it out.',
      command: 'KEEP IT TUCKED!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'TAP SPACE / SCREEN TO NUDGE AIRPOD UP',
      create(api) {
        let pos = 0.55; // 0 = fallen out, 1 = too high
        let vel = 0;
        let holdSec = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 2.9;

        return {
          update(dt, inp) {
            if (dead) return;
            vel -= 0.72 * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              vel = 0.52;
              api.sfx('blip');
            }
            pos += vel * dt;

            if (pos <= 0.05 || pos >= 0.96) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (pos >= 0.34 && pos <= 0.72) {
              holdSec += dt;
              api.addScore(Math.ceil(90 * dt));
              if (api.isDocket && holdSec >= winSec) api.win();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Vertical stealth meter track
            const tx = w / 2 - 22;
            const ty = 82;
            const th = h - 165;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(tx, ty, 44, th);

            // Safe green zone
            ctx.fillStyle = 'rgba(34, 197, 94, 0.36)';
            ctx.fillRect(tx + 2, ty + th * 0.28, 40, th * 0.38);
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.strokeRect(tx + 2, ty + th * 0.28, 40, th * 0.38);

            // White AirPod sprite
            const ay = ty + (1 - pos) * th;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(w / 2 - 8, ay - 10, 16, 12);
            ctx.fillRect(w / 2 - 3, ay + 2, 6, 14);

            drawCenterText(ctx, api.isDocket ? `TUCKED ${holdSec.toFixed(1)}/${winSec.toFixed(1)}s` : 'KEEP IN GREEN!', w / 2, 68, 'bold 11px "Silkscreen", monospace', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. BATTERY DASH
       ---------------------------------------------------------------------- */
    {
      id: 'p02-battery-dash',
      title: 'BATTERY DASH',
      desc: 'Your laptop is at 3%! Line up the power brick with the floor outlet and jam it in.',
      command: 'PLUG IT IN!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO ALIGN • SPACE / TAP TO PLUG',
      create(api) {
        let plugX = 0.5;
        let outletX = 0.2 + api.rng() * 0.6;
        let outletDir = 1;
        let battery = 100;
        let plugged = 0;
        let dead = false;
        const goal = api.mode === 'turbo' ? 2 : 1;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (!api.isDocket) {
              battery -= 20 * api.speed * dt;
              if (battery <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            outletX += outletDir * 0.38 * api.speed * dt;
            if (outletX < 0.16 || outletX > 0.84) outletDir *= -1;

            if (inp.left) plugX -= 0.78 * dt;
            if (inp.right) plugX += 0.78 * dt;
            if (inp.dragDeltaX) plugX += inp.dragDeltaX / Math.max(200, w);
            plugX = clamp(plugX, 0.12, 0.88);

            if (inp.actionJustPressed || (inp.pointerJustDown && Math.abs(inp.dragDeltaX) < 4)) {
              if (Math.abs(plugX - outletX) < 0.085) {
                plugged++;
                battery = 100;
                api.addScore(180);
                api.sfx('win');
                outletX = 0.2 + api.rng() * 0.6;
                if (api.isDocket && plugged >= goal) api.win();
              } else {
                api.shake();
                api.sfx('hit');
                battery -= 25;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);

            // Wall strip & outlet
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 82, w, 44);
            const ox = outletX * w;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(ox - 18, 88, 36, 32);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(ox - 8, 96, 4, 12);
            ctx.fillRect(ox + 4, 96, 4, 12);

            // Charger plug
            const px = plugX * w;
            const py = h - 110;
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(px - 8, py - 14, 4, 14);
            ctx.fillRect(px + 4, py - 14, 4, 14);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(px - 16, py, 32, 28);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(px - 3, py + 28, 6, 44);

            drawCenterText(ctx, api.isDocket ? `PLUG ${plugged}/${goal}` : `BATTERY: ${Math.max(1, Math.ceil(battery * 0.1))}%`, w / 2, 70, 'bold 11px "Silkscreen", monospace', battery < 35 ? '#ef4444' : '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. SNOOZE CATCHER
       ---------------------------------------------------------------------- */
    {
      id: 'p02-snooze-catcher',
      title: 'SNOOZE CATCHER',
      desc: 'Fight off 8 AM lecture drowsiness—mash to force your heavy eyelids back open!',
      command: 'STAY AWAKE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO STAY AWAKE',
      create(api) {
        let awake = 68;
        let survived = 0;
        let zzzs = [];
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.6 : 3.0;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            survived += dt;
            awake -= (26 + survived * 1.4) * api.speed * dt;

            if (api.rng() < 0.08) {
              zzzs.push({ x: 40 + api.rng() * (w - 80), y: h - 70, vy: 55 });
            }
            for (let i = zzzs.length - 1; i >= 0; i--) {
              zzzs[i].y -= zzzs[i].vy * dt;
              if (zzzs[i].y < 50) zzzs.splice(i, 1);
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              awake = Math.min(100, awake + 16);
              api.addScore(25);
              api.sfx('blip');
              if (zzzs.length) zzzs.pop();
            }

            if (awake <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Blurry classroom backdrop
            ctx.fillStyle = '#1f4232';
            ctx.fillRect(0, 0, w, h);
            drawCenterText(ctx, 'RULE AGAINST PERPETUITIES...', w / 2, h / 2, 'bold 16px "DotGothic16", monospace', 'rgba(255,255,255,0.45)');

            zzzs.forEach((z) => {
              drawCenterText(ctx, 'Zzz', z.x, z.y, 'bold 18px "Jersey 10", monospace', '#93c5fd');
            });

            // Closing dark eyelids from top and bottom!
            const shut = (1 - clamp(awake / 100, 0, 1)) * (h * 0.5);
            ctx.fillStyle = '#05070c';
            ctx.fillRect(0, 0, w, shut);
            ctx.fillRect(0, h - shut, w, shut);

            drawCenterText(ctx, api.isDocket ? `AWAKE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : `ALERTNESS: ${Math.ceil(awake)}%`, w / 2, 72, 'bold 11px "Silkscreen", monospace', awake < 35 ? '#ef4444' : '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. CHALKBOARD BLINDSPOT
       ---------------------------------------------------------------------- */
    {
      id: 'p02-blindspot',
      title: 'CHALKBOARD BLINDSPOT',
      desc: 'Slide behind your tall classmate’s shadow while the professor paces across the front.',
      command: 'STAY HIDDEN!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO STAY IN THE SAFE SHADOW',
      create(api) {
        let px = 0.5;
        let profX = 0.5;
        let profDir = 1;
        let exposed = 0;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.6 : 3.0;

        return {
          update(dt, inp, w) {
            if (dead) return;
            survived += dt;
            profX += profDir * 0.36 * api.speed * dt;
            if (profX < 0.2 || profX > 0.8) profDir *= -1;

            if (inp.left) px -= 0.72 * dt;
            if (inp.right) px += 0.72 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.14, 0.86);

            // Tall classmate sits at (0.5, 0.52) casting shadow away from profX
            const shadowCenter = 0.5 + (0.5 - profX) * 0.72;
            const hidden = Math.abs(px - shadowCenter) < 0.14;

            if (hidden) {
              exposed = Math.max(0, exposed - 40 * dt);
              api.addScore(Math.ceil(90 * dt));
            } else {
              exposed += 62 * api.speed * dt;
            }

            if (exposed >= 100) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Bright floor = exposed sightline
            ctx.fillStyle = '#3b2b18';
            ctx.fillRect(0, 0, w, h);

            const shadowCenter = (0.5 + (0.5 - profX) * 0.72) * w;

            // Safe dark blindspot shadow polygon cast behind tall classmate
            ctx.fillStyle = '#090d16';
            ctx.beginPath();
            ctx.moveTo(w * 0.5 - 26, h * 0.48);
            ctx.lineTo(w * 0.5 + 26, h * 0.48);
            ctx.lineTo(shadowCenter + 54, h);
            ctx.lineTo(shadowCenter - 54, h);
            ctx.closePath();
            ctx.fill();

            // Professor pacing at top
            api.drawProf(ctx, profX * w, 114, 1.4, exposed > 40 ? 'coldcall' : 'patrol');

            // Tall classmate blocking sightline
            ctx.fillStyle = '#475569';
            ctx.fillRect(w * 0.5 - 26, h * 0.44, 52, 24);
            drawCenterText(ctx, 'TALL KID', w * 0.5, h * 0.44 + 16, 'bold 8px "Silkscreen", monospace', '#f8fafc');

            // Your student avatar sliding at bottom
            api.drawAvatar(ctx, px * w, h - 62, 1.65, exposed > 40 ? 'squint' : 'calm');

            drawMeter(ctx, w * 0.2, 56, w * 0.6, 12, exposed / 100, exposed > 50 ? '#ef4444' : '#22c55e', api.isDocket ? `HIDE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'EXPOSURE');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-02',
    num: 'P02',
    name: 'Back-Row Stealth',
    accent: '#38bdf8',
    games: GAMES
  });
})();
