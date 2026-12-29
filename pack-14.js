/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 14: BASEBALL DIAMOND VOL. 2 (10 GAMES)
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
    ctx.strokeStyle = color || '#0ea5e9';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#0ea5e9';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. PLATOON READ
       ---------------------------------------------------------------------- */
    {
      id: 'p14-platoon-read',
      title: 'PLATOON READ',
      desc: 'Spot whether the mound displays LHP or RHP and pinch-hit the opposite-handed slugger for the platoon edge!',
      command: 'PLAY PLATOON!',
      mobileControl: 'tap-zones',
      controlsHint: 'LHP -> PRESS [D] RIGHTY BAT • RHP -> PRESS [A] LEFTY BAT',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let pitcher = api.rng() > 0.5 ? 'LHP' : 'RHP';
        let solved = 0;
        let timer = 2.4;
        let dead = false;

        function nextPitcher() {
          pitcher = api.rng() > 0.5 ? 'LHP' : 'RHP';
          timer = Math.max(1.15, (2.4 - solved * 0.14) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pick = null;
            if (inp.leftJustPressed) pick = 'LHB';
            else if (inp.rightJustPressed) pick = 'RHB';

            if (pick) {
              const want = pitcher === 'LHP' ? 'RHB' : 'LHB';
              if (pick === want) {
                solved++;
                api.addScore(120);
                api.sfx('score');
                if (api.isDocket && solved >= goal) api.win();
                else nextPitcher();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c2340';
            ctx.fillRect(0, 0, w, h);

            // Pitching Matchup Card
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.16, 86, w * 0.68, 86);
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.16, 86, w * 0.68, 86);
            drawCenterText(ctx, 'ON THE MOUND:', w / 2, 108, 'bold 10px "Silkscreen", monospace', '#94a3b8');
            drawCenterText(ctx, pitcher === 'LHP' ? 'LEFTY (LHP)' : 'RIGHTY (RHP)', w / 2, 148, 'bold 34px "Jersey 10", monospace', pitcher === 'LHP' ? '#facc15' : '#38bdf8');

            // Two Pinch-Hitter Dugout Cards
            const bw = Math.min(144, w * 0.42);
            const by = h - 134;
            ctx.fillStyle = '#0f766e';
            ctx.fillRect(w / 2 - bw - 8, by, bw, 62);
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(w / 2 + 8, by, bw, 62);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(w / 2 - bw - 8, by, bw, 62);
            ctx.strokeRect(w / 2 + 8, by, bw, 62);

            drawCenterText(ctx, '[A] LEFTY BAT', w / 2 - bw / 2 - 8, by + 28, 'bold 18px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, 'CRUSHES RHP', w / 2 - bw / 2 - 8, by + 48, 'bold 8px "Silkscreen", monospace', '#99f6e4');
            drawCenterText(ctx, '[D] RIGHTY BAT', w / 2 + bw / 2 + 8, by + 28, 'bold 18px "Jersey 10", monospace', '#ffffff');
            drawCenterText(ctx, 'CRUSHES LHP', w / 2 + bw / 2 + 8, by + 48, 'bold 8px "Silkscreen", monospace', '#bfdbfe');

            drawGoalBadge(ctx, w, api.isDocket ? `SPLITS ${solved}/${goal}` : 'SEND OPPOSITE BAT!', '#0ea5e9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. STEAL SECOND
       ---------------------------------------------------------------------- */
    {
      id: 'p14-steal-second',
      title: 'STEAL SECOND',
      desc: 'Take your lead off first! Bolt the instant the pitcher delivers home—never run on a pickoff stare!',
      command: 'STEAL 2ND!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR GREEN "DELIVERY!" • SPACE / TAP TO STEAL!',
      create(api) {
        let phase = 'hold'; // 'hold' | 'delivery' | 'sprint' | 'safe' | 'dead'
        let timer = 0.8 + api.rng() * 0.8;
        let rx = 0.16;
        let throwX = 0.16;

        function reset() {
          phase = 'hold';
          timer = 0.8 + api.rng() * 0.8;
          rx = 0.16;
          throwX = 0.16;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const act = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'safe') {
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            if (phase === 'hold') {
              if (act) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); return; }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'delivery';
                timer = (api.mode === 'turbo' ? 0.48 : 0.65) / Math.max(0.85, api.speed * 0.85);
                api.sfx('blip');
              }
            } else if (phase === 'delivery') {
              if (act) {
                phase = 'sprint';
                api.sfx('jump');
                return;
              }
              timer -= dt;
              if (timer <= 0) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); }
            } else if (phase === 'sprint') {
              rx += 1.35 * dt;
              throwX += 1.15 * dt;
              if (rx >= 0.84) {
                phase = 'safe';
                timer = 0.65;
                api.addScore(200);
                api.sfx('win');
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, 0, w, h);

            // Basepath dirt
            const by = h - 94;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(24, by - 16, w - 48, 38);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(w * 0.12, by - 8, 16, 16);
            ctx.fillRect(w * 0.84, by - 8, 16, 16);
            drawCenterText(ctx, '1B', w * 0.12 + 8, by + 34, 'bold 10px "Silkscreen", monospace', '#ffffff');
            drawCenterText(ctx, '2B', w * 0.84 + 8, by + 34, 'bold 10px "Silkscreen", monospace', '#ffffff');

            // Pitcher mound upper center
            api.drawProf(ctx, w / 2, 138, 1.4, phase === 'hold' ? 'squint' : 'calm');

            // Base runner
            api.drawAvatar(ctx, rx * w, by + 6, 1.45, phase === 'safe' ? 'celebrate' : 'patrol');

            if (phase === 'delivery') {
              drawCenterText(ctx, 'GO!! STEAL!!', w / 2, 184, 'bold 42px "Jersey 10", monospace', '#4ade80');
            } else if (phase === 'safe') {
              drawCenterText(ctx, 'SAFE AT 2ND!!', w / 2, 184, 'bold 40px "Jersey 10", monospace', '#facc15');
            }

            drawGoalBadge(ctx, w, phase === 'hold' ? 'HOLD LEAD... WAIT!' : 'BOLT TO SECOND!', phase === 'delivery' ? '#4ade80' : '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. WALL ROBBERY
       ---------------------------------------------------------------------- */
    {
      id: 'p14-wall-robbery',
      title: 'WALL ROBBERY',
      desc: 'Track the deep home run ball to the yellow warning track and leap above the fence to rob it!',
      command: 'ROB THE HR!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN BALL DROPS INTO YELLOW FENCE BOX',
      create(api) {
        let t = 0;
        let jumped = false;
        let robbedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (robbedT > 0) {
              robbedT -= dt;
              if (robbedT <= 0) {
                t = 0; jumped = false;
                if (api.isDocket) api.win();
              }
              return;
            }

            t += 0.64 * api.speed * dt;
            if ((inp.actionJustPressed || inp.pointerJustDown) && !jumped) {
              jumped = true;
              if (t >= 0.72 && t <= 0.94) {
                robbedT = 0.75;
                api.addScore(220);
                api.sfx('win');
                api.shake();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (t > 1.02) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c2340';
            ctx.fillRect(0, 0, w, h);

            // Padded Outfield Wall + Yellow Top Line
            const wallY = h * 0.44;
            ctx.fillStyle = '#0f766e';
            ctx.fillRect(0, wallY, w, h * 0.34);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(0, wallY, w, 8);
            // Warning track dirt
            ctx.fillStyle = '#92400e';
            ctx.fillRect(0, h * 0.78, w, h * 0.22);

            // Catch Robbery Box right above yellow wall!
            const rx = w * 0.7;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 3;
            ctx.strokeRect(rx - 30, wallY - 36, 60, 48);

            // Leaping Center Fielder
            const lift = robbedT > 0 ? 78 : (jumped ? 45 : 0);
            api.drawAvatar(ctx, rx, h * 0.8 - lift, 1.55, robbedT > 0 ? 'celebrate' : 'squint');

            if (robbedT <= 0) {
              const bx = w * 0.1 + (rx - w * 0.1) * clamp(t / 0.85, 0, 1.15);
              const by = (h * 0.72) - Math.sin(clamp(t / 0.9, 0, 1) * Math.PI * 0.78) * 185;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5; ctx.stroke();
            } else {
              drawCenterText(ctx, 'HR ROBBED!!', w / 2, 114, 'bold 42px "Jersey 10", monospace', '#2dd4bf');
            }

            drawGoalBadge(ctx, w, 'LEAP AT YELLOW FENCE!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. PAINT THE CORNER
       ---------------------------------------------------------------------- */
    {
      id: 'p14-paint-corner',
      title: 'PAINT THE CORNER',
      desc: 'Lock the moving pitch locator right onto the glowing cyan corner target to freeze the hitter looking!',
      command: 'PAINT CORNER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN BALL CROSSES CYAN CORNER BOX',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let t = 0;
        let targetCorner = Math.floor(api.rng() * 4); // 0=TL, 1=TR, 2=BL, 3=BR
        let ks = 0;
        let kFlash = 0;
        let dead = false;

        function cornerPos(idx) {
          return [
            { x: 0.36, y: 0.36 },
            { x: 0.64, y: 0.36 },
            { x: 0.36, y: 0.64 },
            { x: 0.64, y: 0.64 }
          ][idx];
        }

        return {
          update(dt, inp) {
            if (dead) return;
            kFlash = Math.max(0, kFlash - dt * 2.4);
            t += 2.2 * api.speed * dt;

            const curX = 0.5 + Math.cos(t) * 0.16;
            const curY = 0.5 + Math.sin(t) * 0.16;
            const target = cornerPos(targetCorner);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const d = Math.hypot(curX - target.x, curY - target.y);
              if (d <= (api.mode === 'turbo' ? 0.11 : 0.14)) {
                ks++;
                kFlash = 1;
                api.addScore(170);
                api.sfx('slam');
                api.shake();
                targetCorner = (targetCorner + 1 + Math.floor(api.rng() * 3)) % 4;
                if (api.isDocket && ks >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1828';
            ctx.fillRect(0, 0, w, h);

            // Strike Zone Rectangle
            const zx = w * 0.32;
            const zy = h * 0.32;
            const zw = w * 0.36;
            const zh = h * 0.36;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(zx, zy, zw, zh);

            // Catcher's Corner Target Glove
            const target = cornerPos(targetCorner);
            ctx.fillStyle = 'rgba(14, 165, 233, 0.36)';
            ctx.beginPath(); ctx.arc(target.x * w, target.y * h, 24, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Orbiting Baseball Locator
            const bx = (0.5 + Math.cos(t) * 0.16) * w;
            const by = (0.5 + Math.sin(t) * 0.16) * h;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();

            if (kFlash > 0) {
              drawCenterText(ctx, 'STRIKE 3 — ꓘ!!', w / 2, h - 78, 'bold 34px "Jersey 10", monospace', '#2dd4bf');
            }
            drawGoalBadge(ctx, w, api.isDocket ? `PUNCHOUTS ${ks}/${goal}` : 'DOT THE CYAN CORNER!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. SUICIDE SQUEEZE
       ---------------------------------------------------------------------- */
    {
      id: 'p14-bunt-squeeze',
      title: 'SUICIDE SQUEEZE',
      desc: 'Hold softly and release inside the tiny green bunt zone to deaden the ball down the third-base line!',
      command: 'LAY IT DOWN!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN LIGHTLY • RELEASE IN GREEN GRASS',
      create(api) {
        let charging = false;
        let power = 0;
        let ball = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (ball) {
              ball.t += dt * 1.9;
              if (ball.t >= 1) {
                const good = ball.good;
                ball = null;
                power = 0;
                if (good) {
                  api.addScore(190);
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
              power = clamp(power + 1.0 * api.speed * dt, 0, 1.05);
            } else if (charging) {
              charging = false;
              const good = power >= 0.36 && power <= 0.64;
              ball = { t: 0, good, endY: 0.78 - power * 0.56 };
              api.sfx('blip');
            }
          },
          draw(ctx, w, h) {
            // Infield grass + third-base chalk line
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(w * 0.44, 72, 4, h - 130);

            // Ideal dead-ball bunt landing patch
            ctx.fillStyle = 'rgba(74, 222, 128, 0.38)';
            ctx.fillRect(w * 0.34, h * 0.38, w * 0.32, h * 0.22);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(w * 0.34, h * 0.38, w * 0.32, h * 0.22);
            drawCenterText(ctx, 'SWEET BUNT', w / 2, h * 0.5, 'bold 10px "Silkscreen", monospace', '#fef08a');

            // Home plate bottom
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(w / 2 - 14, h - 86, 28, 16);

            // Bunt power gauge on right
            const gx = w - 42;
            const gy = 96;
            const gh = h - 180;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(gx, gy, 18, gh);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(gx + 2, gy + gh * 0.36, 14, gh * 0.28);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(gx - 2, gy + (1 - clamp(power, 0, 1)) * gh - 3, 22, 6);

            if (ball) {
              const by = (h - 84) + (ball.endY * h - (h - 84)) * ball.t;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(w / 2, by, 8, 0, Math.PI * 2); ctx.fill();
            }

            drawGoalBadge(ctx, w, 'SOFT TOUCH IN GREEN!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. RUNDOWN PICKLE
       ---------------------------------------------------------------------- */
    {
      id: 'p14-pickle-escape',
      title: 'RUNDOWN PICKLE',
      desc: 'Trapped in a hot-box rundown! Sprint toward whichever base does NOT have the glowing red ball!',
      command: 'DODGE THE TAG!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT AWAY FROM THE BALL',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let ballSide = api.rng() > 0.5 ? 1 : -1; // -1 = left fielder has ball, +1 = right
        let dodges = 0;
        let roundT = 1.65 / api.speed;
        let dead = false;

        function nextThrow() {
          ballSide = api.rng() > 0.5 ? 1 : -1;
          roundT = Math.max(0.72, (1.65 - dodges * 0.12) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              roundT -= dt;
              if (roundT <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let dive = 0;
            if (inp.leftJustPressed) dive = -1;
            else if (inp.rightJustPressed) dive = 1;

            if (dive !== 0) {
              if (dive === -ballSide) {
                dodges++;
                api.addScore(120);
                api.sfx('score');
                if (api.isDocket && dodges >= goal) api.win();
                else nextThrow();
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

            const by = h * 0.58;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(20, by - 22, w - 40, 48);

            // Two Bases + Fielders
            const lx = w * 0.18;
            const rx = w * 0.82;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(lx - 10, by - 6, 20, 20);
            ctx.fillRect(rx - 10, by - 6, 20, 20);

            api.drawProf(ctx, lx, by - 8, 1.4, ballSide < 0 ? 'coldcall' : 'calm');
            api.drawProf(ctx, rx, by - 8, 1.4, ballSide > 0 ? 'coldcall' : 'calm');

            // Flashing Ball Icon over fielder holding ball
            const bx = ballSide < 0 ? lx : rx;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(bx, by - 68, 14, 0, Math.PI * 2); ctx.fill();
            drawCenterText(ctx, 'BALL!', bx, by - 88, 'bold 10px "Silkscreen", monospace', '#fca5a5');

            // Open safe base indicator
            const sx = ballSide < 0 ? rx : lx;
            drawCenterText(ctx, ballSide < 0 ? 'SAFE [D] →' : '← SAFE [A]', sx, by - 76, 'bold 12px "Silkscreen", monospace', '#4ade80');

            api.drawAvatar(ctx, w / 2, by + 10, 1.55, 'squint');
            drawGoalBadge(ctx, w, api.isDocket ? `EVADES ${dodges}/${goal}` : 'DIVE TO OPEN BAG!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. BULLPEN CLOSER
       ---------------------------------------------------------------------- */
    {
      id: 'p14-bullpen-warm',
      title: 'BULLPEN CLOSER',
      desc: 'Release your 9th-inning closer heater right inside the 100 MPH cyan radar gun zone for the save!',
      command: 'THROW 100 MPH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN RADAR NEEDLE HITS 100 MPH ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let cur = 0.08;
        let dir = 1;
        let saves = 0;
        let flashT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (flashT > 0) {
              flashT -= dt;
              if (flashT <= 0 && api.isDocket && saves >= goal) api.win();
              return;
            }

            cur += dir * (1.28 * api.speed) * dt;
            if (cur < 0.05) { cur = 0.05; dir = 1; }
            if (cur > 0.95) { cur = 0.95; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const tol = api.mode === 'turbo' ? 0.095 : 0.135;
              if (Math.abs(cur - 0.82) <= tol) {
                saves++;
                flashT = 0.65;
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
            ctx.fillStyle = '#0c1626';
            ctx.fillRect(0, 0, w, h);

            // Giant Stadium Radar Gun Board
            const mph = Math.round(74 + cur * 30);
            ctx.fillStyle = '#090d16';
            ctx.fillRect(w / 2 - 84, 96, 168, 92);
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 4;
            ctx.strokeRect(w / 2 - 84, 96, 168, 92);
            drawCenterText(ctx, `${mph}`, w / 2, 162, 'bold 60px "Jersey 10", monospace', mph >= 97 && mph <= 103 ? '#2dd4bf' : '#facc15');
            drawCenterText(ctx, 'MPH RADAR', w / 2, 180, 'bold 9px "Silkscreen", monospace', '#94a3b8');

            // Velocity release rail
            const bx = w * 0.12;
            const bw = w * 0.76;
            const by = h - 94;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx, by, bw, 22);
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(bx + bw * 0.7, by + 2, bw * 0.24, 18);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + cur * bw - 4, by - 4, 8, 30);

            if (flashT > 0) {
              drawCenterText(ctx, 'BALLGAME!! SAVE!!', w / 2, h - 118, 'bold 34px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, api.isDocket ? `HEATER ${saves}/${goal}` : 'STOP IN 100 MPH CYAN!', '#0ea5e9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. HOT CORNER SNAG
       ---------------------------------------------------------------------- */
    {
      id: 'p14-hot-corner',
      title: 'HOT CORNER SNAG',
      desc: 'Stab scorching 105 MPH line drives screaming toward left, center, or right at third base!',
      command: 'GLOVE THE LINER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP LEFT / MID / RIGHT LANE)',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let liner = null;
        let snags = 0;
        let dead = false;

        function nextLiner() {
          liner = { lane: Math.floor(api.rng() * 3), y: 74, vy: (265 + snags * 22) * api.speed };
        }
        nextLiner();

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.pointerJustDown) lane = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) lane = 0;
            else if (inp.actionJustPressed) lane = 1;
            else if (inp.rightJustPressed) lane = 2;

            liner.y += liner.vy * dt;
            const gloveY = h - 86;
            if (liner.y >= gloveY - 12) {
              if (liner.lane === lane) {
                snags++;
                api.addScore(130);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && snags >= goal) api.win();
                else nextLiner();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            const keys = ['[A]', '[SPACE]', '[D]'];
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(255,255,255,0.18)';
              ctx.strokeRect(i * lw, 0, lw, h);
              drawCenterText(ctx, keys[i], i * lw + lw / 2, h - 46, 'bold 10px "Silkscreen", monospace', '#fef08a');
            }

            // Screaming white line drive with flame streak
            const lx = liner.lane * lw + lw / 2;
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(lx, Math.max(66, liner.y - 44)); ctx.lineTo(lx, liner.y); ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(lx, liner.y, 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();

            // Leather Glove + Third Baseman
            const gx = lane * lw + lw / 2;
            const gy = h - 86;
            ctx.fillStyle = '#78350f';
            ctx.beginPath(); ctx.arc(gx, gy, 24, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
            drawCenterText(ctx, 'GLOVE', gx, gy + 4, 'bold 8px "Silkscreen", monospace', '#fef08a');

            drawGoalBadge(ctx, w, api.isDocket ? `SNAGS ${snags}/${goal}` : 'STAB THE HOT LINER!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. CHECK SWING
       ---------------------------------------------------------------------- */
    {
      id: 'p14-check-swing',
      title: 'CHECK SWING',
      desc: 'Swing at bright WHITE strikes down the middle—HOLD YOUR SWING on red dirt-ball breakers!',
      command: 'STRIKE OR BALL?',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP ONLY ON WHITE STRIKES • LAY OFF RED DIRT BALLS',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let z = 0;
        let isStrike = true;
        let swung = false;
        let clears = 0;
        let resultT = 0;
        let resultTxt = '';
        let dead = false;

        function nextPitch() {
          z = 0;
          swung = false;
          isStrike = api.isDocket && clears === 0 ? true : api.rng() > 0.42;
        }
        nextPitch();

        return {
          update(dt, inp) {
            if (dead) return;
            if (resultT > 0) {
              resultT -= dt;
              if (resultT <= 0) {
                if (api.isDocket && clears >= goal) api.win();
                else nextPitch();
              }
              return;
            }

            z += 0.85 * api.speed * dt;
            if ((inp.actionJustPressed || inp.pointerJustDown) && !swung) {
              swung = true;
              if (isStrike && z >= 0.65 && z <= 0.98) {
                clears++;
                resultTxt = 'CRUSHED STRIKE!';
                resultT = 0.65;
                api.addScore(160);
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

            if (z >= 1.02) {
              if (!isStrike) {
                clears++;
                resultTxt = 'GOOD EYE! BALL!';
                resultT = 0.65;
                api.addScore(150);
                api.sfx('score');
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1f38';
            ctx.fillRect(0, 0, w, h);

            // Strike Zone Frame
            const szW = 94;
            const szH = 98;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - szW / 2, h * 0.46, szW, szH);

            if (resultT > 0) {
              drawCenterText(ctx, resultTxt, w / 2, 128, 'bold 34px "Jersey 10", monospace', '#4ade80');
            } else {
              // Pitch breaks into dirt if Ball, stays center if Strike
              const bx = w / 2 + (!isStrike ? z * 42 : 0);
              const by = h * 0.42 + z * (isStrike ? h * 0.2 : h * 0.4);
              const br = 5 + z * 14;
              ctx.fillStyle = isStrike ? '#ffffff' : '#ef4444';
              ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, isStrike ? 'STRIKE' : 'DIRT!', bx, by - br - 8, 'bold 9px "Silkscreen", monospace', isStrike ? '#4ade80' : '#fca5a5');
            }

            drawGoalBadge(ctx, w, api.isDocket ? `AT-BATS ${clears}/${goal}` : 'SWING WHITE • TAKE RED!', '#0ea5e9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. HOME PLATE RELAY
       ---------------------------------------------------------------------- */
    {
      id: 'p14-relay-throw',
      title: 'HOME PLATE RELAY',
      desc: 'Unleash a 96 MPH outfield hose right inside the green relay meter to nail the winning run at home!',
      command: 'GUN HIM DOWN!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN THROW BAR HITS GREEN ZONE',
      create(api) {
        let cur = 0.08;
        let dir = 1;
        let runnerX = 0.14;
        let throwAnim = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (throwAnim) {
              throwAnim.t += dt * 2.2;
              runnerX += 0.52 * dt;
              if (throwAnim.t >= 1) {
                const out = throwAnim.good;
                throwAnim = null;
                runnerX = 0.14;
                cur = 0.08;
                if (out) {
                  api.addScore(210);
                  api.sfx('win');
                  api.shake();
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

            cur += dir * (1.3 * api.speed) * dt;
            if (cur < 0.05) { cur = 0.05; dir = 1; }
            if (cur > 0.95) { cur = 0.95; dir = -1; }
            runnerX = Math.min(0.66, runnerX + 0.14 * api.speed * dt);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const tol = api.mode === 'turbo' ? 0.1 : 0.14;
              throwAnim = { t: 0, good: Math.abs(cur - 0.5) <= tol };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, w, h);

            // 3rd-to-Home dirt path
            const plateY = h * 0.64;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(20, plateY - 18, w - 40, 38);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(w * 0.78, plateY - 8, 18, 18); // Home Plate

            // Runner sprinting from 3rd toward Home
            api.drawProf(ctx, runnerX * w, plateY + 4, 1.35, 'patrol');
            // Catcher blocking plate
            api.drawAvatar(ctx, w * 0.82, plateY + 6, 1.4, throwAnim && throwAnim.good ? 'celebrate' : 'squint');

            // Laser throw from deep center!
            if (throwAnim) {
              const bx = w * 0.5 + (w * 0.8 - w * 0.5) * throwAnim.t;
              const by = 88 + (plateY - 88) * throwAnim.t;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
              if (throwAnim.good && throwAnim.t > 0.75) {
                drawCenterText(ctx, 'OUT AT HOME!!', w / 2, 128, 'bold 38px "Jersey 10", monospace', '#2dd4bf');
              }
            }

            // Center-sweet-spot Relay Bar
            const bx = w * 0.12;
            const bw = w * 0.76;
            const by = h - 86;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, by, bw, 22);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(bx + bw * 0.36, by + 2, bw * 0.28, 18);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + cur * bw - 4, by - 4, 8, 30);

            drawGoalBadge(ctx, w, 'FIRE LASER IN GREEN!', '#22c55e');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-14',
    num: 'P14',
    name: 'Baseball Diamond Vol. 2',
    accent: '#0ea5e9',
    games: GAMES
  });
})();
