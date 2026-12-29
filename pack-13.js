/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 13: GTA 6: LEONIDA CHAOS (10 GAMES)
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
    ctx.strokeStyle = color || '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#f43f5e';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. 5-STAR ESCAPE
       ---------------------------------------------------------------------- */
    {
      id: 'p13-wanted-escape',
      title: '5-STAR ESCAPE',
      desc: 'Weave your neon Leonida coupe across 3 palm-lined highway lanes to dodge cruiser roadblocks!',
      command: 'DODGE COPS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO SWITCH HIGHWAY LANES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let cruisers = [];
        let spawnT = 0.25;
        let dodged = 0;
        let roadOff = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            roadOff = (roadOff + 320 * api.speed * dt) % 44;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.68 / api.speed;
              const open = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== open) cruisers.push({ lane: l, y: 52, counted: l === (open + 1) % 3 });
              }
            }

            const py = h - 88;
            for (let i = cruisers.length - 1; i >= 0; i--) {
              const c = cruisers[i];
              c.y += 245 * api.speed * dt;
              if (c.lane === lane && Math.abs(c.y - py) < 26) {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
                return;
              }
              if (c.counted && c.y > py + 28) {
                c.counted = false;
                dodged++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && dodged >= goal) api.win();
              }
              if (c.y > h) cruisers.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Vice sunset strips on sides + asphalt highway
            ctx.fillStyle = '#3b0764';
            ctx.fillRect(0, 0, w, h);
            const rx = w * 0.14;
            const rw = w * 0.72;
            const lw = rw / 3;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(rx, 0, rw, h);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(rx - 4, 0, 4, h);
            ctx.fillRect(rx + rw, 0, 4, h);

            // Scrolling dashed lane stripes
            ctx.fillStyle = '#facc15';
            for (let y = roadOff - 44; y < h; y += 44) {
              ctx.fillRect(rx + lw - 2, y, 4, 22);
              ctx.fillRect(rx + lw * 2 - 2, y, 4, 22);
            }

            // Police Cruisers with flashing red/blue lightbars
            const flash = Math.floor(performance.now() / 120) % 2 === 0;
            cruisers.forEach((c) => {
              const cx = rx + c.lane * lw + lw / 2;
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(cx - 18, c.y - 22, 36, 44);
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(cx - 16, c.y - 8, 32, 16);
              ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
              ctx.fillRect(cx - 14, c.y - 4, 13, 6);
              ctx.fillStyle = flash ? '#3b82f6' : '#ef4444';
              ctx.fillRect(cx + 1, c.y - 4, 13, 6);
            });

            // Player Hot-Pink Vice Supercar
            const px = rx + lane * lw + lw / 2;
            const py = h - 88;
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(px - 17, py - 24, 34, 48);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(px - 12, py - 10, 24, 16);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(px - 14, py - 24, 7, 5);
            ctx.fillRect(px + 7, py - 24, 7, 5);

            drawGoalBadge(ctx, w, api.isDocket ? `★★★★★ ${dodged}/${goal}` : '★★★★★ EVADE!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. SWAMP GATOR
       ---------------------------------------------------------------------- */
    {
      id: 'p13-gator-wrangle',
      title: 'SWAMP GATOR',
      desc: 'A giant Leonida alligator wandered into the mini-mart—mash to wrestle its snapping jaws shut!',
      command: 'SHUT JAWS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO WRESTLE THE GATOR’S JAWS SHUT!',
      create(api) {
        let shut = 36; // 0 = chomped, 100 = wrangled
        let wrangledT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (wrangledT > 0) {
              wrangledT -= dt;
              if (wrangledT <= 0) {
                if (api.isDocket) api.win();
                else shut = 40;
              }
              return;
            }

            shut -= (api.mode === 'turbo' ? 32 : 25) * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              shut += 11.8;
              api.addScore(20);
              api.sfx('blip');
            }

            if (shut >= 100) {
              shut = 100;
              wrangledT = 0.72;
              api.addScore(220);
              api.sfx('win');
              api.shake();
              return;
            }

            if (shut <= 0) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            // Neon Leonida Convenience Store tile floor
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(0, 52, w, 16);

            const cx = w / 2;
            const cy = h * 0.56;
            const gap = (1 - clamp(shut / 100, 0, 1)) * 64;

            // Gator Snout Upper Jaw
            ctx.fillStyle = '#15803d';
            ctx.fillRect(cx - 86, cy - 36 - gap * 0.6, 172, 32);
            // Gator Lower Jaw
            ctx.fillStyle = '#166534';
            ctx.fillRect(cx - 80, cy + 4 + gap * 0.4, 160, 26);

            // Sharp White Teeth
            ctx.fillStyle = '#ffffff';
            for (let tx = cx - 72; tx <= cx + 64; tx += 22) {
              ctx.fillRect(tx, cy - 4 - gap * 0.6, 8, 12);
              ctx.fillRect(tx + 6, cy - 6 + gap * 0.4, 8, 12);
            }

            // Gator Yellow Eyes
            ctx.fillStyle = '#facc15';
            ctx.fillRect(cx + 42, cy - 52 - gap * 0.6, 18, 16);
            ctx.fillStyle = '#09090b';
            ctx.fillRect(cx + 48, cy - 49 - gap * 0.6, 6, 10);

            // Tape wrap progress
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(w * 0.16, h - 76, w * 0.68, 16);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(w * 0.16 + 2, h - 74, (w * 0.68 - 4) * clamp(shut / 100, 0, 1), 12);

            if (wrangledT > 0) {
              drawCenterText(ctx, 'FLORIDA MAN WINS!!', cx, 118, 'bold 34px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, `GRIP: ${Math.floor(shut)}%`, '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. VAULT CRACK
       ---------------------------------------------------------------------- */
    {
      id: 'p13-vault-crack',
      title: 'VAULT CRACK',
      desc: 'Spin the stainless-steel heist safe dial and tap the instant the pin hits the glowing pink notch!',
      command: 'CRACK SAFE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN SPINNING PIN HITS PINK NOTCH',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let angle = 0;
        let dir = 1;
        let speed = 2.65 * api.speed;
        let notch = 1.1 + api.rng() * 3.8;
        let pins = 0;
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
            angle = norm(angle + dir * speed * dt);
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (dist(angle, notch) <= (api.mode === 'turbo' ? 0.34 : 0.44)) {
                pins++;
                api.addScore(130);
                api.sfx('score');
                dir *= -1;
                speed = Math.min(5.2, speed + 0.35);
                notch = norm(angle + dir * (1.4 + api.rng() * 2.6));
                if (api.isDocket && pins >= goal) api.win();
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

            const cx = w / 2;
            const cy = h * 0.54;
            const r = Math.min(w, h) * 0.28;

            // Vault Steel Door
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

            // Glowing pink laser notch
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.arc(cx, cy, r - 4, notch - 0.32, notch + 0.32);
            ctx.stroke();

            // Rotating Vault Handle & Pin
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angle) * (r - 6), cy + Math.sin(angle) * (r - 6));
            ctx.stroke();

            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(angle) * (r - 4), cy + Math.sin(angle) * (r - 4), 8, 0, Math.PI * 2);
            ctx.fill();

            drawCenterText(ctx, `${pins}/${goal}`, cx, cy + 8, 'bold 28px "Jersey 10", monospace', '#ffffff');
            drawGoalBadge(ctx, w, 'UNLOCK VAULT TUMBLERS!', '#f43f5e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. CHOPPER SPOTLIGHT
       ---------------------------------------------------------------------- */
    {
      id: 'p13-chopper-search',
      title: 'CHOPPER SPOTLIGHT',
      desc: 'Stay hidden in the dark alley shadows as the police helicopter sweeps its searchlight over Vice Beach!',
      command: 'DODGE BEAM!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO STAY OUT OF THE WHITE SPOTLIGHT',
      create(api) {
        let px = 0.22;
        let lightX = 0.72;
        let lightVx = -0.45;
        let survived = 0;
        let heat = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        return {
          update(dt, inp, w) {
            if (dead) return;
            survived += dt;
            if (inp.left) px -= 0.88 * dt;
            if (inp.right) px += 0.88 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.1, 0.9);

            // Chopper actively hunts slightly toward player!
            const pull = Math.sign(px - lightX) * 0.42 * api.speed;
            lightVx = clamp(lightVx + pull * dt, -0.58 * api.speed, 0.58 * api.speed);
            lightX += lightVx * dt;
            if (lightX < 0.12 || lightX > 0.88) lightVx *= -1;

            const lit = Math.abs(px - lightX) < 0.16;
            if (lit) {
              heat += 95 * api.speed * dt;
              if (heat >= 100) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            } else {
              heat = Math.max(0, heat - 45 * dt);
              api.addScore(Math.ceil(95 * dt));
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Nighttime boardwalk asphalt
            ctx.fillStyle = '#090b14';
            ctx.fillRect(0, 0, w, h);

            // Neon storefront outlines along top
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
            ctx.lineWidth = 2;
            ctx.strokeRect(18, 78, w - 36, 42);

            const lx = lightX * w;
            const ly = h - 92;

            // Sweeping Helicopter Searchlight Cone & Pool!
            const caught = Math.abs(px - lightX) < 0.16;
            ctx.fillStyle = caught ? 'rgba(239, 68, 68, 0.34)' : 'rgba(248, 250, 252, 0.25)';
            ctx.beginPath();
            ctx.moveTo(w / 2, 0);
            ctx.lineTo(lx - 64, ly + 28);
            ctx.lineTo(lx + 64, ly + 28);
            ctx.closePath(); ctx.fill();

            ctx.beginPath();
            ctx.ellipse(lx, ly + 10, 62, 24, 0, 0, Math.PI * 2);
            ctx.fill();

            api.drawAvatar(ctx, px * w, ly + 18, 1.5, caught ? 'squint' : 'calm');

            drawGoalBadge(ctx, w, api.isDocket ? `EVADE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : (caught ? 'SPOTTED! MOVE!!' : 'STAY IN SHADOWS!'), caught ? '#ef4444' : '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. PAY 'N' SPRAY
       ---------------------------------------------------------------------- */
    {
      id: 'p13-paint-spray',
      title: "PAY 'N' SPRAY",
      desc: 'Whip your wanted getaway car cleanly through the flashing garage door to respray and clear your stars!',
      command: 'RESPRAY CAR!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CAR ALIGNS WITH OPEN GARAGE BAY',
      create(api) {
        let carX = 0.14;
        let dir = 1;
        let sprayedT = 0;
        let colorIdx = 0;
        const paintCols = ['#f43f5e', '#2dd4bf', '#facc15', '#a855f7'];
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (sprayedT > 0) {
              sprayedT -= dt;
              if (sprayedT <= 0) {
                carX = 0.14;
                if (api.isDocket) api.win();
              }
              return;
            }

            carX += dir * (0.95 * api.speed) * dt;
            if (carX < 0.12) { carX = 0.12; dir = 1; }
            if (carX > 0.88) { carX = 0.88; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (Math.abs(carX - 0.5) <= (api.mode === 'turbo' ? 0.09 : 0.13)) {
                carX = 0.5;
                colorIdx = (colorIdx + 1) % paintCols.length;
                sprayedT = 0.72;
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
            ctx.fillStyle = '#18181b';
            ctx.fillRect(0, 0, w, h);

            // Neon Pay 'N' Spray Garage Building
            const gx = w / 2;
            const gy = h * 0.44;
            ctx.fillStyle = '#334155';
            ctx.fillRect(gx - 78, gy - 54, 156, 108);
            ctx.fillStyle = '#09090b';
            ctx.fillRect(gx - 48, gy - 14, 96, 68);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.strokeRect(gx - 48, gy - 14, 96, 68);
            drawCenterText(ctx, "PAY 'N' SPRAY", gx, gy - 26, 'bold 12px "Silkscreen", monospace', '#f43f5e');

            // Street lane
            const roadY = h * 0.72;
            ctx.fillStyle = '#27272a';
            ctx.fillRect(0, roadY - 26, w, 58);

            // Car sliding along street (pulls into bay on hit!)
            const cx = carX * w;
            const cy = sprayedT > 0 ? gy + 24 : roadY;
            ctx.fillStyle = paintCols[colorIdx];
            ctx.fillRect(cx - 28, cy - 14, 56, 26);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - 14, cy - 10, 28, 12);

            if (sprayedT > 0) {
              drawCenterText(ctx, 'STARS CLEARED!!', gx, 118, 'bold 34px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, sprayedT > 0 ? '☆☆☆☆☆ CLEAN!' : '★★★★★ PULL INTO BAY!', sprayedT > 0 ? '#4ade80' : '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. AIRBOAT SLALOM
       ---------------------------------------------------------------------- */
    {
      id: 'p13-airboat-slalom',
      title: 'AIRBOAT SLALOM',
      desc: 'Rip a roaring Leonida fanboat through the murky Everglades, weaving past floating cypress logs!',
      command: 'DODGE LOGS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO STEER AIRBOAT AROUND LOGS',
      create(api) {
        let bx = 0.5;
        let logs = [];
        let spawnT = 0.25;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            survived += dt;
            if (inp.left) bx -= 0.9 * dt;
            if (inp.right) bx += 0.9 * dt;
            if (inp.dragDeltaX) bx += inp.dragDeltaX / Math.max(200, w);
            bx = clamp(bx, 0.12, 0.88);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.5 / api.speed;
              logs.push({ x: 0.16 + api.rng() * 0.68, y: 54, w: 66 + api.rng() * 34 });
            }

            const boatY = h - 88;
            for (let i = logs.length - 1; i >= 0; i--) {
              const l = logs[i];
              l.y += 225 * api.speed * dt;
              if (Math.abs(l.y - boatY) < 22 && Math.abs(l.x * w - bx * w) < l.w / 2 + 12) {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
                return;
              }
              if (l.y > h) {
                logs.splice(i, 1);
                api.addScore(40);
              }
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Swamp green water
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#047857';
            ctx.fillRect(w * 0.08, 0, w * 0.84, h);

            // Floating wooden logs
            logs.forEach((l) => {
              ctx.fillStyle = '#78350f';
              ctx.fillRect(l.x * w - l.w / 2, l.y - 10, l.w, 20);
              ctx.fillStyle = '#92400e';
              ctx.fillRect(l.x * w - l.w / 2 + 4, l.y - 6, l.w - 8, 6);
            });

            // Fanboat + spinning rear cage
            const x = bx * w;
            const y = h - 88;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(x - 16, y - 24, 32, 46);
            ctx.fillStyle = '#334155';
            ctx.fillRect(x - 14, y + 6, 28, 16);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(x - 12, y + 24, 24, 14); // Wake spray

            drawGoalBadge(ctx, w, api.isDocket ? `SWAMP ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'AVOID CYPRESS LOGS!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. SIGNAL BREACH
       ---------------------------------------------------------------------- */
    {
      id: 'p13-hotspot-hack',
      title: 'SIGNAL BREACH',
      desc: 'Punch in the 3-node Vice security bypass code in order before the firewall slams shut!',
      command: 'HACK SYSTEM!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP NODE) TO MATCH CODE',
      create(api) {
        const nodes = [
          { lbl: '0xA', key: '[A]', col: '#2dd4bf' },
          { lbl: '0xB', key: '[SPACE]', col: '#f43f5e' },
          { lbl: '0xC', key: '[D]', col: '#facc15' }
        ];
        let code = [];
        let idx = 0;
        let dead = false;

        function nextCode() {
          const len = api.mode === 'turbo' ? 4 : 3;
          code = [];
          for (let i = 0; i < len; i++) code.push(Math.floor(api.rng() * 3));
          idx = 0;
        }
        nextCode();

        return {
          update(dt, inp) {
            if (dead) return;
            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === code[idx]) {
                idx++;
                api.addScore(80);
                api.sfx('blip');
                if (idx >= code.length) {
                  api.addScore(150);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else nextCode();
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
            ctx.fillStyle = '#071318';
            ctx.fillRect(0, 0, w, h);

            // Terminal sequence box
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 2;
            ctx.strokeRect(w * 0.1, 88, w * 0.8, 72);

            const stepW = (w * 0.76) / code.length;
            code.forEach((nIdx, i) => {
              const n = nodes[nIdx];
              const cx = w * 0.12 + i * stepW + stepW / 2;
              const done = i < idx;
              const cur = i === idx;
              ctx.fillStyle = done ? '#22c55e' : (cur ? n.col : '#1e293b');
              ctx.fillRect(cx - 28, 102, 56, 44);
              drawCenterText(ctx, done ? 'OK' : n.lbl, cx, 130, 'bold 14px "Silkscreen", monospace', done || cur ? '#09090b' : '#94a3b8');
            });

            // 3 Terminal Input Keys
            const bw = (w - 44) / 3;
            nodes.forEach((n, i) => {
              const bx = 12 + i * (bw + 10);
              const by = h - 134;
              ctx.fillStyle = n.col;
              ctx.fillRect(bx, by, bw, 56);
              drawCenterText(ctx, n.lbl, bx + bw / 2, by + 26, 'bold 20px "Jersey 10", monospace', '#09090b');
              drawCenterText(ctx, n.key, bx + bw / 2, by + 48, 'bold 9px "Silkscreen", monospace', '#09090b');
            });

            drawGoalBadge(ctx, w, `BYPASS ${idx}/${code.length}`, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. GETAWAY SHIFT
       ---------------------------------------------------------------------- */
    {
      id: 'p13-getaway-shift',
      title: 'GETAWAY SHIFT',
      desc: 'Snap crisp manual upshifts right inside the blazing pink redline to outrun the Vice cruisers!',
      command: 'SHIFT GEARS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN TACHOMETER HITS PINK REDLINE',
      create(api) {
        const goalGears = api.mode === 'turbo' ? 3 : 2;
        let rpm = 0;
        let gear = 1;
        let shifts = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            rpm += (0.58 + gear * 0.14) * api.speed * dt;
            if (rpm >= 1.04) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (rpm >= 0.72 && rpm <= 0.96) {
                shifts++;
                gear++;
                rpm = 0.22;
                api.addScore(130);
                api.sfx('score');
                api.shake();
                if (api.isDocket && shifts >= goalGears) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#110c1c';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.56;
            const r = Math.min(w, h) * 0.3;

            // Retro Synthwave Tachometer Arc
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 18;
            ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();

            // Hot Pink Shift Redline Zone (0.72..0.96)
            const a0 = Math.PI * 0.85;
            const span = Math.PI * 1.3;
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 18;
            ctx.beginPath(); ctx.arc(cx, cy, r, a0 + span * 0.72, a0 + span * 0.96); ctx.stroke();

            // Needle
            const needleAng = a0 + span * clamp(rpm, 0, 1);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(needleAng) * (r - 12), cy + Math.sin(needleAng) * (r - 12));
            ctx.stroke();

            drawCenterText(ctx, `G${gear}`, cx, cy + 16, 'bold 42px "Jersey 10", monospace', '#2dd4bf');
            drawGoalBadge(ctx, w, api.isDocket ? `SHIFTS ${shifts}/${goalGears}` : 'SHIFT IN PINK ZONE!', '#f43f5e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. VICE ROOFTOP JUMP
       ---------------------------------------------------------------------- */
    {
      id: 'p13-rooftop-jump',
      title: 'VICE ROOFTOP JUMP',
      desc: 'Hold throttle to charge your stunt bike and release in the neon boost zone to clear the skyscraper gap!',
      command: 'CLEAR THE GAP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN • RELEASE IN GREEN BOOST ZONE',
      create(api) {
        let charging = false;
        let power = 0;
        let jump = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (jump) {
              jump.t += dt * 1.75;
              if (jump.t >= 1) {
                const ok = jump.good;
                jump = null;
                power = 0;
                if (ok) {
                  api.addScore(200);
                  api.sfx('win');
                  if (api.isDocket) api.win();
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
              power = clamp(power + 1.05 * api.speed * dt, 0, 1.08);
            } else if (charging) {
              charging = false;
              const good = power >= 0.64 && power <= 0.94;
              jump = { t: 0, good };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Vice Palm Sunset Gradient
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#581c87');
            grad.addColorStop(0.55, '#f43f5e');
            grad.addColorStop(1, '#fb923c');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            const roofY = h - 98;
            // Left takeoff skyscraper + ramp
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, roofY, w * 0.34, 98);
            ctx.beginPath();
            ctx.moveTo(w * 0.24, roofY); ctx.lineTo(w * 0.34, roofY - 22); ctx.lineTo(w * 0.34, roofY);
            ctx.closePath(); ctx.fill();

            // Right landing skyscraper
            ctx.fillRect(w * 0.66, roofY, w * 0.34, 98);
            ctx.fillStyle = '#2dd4bf';
            ctx.fillRect(w * 0.66, roofY, w * 0.34, 5);

            // Stunt Bike
            let bx = w * 0.2;
            let by = roofY - 12;
            if (jump) {
              const endX = jump.good ? w * 0.78 : w * 0.5;
              bx = w * 0.32 + (endX - w * 0.32) * jump.t;
              by = (roofY - 16) - Math.sin(jump.t * Math.PI) * (jump.good ? 96 : 40) + (jump.good ? 0 : jump.t * 50);
            }
            ctx.fillStyle = '#facc15';
            ctx.fillRect(bx - 16, by - 10, 32, 12);
            ctx.fillStyle = '#09090b';
            ctx.beginPath(); ctx.arc(bx - 10, by + 4, 6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(bx + 10, by + 4, 6, 0, Math.PI * 2); ctx.fill();

            // Charge Boost Meter
            const mx = w * 0.16;
            const mw = w * 0.68;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(mx, 86, mw, 18);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(mx + mw * 0.64, 88, mw * 0.3, 14);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(mx, 90, mw * clamp(power, 0, 1), 10);

            drawGoalBadge(ctx, w, 'STUNT JUMP BONUS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. HEIST CASH GRAB
       ---------------------------------------------------------------------- */
    {
      id: 'p13-cash-grab',
      title: 'HEIST CASH GRAB',
      desc: 'Slide your open duffel bag under falling green cash stacks—never catch flashing red dye packs!',
      command: 'BAG THE CASH!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG DUFFEL BAG TO CATCH GREEN CASH',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let px = 0.5;
        let drops = [];
        let spawnT = 0.2;
        let bagged = 0;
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
              spawnT = 0.45 / api.speed;
              const dye = api.rng() < 0.34;
              drops.push({ x: 0.12 + api.rng() * 0.76, y: 54, vy: (185 + api.rng() * 60) * api.speed, dye });
            }

            const bagY = h - 84;
            for (let i = drops.length - 1; i >= 0; i--) {
              const d = drops[i];
              d.y += d.vy * dt;
              if (Math.abs(d.x * w - px * w) < 34 && Math.abs(d.y - bagY) < 24) {
                if (d.dye) {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                } else {
                  bagged++;
                  drops.splice(i, 1);
                  api.addScore(100);
                  api.sfx('score');
                  if (api.isDocket && bagged >= goal) api.win();
                }
                continue;
              }
              if (d.y > h - 34) drops.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            drops.forEach((d) => {
              const dx = d.x * w;
              ctx.fillStyle = d.dye ? '#ef4444' : '#22c55e';
              ctx.fillRect(dx - 18, d.y - 10, 36, 20);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(dx - 4, d.y - 10, 8, 20);
              drawCenterText(ctx, d.dye ? 'DYE' : '$', dx, d.y + 5, 'bold 11px "Silkscreen", monospace', '#0f172a');
            });

            // Heist Duffel Bag
            const bx = px * w;
            const by = h - 84;
            ctx.fillStyle = '#18181b';
            ctx.fillRect(bx - 32, by - 10, 64, 28);
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(bx - 32, by - 10, 64, 28);
            drawCenterText(ctx, 'LOOT', bx, by + 9, 'bold 10px "Silkscreen", monospace', '#4ade80');

            drawGoalBadge(ctx, w, api.isDocket ? `STACKS ${bagged}/${goal}` : 'GRAB GREEN — DODGE DYE!', '#22c55e');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-13',
    num: 'P13',
    name: 'GTA 6: Leonida Chaos',
    accent: '#f43f5e',
    games: GAMES
  });
})();
