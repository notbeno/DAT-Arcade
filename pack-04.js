/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 04: HOOPS & SLOW-PITCH (10 GAMES)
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
    ctx.fillRect(w / 2 - 80, 52, 160, 22);
    ctx.strokeStyle = color || '#fb923c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 80, 52, 160, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#fb923c';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. ONE-FOOT POSTER DUNK
       ---------------------------------------------------------------------- */
    {
      id: 'p04-poster-dunk',
      title: 'ONE-FOOT POSTER',
      desc: 'Launch off one foot at the dotted line, then tap at the rim apex for a two-hand poster slam!',
      command: 'POSTERIZE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP AT TAKEOFF LINE, THEN AGAIN AT RIM!',
      create(api) {
        let phase = 'run'; // 'run' | 'air' | 'dunked' | 'dead'
        let px = 0.14;
        let py = 0;
        let vy = 0;
        let slamCount = 0;
        let resetT = 0;

        function resetDrive() {
          phase = 'run';
          px = 0.14;
          py = 0;
          vy = 0;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'dunked') {
              resetT -= dt;
              if (resetT <= 0) resetDrive();
              return;
            }

            const spd = 0.42 * api.speed;
            if (phase === 'run') {
              px += spd * dt;
              if (inp.actionJustPressed || inp.pointerJustDown) {
                if (px >= 0.36 && px <= 0.62) {
                  phase = 'air';
                  vy = 390;
                  api.sfx('jump');
                } else {
                  phase = 'dead';
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              } else if (px > 0.72) {
                phase = 'dead';
                api.sfx('fail');
                api.lose();
              }
            } else if (phase === 'air') {
              px += spd * 0.82 * dt;
              py += vy * dt;
              vy -= 620 * dt;

              if (inp.actionJustPressed || inp.pointerJustDown) {
                if (px >= 0.64 && px <= 0.86 && py >= 68) {
                  phase = 'dunked';
                  slamCount++;
                  resetT = 0.75;
                  api.addScore(200);
                  api.sfx('slam');
                  api.shake();
                  if (api.isDocket) api.win();
                } else {
                  phase = 'dead';
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              } else if (py < 0) {
                phase = 'dead';
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Hardwood gym
            ctx.fillStyle = '#1e1b2e';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 74;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(0, floorY, w, h - floorY);
            ctx.fillStyle = '#92400e';
            ctx.fillRect(w * 0.48, floorY, w * 0.52, 16);

            // Dotted takeoff zone
            ctx.fillStyle = 'rgba(45, 212, 191, 0.35)';
            ctx.fillRect(w * 0.38, floorY - 6, w * 0.22, 12);
            drawCenterText(ctx, 'LAUNCH', w * 0.49, floorY + 24, 'bold 9px "Silkscreen", monospace', '#fef08a');

            // Hoop & Backboard
            const rimX = w * 0.78;
            const rimY = floorY - 118;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(rimX + 24, rimY - 38, 10, 156);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(rimX + 16, rimY - 38, 10, 56);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(rimX - 18, rimY, 36, 5);
            // Net
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(rimX - 16, rimY + 5); ctx.lineTo(rimX - 8, rimY + 28);
            ctx.moveTo(rimX + 14, rimY + 5); ctx.lineTo(rimX + 6, rimY + 28);
            ctx.stroke();

            // Defender in paint
            api.drawProf(ctx, w * 0.67, floorY, 1.5, phase === 'dunked' ? 'coldcall' : 'calm');

            // Flying slasher avatar + basketball
            const sx = px * w;
            const sy = floorY - py;
            api.drawAvatar(ctx, sx, sy, 1.55, phase === 'dunked' ? 'celebrate' : 'squint');
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(sx + 14, sy - 44, 9, 0, Math.PI * 2);
            ctx.fill();

            if (phase === 'dunked') {
              drawCenterText(ctx, 'POSTERIZED!!', w / 2, 108, 'bold 38px "Jersey 10", monospace', '#fbbf24');
            } else {
              drawGoalBadge(ctx, w, phase === 'run' ? '1) TAP IN LAUNCH ZONE' : '2) TAP AT THE RIM!', '#fb923c');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. GREEN-LIGHT JUMPER
       ---------------------------------------------------------------------- */
    {
      id: 'p04-green-jumper',
      title: 'GREEN-LIGHT JUMPER',
      desc: 'Hold to elevate on your three-point jumper and release right inside the green splash window.',
      command: 'SPLASH A 3!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO RISE • RELEASE IN GREEN!',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let charging = false;
        let meter = 0;
        let greenPos = 0.72 + (api.rng() - 0.5) * 0.14;
        let greenW = api.mode === 'turbo' ? 0.14 : 0.19;
        let makes = 0;
        let ball = null;
        let feedback = '';
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (ball) {
              ball.t += dt * 2.2;
              if (ball.t >= 1) {
                ball = null;
                if (api.isDocket && makes >= goal) api.win();
                else greenPos = 0.65 + api.rng() * 0.2;
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (down) {
              charging = true;
              meter += 1.08 * api.speed * dt;
              if (meter >= 1.05) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            } else if (charging) {
              charging = false;
              if (Math.abs(meter - greenPos) <= greenW / 2) {
                makes++;
                feedback = 'GREEN!!';
                api.addScore(150);
                api.sfx('win');
                ball = { t: 0, sx: w * 0.26, sy: h - 135, tx: w * 0.78, ty: h - 185 };
              } else {
                feedback = meter < greenPos ? 'EARLY BRICK!' : 'LATE BRICK!';
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              meter = 0;
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#131926';
            ctx.fillRect(0, 0, w, h);

            const floorY = h - 72;
            ctx.fillStyle = '#a16207';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Hoop
            const rx = w * 0.78;
            const ry = h - 185;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(rx + 18, ry - 36, 8, 52);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(rx - 16, ry, 34, 5);

            // Shooter elevating as meter charges
            const lift = charging ? meter * 36 : 0;
            api.drawAvatar(ctx, w * 0.26, floorY - lift, 1.7, makes > 0 && ball ? 'celebrate' : 'calm');

            // Flying 3-ball arc
            if (ball) {
              const bx = ball.sx + (ball.tx - ball.sx) * ball.t;
              const by = ball.sy + (ball.ty - ball.sy) * ball.t - Math.sin(ball.t * Math.PI) * 95;
              ctx.fillStyle = '#f97316';
              ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
            }

            // Vertical 2K-style shot meter beside shooter
            const mx = w * 0.42;
            const my = floorY - 150;
            const mh = 128;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(mx, my, 18, mh);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(mx + 2, my + (1 - (greenPos + greenW / 2)) * mh, 14, greenW * mh);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(mx - 3, my + (1 - clamp(meter, 0, 1)) * mh - 3, 24, 6);

            if (feedback) drawCenterText(ctx, feedback, w / 2, 108, 'bold 34px "Jersey 10", monospace', '#4ade80');
            drawGoalBadge(ctx, w, api.isDocket ? `THREES ${makes}/${goal}` : 'HOLD & RELEASE GREEN', '#22c55e');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. ANKLE BREAKER
       ---------------------------------------------------------------------- */
    {
      id: 'p04-ankle-breaker',
      title: 'ANKLE BREAKER',
      desc: 'Read the defender’s lunge and cross over to the opposite side to blow right past them.',
      command: 'CROSS THEM!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT AWAY FROM DEFENDER',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let defSide = api.rng() > 0.5 ? 1 : -1; // -1 = lunging left, +1 = lunging right
        let broken = 0;
        let roundT = 1.6 / api.speed;
        let flash = 0;
        let dead = false;

        function nextDef() {
          defSide = api.rng() > 0.5 ? 1 : -1;
          roundT = Math.max(0.7, (1.6 - broken * 0.1) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            flash = Math.max(0, flash - dt * 4);
            if (!api.isDocket) {
              roundT -= dt;
              if (roundT <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let move = 0;
            if (inp.leftJustPressed) move = -1;
            else if (inp.rightJustPressed) move = 1;

            if (move !== 0) {
              if (move === -defSide) {
                broken++;
                flash = 1;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && broken >= goal) api.win();
                else nextDef();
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
            // Painted 3-point arc
            ctx.strokeStyle = '#fef3c7';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(w / 2, 40, w * 0.44, 0, Math.PI);
            ctx.stroke();

            // Defender lunging to one side
            const dx = w / 2 + defSide * 66;
            api.drawProf(ctx, dx, h * 0.45, 1.8, 'coldcall');
            drawCenterText(ctx, defSide < 0 ? 'BLOCKING LEFT' : 'BLOCKING RIGHT', dx, h * 0.45 + 18, 'bold 9px "Silkscreen", monospace', '#fca5a5');

            // Safe open lane arrow
            const openX = w / 2 - defSide * 74;
            ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
            ctx.fillRect(openX - 38, h * 0.34, 76, 86);
            drawCenterText(ctx, defSide < 0 ? 'GO [D] →' : '← GO [A]', openX, h * 0.44, 'bold 12px "Silkscreen", monospace', '#4ade80');

            api.drawAvatar(ctx, w / 2, h - 68, 1.85, flash > 0 ? 'celebrate' : 'squint');
            if (api.isDocket) drawGoalBadge(ctx, w, `CROSSOVERS ${broken}/${goal}`, '#fb923c');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. CHASEDOWN BLOCK
       ---------------------------------------------------------------------- */
    {
      id: 'p04-chasedown-block',
      title: 'CHASEDOWN BLOCK',
      desc: 'Track the fast-break layup and leap at the last split second to pin it off the glass!',
      command: 'PIN IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN BALL REACHES RIM BOX',
      create(api) {
        let ballX = 0.12;
        let jumped = false;
        let blocks = 0;
        let pinnedAnim = 0;
        let dead = false;

        function resetBreak() {
          ballX = 0.12;
          jumped = false;
          pinnedAnim = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (pinnedAnim > 0) {
              pinnedAnim -= dt;
              if (pinnedAnim <= 0) resetBreak();
              return;
            }

            ballX += 0.44 * api.speed * dt;

            if ((inp.actionJustPressed || inp.pointerJustDown) && !jumped) {
              jumped = true;
              if (ballX >= 0.62 && ballX <= 0.82) {
                blocks++;
                pinnedAnim = 0.75;
                api.addScore(180);
                api.sfx('slam');
                api.shake();
                if (api.isDocket) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (ballX > 0.85) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 72;
            ctx.fillStyle = '#a16207';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Backboard & rim
            const rimX = w * 0.82;
            const rimY = floorY - 122;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(rimX + 12, rimY - 36, 10, 56);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(rimX - 18, rimY, 32, 5);

            // Sweet-spot block box
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 2;
            ctx.strokeRect(w * 0.62, rimY - 22, w * 0.2, 54);

            // Ball rising toward backboard
            const arc = ballX > 0.45 ? Math.sin(clamp((ballX - 0.45) / 0.4, 0, 1) * Math.PI * 0.6) * 124 : 26;
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(ballX * w, floorY - arc - 20, 10, 0, Math.PI * 2);
            ctx.fill();

            // Chasing defender (you!)
            const chaserX = Math.max(0.08, ballX - 0.08) * w;
            const chaserY = pinnedAnim > 0 ? floorY - 96 : floorY;
            api.drawAvatar(ctx, chaserX, chaserY, 1.55, pinnedAnim > 0 ? 'celebrate' : 'patrol');

            if (pinnedAnim > 0) {
              drawCenterText(ctx, 'REJECTED!!', w / 2, 112, 'bold 40px "Jersey 10", monospace', '#2dd4bf');
            } else {
              drawGoalBadge(ctx, w, 'TAP WHEN BALL HITS BOX!', '#2dd4bf');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. LOGO BUZZER
       ---------------------------------------------------------------------- */
    {
      id: 'p04-buzzer-beater',
      title: 'LOGO BUZZER',
      desc: 'Lock the launch angle right into the green arc to bury a half-court buzzer-beater!',
      command: 'DRAIN LOGO 3!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP IN THE GREEN LAUNCH ANGLE',
      create(api) {
        let angle = 0.35;
        let dir = 1;
        let shot = null;
        let makes = 0;
        let dead = false;
        const sweetMin = 0.72;
        const sweetMax = api.mode === 'turbo' ? 0.90 : 0.96;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (shot) {
              shot.t += dt * 1.9;
              if (shot.t >= 1) {
                const ok = shot.good;
                shot = null;
                if (ok) {
                  makes++;
                  api.addScore(250);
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

            angle += dir * 1.15 * api.speed * dt;
            if (angle < 0.25) { angle = 0.25; dir = 1; }
            if (angle > 1.32) { angle = 1.32; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const good = angle >= sweetMin && angle <= sweetMax;
              shot = {
                t: 0,
                good,
                sx: w * 0.16,
                sy: h - 108,
                tx: good ? w * 0.84 : w * 0.72,
                ty: good ? h - 165 : h - 195
              };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#181826';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 70;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Half-court logo circle
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(w * 0.18, floorY + 12, 28, Math.PI, Math.PI * 2); ctx.stroke();

            // Far hoop
            const rx = w * 0.84;
            const ry = h - 165;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(rx + 12, ry - 32, 8, 48);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(rx - 14, ry, 28, 5);

            // Shooter
            api.drawAvatar(ctx, w * 0.16, floorY, 1.5, makes > 0 ? 'celebrate' : 'calm');

            // Aiming wedge
            if (!shot) {
              const ox = w * 0.16 + 10;
              const oy = floorY - 38;
              ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
              ctx.lineWidth = 12;
              ctx.beginPath();
              ctx.arc(ox, oy, 64, -sweetMax, -sweetMin);
              ctx.stroke();

              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + Math.cos(angle) * 76, oy - Math.sin(angle) * 76);
              ctx.stroke();
            } else {
              const bx = shot.sx + (shot.tx - shot.sx) * shot.t;
              const by = shot.sy + (shot.ty - shot.sy) * shot.t - Math.sin(shot.t * Math.PI) * 115;
              ctx.fillStyle = '#f97316';
              ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
            }

            drawGoalBadge(ctx, w, '0.4s — LOCK GREEN ARC!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. SLOW-PITCH MAT
       ---------------------------------------------------------------------- */
    {
      id: 'p04-slowpitch-arc',
      title: 'SLOW-PITCH MAT',
      desc: 'Hold and release to loft a textbook 6-to-12-foot slow-pitch arc right onto the strike mat!',
      command: 'HIT THE MAT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN • RELEASE IN GREEN ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let charging = false;
        let power = 0;
        let pitch = null;
        let strikes = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (pitch) {
              pitch.t += dt * 1.55;
              if (pitch.t >= 1) {
                const landX = pitch.tx;
                const matMin = w * 0.68;
                const matMax = w * 0.86;
                pitch = null;
                if (landX >= matMin && landX <= matMax) {
                  strikes++;
                  api.addScore(150);
                  api.sfx('win');
                  if (api.isDocket && strikes >= goal) api.win();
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
              power = clamp(power + 0.95 * api.speed * dt, 0, 1.15);
            } else if (charging) {
              charging = false;
              const tx = w * (0.35 + power * 0.6);
              pitch = { t: 0, sx: w * 0.2, sy: h - 102, tx, ty: h - 72, peak: 85 + power * 95 };
              api.sfx('jump');
              power = 0;
            }
          },
          draw(ctx, w, h) {
            // Evening softball diamond sky
            ctx.fillStyle = '#0c1b33';
            ctx.fillRect(0, 0, w, h);
            const groundY = h - 72;
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, groundY, w, h - groundY);
            // Infield dirt
            ctx.fillStyle = '#b45309';
            ctx.fillRect(w * 0.14, groundY, w * 0.78, 18);

            // Strike mat behind home plate
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(w * 0.68, groundY - 4, w * 0.18, 12);
            drawCenterText(ctx, 'STRIKE MAT', w * 0.77, groundY + 26, 'bold 9px "Silkscreen", monospace', '#fef08a');

            // Pitcher on mound
            api.drawAvatar(ctx, w * 0.18, groundY, 1.5, strikes > 0 ? 'celebrate' : 'calm');

            // High-arc optic-yellow softball
            if (pitch) {
              const bx = pitch.sx + (pitch.tx - pitch.sx) * pitch.t;
              const by = pitch.sy + (pitch.ty - pitch.sy) * pitch.t - Math.sin(pitch.t * Math.PI) * pitch.peak;
              ctx.fillStyle = '#d9f99d';
              ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5; ctx.stroke();
            }

            // Arc power bar
            const bx = w * 0.16;
            const bw = w * 0.68;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, 84, bw, 16);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(bx + bw * 0.55, 86, bw * 0.25, 12);
            ctx.fillStyle = '#d9f99d';
            ctx.fillRect(bx, 86, bw * clamp(power, 0, 1), 12);

            drawGoalBadge(ctx, w, api.isDocket ? `STRIKES ${strikes}/${goal}` : 'LOFT ONTO MAT!', '#a3e635');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. GAPPER SWING
       ---------------------------------------------------------------------- */
    {
      id: 'p04-gapper-swing',
      title: 'GAPPER SWING',
      desc: 'Wait back on the slow-pitch lob and unleash your swing right in the sweet spot for a moonshot!',
      command: 'CRUSH IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN SOFTBALL ENTERS HIT RING',
      create(api) {
        let t = 0;
        let swung = false;
        let hitBall = null;
        let homers = 0;
        let dead = false;

        function nextPitch() {
          t = 0;
          swung = false;
          hitBall = null;
        }

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (hitBall) {
              hitBall.x += 340 * dt;
              hitBall.y -= 240 * dt;
              hitBall.t += dt;
              if (hitBall.t > 0.72) {
                if (api.isDocket) api.win();
                else nextPitch();
              }
              return;
            }

            t += 0.68 * api.speed * dt;
            if ((inp.actionJustPressed || inp.pointerJustDown) && !swung) {
              swung = true;
              if (t >= 0.76 && t <= 0.96) {
                homers++;
                api.addScore(200);
                api.sfx('slam');
                api.shake();
                hitBall = { x: w * 0.34, y: h - 108, t: 0 };
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (t > 1.06) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f291e';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 72;
            ctx.fillStyle = '#92400e';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Outfield fence
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(0, 108, w, 16);
            drawCenterText(ctx, '300 FT', w * 0.75, 120, 'bold 9px "Silkscreen", monospace', '#fef08a');

            // Batter
            api.drawAvatar(ctx, w * 0.24, floorY, 1.65, hitBall ? 'celebrate' : 'squint');

            // Sweet-spot ring at plate
            const plateX = w * 0.35;
            const plateY = floorY - 36;
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(plateX, plateY, 20, 0, Math.PI * 2); ctx.stroke();

            if (hitBall) {
              ctx.fillStyle = '#d9f99d';
              ctx.beginPath(); ctx.arc(hitBall.x, hitBall.y, 8, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, 'MOONSHOT!!', w / 2, 92, 'bold 40px "Jersey 10", monospace', '#fbbf24');
            } else {
              // Incoming high-arc slow pitch from right to plate
              const bx = w * 0.88 - (w * 0.58) * t;
              const by = (floorY - 38) - Math.sin(clamp(t, 0, 1) * Math.PI) * 115;
              ctx.fillStyle = '#d9f99d';
              ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
              drawGoalBadge(ctx, w, 'WAIT... CRUSH IN RING!', '#4ade80');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. OUTFIELD SNAG
       ---------------------------------------------------------------------- */
    {
      id: 'p04-outfield-catch',
      title: 'OUTFIELD SNAG',
      desc: 'Track the shrinking fly-ball shadow across the outfield grass and camp under it for the out!',
      command: 'CATCH THE FLY!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO CAMP UNDER LANDING SHADOW',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let px = 0.5;
        let targetX = 0.2 + api.rng() * 0.6;
        let hang = 0;
        let catches = 0;
        let dead = false;

        function nextFly() {
          hang = 0;
          targetX = 0.16 + api.rng() * 0.68;
          if (Math.abs(targetX - px) < 0.22) targetX = px > 0.5 ? 0.22 : 0.78;
        }
        nextFly();

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) px -= 0.75 * dt;
            if (inp.right) px += 0.75 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.1, 0.9);

            hang += (0.58 + catches * 0.08) * api.speed * dt;
            if (hang >= 1) {
              if (Math.abs(px - targetX) < 0.11) {
                catches++;
                api.addScore(150);
                api.sfx('win');
                if (api.isDocket && catches >= goal) api.win();
                else nextFly();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Striped outfield grass
            for (let i = 0; i < 8; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
              ctx.fillRect(0, i * (h / 8), w, h / 8 + 1);
            }

            const landX = targetX * w;
            const landY = h - 90;

            // Shrinking target shadow ring
            const ringR = 12 + (1 - hang) * 44;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(landX, landY, ringR, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.beginPath(); ctx.ellipse(landX, landY, 16, 8, 0, 0, Math.PI * 2); ctx.fill();

            // Descending softball
            const ballY = 54 + hang * (landY - 54);
            ctx.fillStyle = '#d9f99d';
            ctx.beginPath(); ctx.arc(landX, ballY, 8 + (1 - hang) * 5, 0, Math.PI * 2); ctx.fill();

            // Fielder (you!)
            api.drawAvatar(ctx, px * w, landY + 14, 1.5, 'calm');
            drawGoalBadge(ctx, w, api.isDocket ? `OUTS ${catches}/${goal}` : 'CAMP UNDER SHADOW!', '#fef08a');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. TAG-UP DASH
       ---------------------------------------------------------------------- */
    {
      id: 'p04-tag-up-dash',
      title: 'TAG-UP DASH',
      desc: 'Hold third base until the outfielder catches the fly—leave early and you’re out, then mash home!',
      command: 'TAG & SCORE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR CATCH! THEN MASH SPACE / TAP TO SCORE!',
      create(api) {
        let phase = 'wait'; // 'wait' | 'run' | 'safe' | 'dead'
        let catchT = 0.85 + api.rng() * 0.65;
        let runner = 0; // 0..100
        let throwProg = 0;

        return {
          update(dt, inp) {
            if (phase === 'dead' || phase === 'safe') return;

            const tap = inp.actionJustPressed || inp.pointerJustDown;
            if (phase === 'wait') {
              if (tap) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              catchT -= dt * api.speed;
              if (catchT <= 0) {
                phase = 'run';
                api.sfx('blip');
              }
            } else if (phase === 'run') {
              throwProg += 46 * api.speed * dt;
              if (tap) {
                runner += 16;
                api.addScore(20);
                api.sfx('blip');
              }
              if (runner >= 100) {
                phase = 'safe';
                api.addScore(200);
                api.sfx('win');
                if (api.isDocket) {
                  api.win();
                } else {
                  setTimeout(() => {
                    phase = 'wait';
                    catchT = 0.85 + api.rng() * 0.7;
                    runner = 0;
                    throwProg = 0;
                  }, 750);
                }
              } else if (throwProg >= 100) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, 0, w, h);

            // 3rd-to-Home baseline
            const lineY = h - 98;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(24, lineY - 14, w - 48, 36);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(34, lineY - 8, 16, 16); // 3rd base
            ctx.fillRect(w - 54, lineY - 8, 18, 18); // Home plate

            // Runner sprinting
            const rx = 44 + (w - 94) * clamp(runner / 100, 0, 1);
            api.drawAvatar(ctx, rx, lineY + 6, 1.45, phase === 'safe' ? 'celebrate' : 'patrol');

            // Throw incoming from outfield top-left to home plate
            if (phase === 'run') {
              const bx = w * 0.4 + (w - 46 - w * 0.4) * clamp(throwProg / 100, 0, 1);
              const by = 92 + (lineY - 92) * clamp(throwProg / 100, 0, 1);
              ctx.fillStyle = '#d9f99d';
              ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
            }

            const status = phase === 'wait' ? 'HOLD 3RD... WAIT FOR CATCH!' : (phase === 'run' ? 'CAUGHT! MASH SPACE NOW!!' : 'SAFE AT HOME!!');
            drawGoalBadge(ctx, w, status, phase === 'run' ? '#4ade80' : '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. DOUBLE PLAY TURN
       ---------------------------------------------------------------------- */
    {
      id: 'p04-double-play',
      title: 'DOUBLE PLAY TURN',
      desc: 'Turn the crisp 6-4-3 twin killing—press A to flip to second, then D to fire across to first!',
      command: 'TURN TWO!',
      mobileControl: 'tap-zones',
      controlsHint: '1) PRESS A / LEFT FOR 2ND • 2) PRESS D / RIGHT FOR 1ST',
      create(api) {
        let step = 0; // 0 = flip to 2nd [A], 1 = fire to 1st [D]
        let meter = 0;
        let turns = 0;
        let dead = false;
        const goal = api.mode === 'turbo' ? 2 : 1;

        return {
          update(dt, inp) {
            if (dead) return;
            meter += (0.85 + turns * 0.12) * api.speed * dt;
            if (meter > 1.05) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (step === 0 && inp.leftJustPressed) {
              if (meter >= 0.42 && meter <= 0.88) {
                step = 1;
                meter = 0.05;
                api.addScore(100);
                api.sfx('blip');
              } else {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
            } else if (step === 1 && inp.rightJustPressed) {
              if (meter >= 0.42 && meter <= 0.88) {
                turns++;
                api.addScore(180);
                api.sfx('win');
                step = 0;
                meter = 0;
                if (api.isDocket && turns >= goal) api.win();
              } else {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, 0, w, h);

            // Infield dirt arc
            ctx.fillStyle = '#b45309';
            ctx.beginPath();
            ctx.arc(w / 2, h - 42, w * 0.46, Math.PI, Math.PI * 2);
            ctx.fill();

            // Bases (SS, 2B, 1B)
            const b2x = w * 0.5, b2y = 112;
            const b1x = w * 0.82, b1y = h - 118;
            const ssx = w * 0.24, ssy = 148;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(b2x - 8, b2y - 8, 16, 16);
            ctx.fillRect(b1x - 8, b1y - 8, 16, 16);
            drawCenterText(ctx, '2B', b2x, b2y - 14, 'bold 10px "Silkscreen", monospace', '#ffffff');
            drawCenterText(ctx, '1B', b1x, b1y - 14, 'bold 10px "Silkscreen", monospace', '#ffffff');

            // Active ball throw path
            const sx = step === 0 ? ssx : b2x;
            const sy = step === 0 ? ssy : b2y;
            const tx = step === 0 ? b2x : b1x;
            const ty = step === 0 ? b2y : b1y;
            const bx = sx + (tx - sx) * clamp(meter, 0, 1);
            const by = sy + (ty - sy) * clamp(meter, 0, 1);
            ctx.fillStyle = '#d9f99d';
            ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();

            // Timing meter at bottom
            const mx = w * 0.14;
            const mw = w * 0.72;
            const my = h - 76;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(mx, my, mw, 18);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(mx + mw * 0.42, my + 2, mw * 0.46, 14);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(mx + clamp(meter, 0, 1) * mw - 3, my - 3, 6, 24);

            drawGoalBadge(ctx, w, step === 0 ? 'STEP 1: PRESS [A] -> 2B' : 'STEP 2: PRESS [D] -> 1B!', '#fb923c');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-04',
    num: 'P04',
    name: 'Hoops & Slow-Pitch',
    accent: '#fb923c',
    games: GAMES
  });
})();
