/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 05: FLAG FOOTBALL & PRO SPORTS (10 GAMES)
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
    ctx.fillRect(w / 2 - 84, 52, 168, 22);
    ctx.strokeStyle = color || '#22c55e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 84, 52, 168, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#22c55e';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. QB POCKET DIME
       ---------------------------------------------------------------------- */
    {
      id: 'p05-qb-pocket',
      title: 'QB POCKET DIME',
      desc: 'Sidestep the incoming blitzer in the pocket and fire a laser when your WR flashes green!',
      command: 'THROW A DIME!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO EVADE BLITZ • SPACE / TAP TO THROW',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let qbX = 0.5;
        let wrX = 0.25;
        let wrDir = 1;
        let rusherX = 0.3 + api.rng() * 0.4;
        let rusherY = 0.44;
        let ball = null;
        let tds = 0;
        let dead = false;

        function resetPlay() {
          rusherX = 0.2 + api.rng() * 0.6;
          rusherY = 0.44;
          ball = null;
        }

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            wrX += wrDir * 0.52 * api.speed * dt;
            if (wrX < 0.16) { wrX = 0.16; wrDir = 1; }
            if (wrX > 0.84) { wrX = 0.84; wrDir = -1; }

            if (inp.left) qbX -= 0.78 * dt;
            if (inp.right) qbX += 0.78 * dt;
            if (inp.dragDeltaX) qbX += inp.dragDeltaX / Math.max(200, w);
            qbX = clamp(qbX, 0.14, 0.86);

            // Blitzer charges toward QB
            rusherX += Math.sign(qbX - rusherX) * 0.18 * api.speed * dt;
            rusherY += 0.22 * api.speed * dt;

            if (rusherY > 0.74 && Math.abs(rusherX - qbX) < 0.11) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }
            if (rusherY > 0.92) {
              rusherY = 0.44;
              rusherX = 0.2 + api.rng() * 0.6;
            }

            if (ball) {
              ball.y -= 420 * dt;
              if (ball.y <= h * 0.26) {
                if (Math.abs(ball.x - wrX * w) < 36) {
                  tds++;
                  api.addScore(180);
                  api.sfx('win');
                  resetPlay();
                  if (api.isDocket && tds >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
            } else if (inp.actionJustPressed || (inp.pointerJustDown && Math.abs(inp.dragDeltaX) < 3)) {
              ball = { x: qbX * w, y: h * 0.76 };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Turf + yard stripes
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            for (let y = 90; y < h; y += 52) ctx.fillRect(0, y, w, 2);

            // End zone strip
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(0, 52, w, 58);
            drawCenterText(ctx, 'END ZONE', w / 2, 88, 'bold 20px "Jersey 10", monospace', 'rgba(255,255,255,0.35)');

            // Open receiver
            const wx = wrX * w;
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(wx - 16, h * 0.22, 32, 22);
            drawCenterText(ctx, 'WR', wx, h * 0.22 + 15, 'bold 10px "Silkscreen", monospace', '#052e16');

            // Charging blitzer
            const rx = rusherX * w;
            const ry = rusherY * h;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(rx - 16, ry - 14, 32, 28);
            drawCenterText(ctx, 'BLITZ', rx, ry + 4, 'bold 8px "Silkscreen", monospace', '#ffffff');

            // QB Avatar
            api.drawAvatar(ctx, qbX * w, h * 0.82, 1.5, 'squint');

            // Spiral football
            if (ball) {
              ctx.fillStyle = '#78350f';
              ctx.beginPath(); ctx.ellipse(ball.x, ball.y, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(ball.x - 1.5, ball.y - 4, 3, 8);
            }

            if (api.isDocket) drawGoalBadge(ctx, w, `TD PASSES ${tds}/${goal}`, '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. FLAG PULL SWIPE
       ---------------------------------------------------------------------- */
    {
      id: 'p05-flag-pull',
      title: 'FLAG PULL SWIPE',
      desc: 'Mirror the juking ball-carrier and rip their glowing belt flag before they cross midfield!',
      command: 'PULL THE FLAG!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO ALIGN • SPACE / TAP WHEN IN RANGE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let px = 0.5;
        let runnerX = 0.5;
        let runnerY = 0.22;
        let jukeT = 0.45;
        let runnerDir = api.rng() > 0.5 ? 1 : -1;
        let pulls = 0;
        let dead = false;

        function resetRunner() {
          runnerX = 0.25 + api.rng() * 0.5;
          runnerY = 0.22;
          jukeT = 0.4;
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) px -= 0.86 * dt;
            if (inp.right) px += 0.86 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.12, 0.88);

            jukeT -= dt;
            if (jukeT <= 0) {
              jukeT = 0.35 + api.rng() * 0.35;
              runnerDir *= -1;
            }
            runnerX = clamp(runnerX + runnerDir * 0.45 * api.speed * dt, 0.14, 0.86);
            runnerY += 0.26 * api.speed * dt;

            const inRange = runnerY >= 0.56 && runnerY <= 0.82 && Math.abs(runnerX - px) < 0.13;

            if (inRange && (inp.actionJustPressed || inp.pointerJustDown || Math.abs(runnerX - px) < 0.085 && runnerY >= 0.68)) {
              pulls++;
              api.addScore(150);
              api.sfx('slam');
              api.shake();
              resetRunner();
              if (api.isDocket && pulls >= goal) api.win();
              return;
            }

            if (runnerY > 0.86) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#166534';
            ctx.fillRect(0, 0, w, h);

            // Tackle zone band
            ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
            ctx.fillRect(0, h * 0.58, w, h * 0.24);
            ctx.strokeStyle = '#fbbf24';
            ctx.setLineDash([6, 6]);
            ctx.strokeRect(4, h * 0.58, w - 8, h * 0.24);
            ctx.setLineDash([]);

            // Runner + fluttering yellow belt flags
            const rx = runnerX * w;
            const ry = runnerY * h;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(rx - 14, ry - 16, 28, 30);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(rx - 22, ry, 8, 16);
            ctx.fillRect(rx + 14, ry, 8, 16);

            // Defender (you)
            api.drawAvatar(ctx, px * w, h * 0.82, 1.55, 'patrol');
            drawGoalBadge(ctx, w, api.isDocket ? `FLAGS ${pulls}/${goal}` : 'RIP THE YELLOW FLAG!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. HAIL MARY JUMP
       ---------------------------------------------------------------------- */
    {
      id: 'p05-hail-mary',
      title: 'HAIL MARY JUMP',
      desc: 'Time your jump at the exact high-point window to Moss two defenders in the back of the end zone!',
      command: 'MOSS THEM!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN BALL ENTERS GOLD CATCH RING',
      create(api) {
        let t = 0;
        let jumped = false;
        let caughtAnim = 0;
        let dead = false;

        function reset() { t = 0; jumped = false; caughtAnim = 0; }

        return {
          update(dt, inp) {
            if (dead) return;
            if (caughtAnim > 0) {
              caughtAnim -= dt;
              if (caughtAnim <= 0) reset();
              return;
            }
            t += 0.62 * api.speed * dt;

            if ((inp.actionJustPressed || inp.pointerJustDown) && !jumped) {
              jumped = true;
              if (t >= 0.72 && t <= 0.94) {
                caughtAnim = 0.8;
                api.addScore(200);
                api.sfx('win');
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
            if (t > 1.02) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1b2e';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 72;
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Stadium lights
            ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
            ctx.fillRect(w * 0.14, 54, 42, 14);
            ctx.fillRect(w * 0.76, 54, 42, 14);

            // Catch target ring high in the air
            const cx = w * 0.68;
            const cy = floorY - 102;
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();

            // Two defenders
            api.drawProf(ctx, cx - 32, floorY, 1.4, 'calm');
            api.drawProf(ctx, cx + 32, floorY, 1.4, 'calm');

            // Leaping WR avatar
            const lift = caughtAnim > 0 ? 78 : (jumped ? 45 : 0);
            api.drawAvatar(ctx, cx, floorY - lift, 1.6, caughtAnim > 0 ? 'celebrate' : 'squint');

            // Deep arc football from left
            if (caughtAnim <= 0) {
              const bx = w * 0.08 + (cx - w * 0.08) * clamp(t / 0.85, 0, 1.15);
              const by = (floorY - 60) - Math.sin(clamp(t / 0.9, 0, 1) * Math.PI * 0.82) * 145;
              ctx.fillStyle = '#78350f';
              ctx.beginPath(); ctx.ellipse(bx, by, 10, 6, -0.35, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(bx - 3, by - 1, 6, 2);
            } else {
              drawCenterText(ctx, 'TOUCHDOWN!!', w / 2, 106, 'bold 42px "Jersey 10", monospace', '#4ade80');
            }

            drawGoalBadge(ctx, w, 'TAP AT HIGH-POINT RING!', '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. TOP-BINS PENALTY (ARSENAL)
       ---------------------------------------------------------------------- */
    {
      id: 'p05-arsenal-pk',
      title: 'TOP-BINS PENALTY',
      desc: 'Lock your crosshair into the top corner away from the keeper to bury a North London penalty!',
      command: 'TOP BINS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO SHOOT PAST THE KEEPER',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let aimX = 0.25;
        let aimDir = 1;
        let keeperX = 0.5;
        let shot = null;
        let goals = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (shot) {
              shot.t += dt * 2.6;
              keeperX += (shot.diveTarget - keeperX) * 7 * dt;
              if (shot.t >= 1) {
                const blocked = Math.abs(shot.tx - keeperX) < 0.13;
                const missed = shot.tx < 0.2 || shot.tx > 0.8;
                shot = null;
                keeperX = 0.5;
                if (!blocked && !missed) {
                  goals++;
                  api.addScore(180);
                  api.sfx('win');
                  if (api.isDocket && goals >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                }
              }
              return;
            }

            aimX += aimDir * 0.95 * api.speed * dt;
            if (aimX < 0.18) { aimX = 0.18; aimDir = 1; }
            if (aimX > 0.82) { aimX = 0.82; aimDir = -1; }
            keeperX = 0.5 + Math.sin(performance.now() * 0.004 * api.speed) * 0.18;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              // Keeper guesses slightly toward center; corners are lethal!
              const diveTarget = aimX < 0.32 || aimX > 0.68
                ? (api.rng() < 0.22 ? aimX : (aimX < 0.5 ? 0.68 : 0.32))
                : keeperX;
              shot = { t: 0, tx: aimX, diveTarget };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Pitch & Stadium
            ctx.fillStyle = '#7f1d1d'; // Emirates red stands
            ctx.fillRect(0, 0, w, 108);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 108, w, h - 108);

            // Goal frame & net
            const gx = w * 0.18;
            const gw = w * 0.64;
            const gy = 86;
            const gh = 92;
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fillRect(gx, gy, gw, gh);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5;
            ctx.strokeRect(gx, gy, gw, gh);

            // Top-bins corner targets
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
            ctx.fillRect(gx + 4, gy + 4, 38, 34);
            ctx.fillRect(gx + gw - 42, gy + 4, 38, 34);

            // Goalkeeper
            const kx = keeperX * w;
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(kx - 16, gy + 44, 32, 42);
            ctx.fillStyle = '#fde68a';
            ctx.fillRect(kx - 9, gy + 28, 18, 16);

            // Moving crosshair
            if (!shot) {
              const cx = aimX * w;
              const cy = gy + 26;
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke();
            }

            // Soccer ball
            const bx = shot ? (w / 2 + (shot.tx * w - w / 2) * shot.t) : w / 2;
            const by = shot ? ((h - 74) + (gy + 26 - (h - 74)) * shot.t) : (h - 74);
            const br = shot ? 13 - shot.t * 4 : 13;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();

            drawGoalBadge(ctx, w, api.isDocket ? `GOALS ${goals}/${goal}` : 'AIM FOR TOP CORNERS!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. 98 MPH WALK-OFF (MARINERS)
       ---------------------------------------------------------------------- */
    {
      id: 'p05-mariners-heat',
      title: '98 MPH WALK-OFF',
      desc: 'Track the shrinking pitch into the Seattle strike zone and crush a 9th-inning moonshot!',
      command: 'WALK IT OFF!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN PITCH HITS WHITE STRIKE BOX',
      create(api) {
        let z = 0; // 0 = mound, 1 = plate
        let pitchSpeed = 0.85;
        let pitchType = '98 MPH FASTBALL';
        let swung = false;
        let crushedT = 0;
        let dead = false;

        function nextPitch() {
          z = 0;
          swung = false;
          crushedT = 0;
          const isFast = api.rng() > 0.35;
          pitchSpeed = (isFast ? 0.96 : 0.66) * api.speed;
          pitchType = isFast ? '98 MPH HEATER' : '82 MPH SLIDER';
        }
        nextPitch();

        return {
          update(dt, inp) {
            if (dead) return;
            if (crushedT > 0) {
              crushedT -= dt;
              if (crushedT <= 0) nextPitch();
              return;
            }
            z += pitchSpeed * dt;

            if ((inp.actionJustPressed || inp.pointerJustDown) && !swung) {
              swung = true;
              if (z >= 0.78 && z <= 0.98) {
                crushedT = 0.75;
                api.addScore(220);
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
            if (z > 1.04) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            // Mariners Navy & Teal night ballpark
            ctx.fillStyle = '#0c2340';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.56, w, h * 0.44);
            // Dirt mound + home circle
            ctx.fillStyle = '#b45309';
            ctx.beginPath(); ctx.ellipse(w / 2, h * 0.6, 56, 18, 0, 0, Math.PI * 2); ctx.fill();

            // Strike zone box
            const szW = 92;
            const szH = 98;
            const szX = w / 2 - szW / 2;
            const szY = h * 0.54;
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(szX, szY, szW, szH);

            // Pitching silhouette
            api.drawProf(ctx, w / 2, h * 0.56, 1.05, 'calm');

            if (crushedT > 0) {
              drawCenterText(ctx, 'NO DOUBTER!!', w / 2, 118, 'bold 42px "Jersey 10", monospace', '#2dd4bf');
            } else {
              // Approaching baseball scaling up in 3D perspective
              const bx = w / 2 + (pitchType.includes('SLIDER') ? Math.sin(z * Math.PI) * 26 : 0);
              const by = (h * 0.44) + z * (h * 0.24);
              const br = 4 + z * 15;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();

              // Timing ring closes onto ball
              const ringR = Math.max(br, (1 - z) * 58 + br);
              ctx.strokeStyle = z >= 0.78 ? '#2dd4bf' : 'rgba(251, 191, 36, 0.5)';
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.arc(bx, by, ringR, 0, Math.PI * 2); ctx.stroke();
            }

            drawGoalBadge(ctx, w, pitchType, '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. WINDY FIELD GOAL (SEAHAWKS)
       ---------------------------------------------------------------------- */
    {
      id: 'p05-seahawks-kick',
      title: 'WINDY FIELD GOAL',
      desc: 'Compensate for the gusting Seattle wind arrow and drill the 54-yard kick through the uprights!',
      command: 'DRILL THE FG!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN ARROW COMPENSATES FOR WIND',
      create(api) {
        let wind = (api.rng() > 0.5 ? 1 : -1) * (0.12 + api.rng() * 0.14); // pushes ball right(+) or left(-)
        let aim = 0.5;
        let aimDir = 1;
        let kick = null;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (kick) {
              kick.t += dt * 1.9;
              if (kick.t >= 1) {
                const landX = kick.startAim + wind;
                const good = landX >= 0.36 && landX <= 0.64;
                kick = null;
                if (good) {
                  api.addScore(180);
                  api.sfx('win');
                  wind = (api.rng() > 0.5 ? 1 : -1) * (0.12 + api.rng() * 0.16);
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

            aim += aimDir * 0.92 * api.speed * dt;
            if (aim < 0.15) { aim = 0.15; aimDir = 1; }
            if (aim > 0.85) { aim = 0.85; aimDir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              kick = { t: 0, startAim: aim };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Seahawks Action Green & Navy stadium
            ctx.fillStyle = '#002244';
            ctx.fillRect(0, 0, w, h * 0.52);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.52, w, h * 0.48);

            // Yellow Goalposts
            const postL = w * 0.36;
            const postR = w * 0.64;
            const barY = h * 0.44;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(w / 2 - 4, barY, 8, 52);
            ctx.fillRect(postL, barY, postR - postL, 7);
            ctx.fillRect(postL, barY - 78, 7, 82);
            ctx.fillRect(postR - 7, barY - 78, 7, 82);

            // Aiming indicator
            if (!kick) {
              ctx.strokeStyle = '#69be28';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(w / 2, h - 72);
              ctx.lineTo(aim * w, barY - 20);
              ctx.stroke();
            } else {
              const curX = (w / 2 + (kick.startAim * w - w / 2) * kick.t) + (wind * w * kick.t * kick.t);
              const curY = (h - 72) + (barY - 38 - (h - 72)) * kick.t - Math.sin(kick.t * Math.PI) * 55;
              ctx.fillStyle = '#78350f';
              ctx.beginPath(); ctx.ellipse(curX, curY, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
            }

            const mph = Math.round(Math.abs(wind) * 100);
            const arrow = wind > 0 ? `WIND ${mph} MPH →→` : `←← WIND ${mph} MPH`;
            drawGoalBadge(ctx, w, arrow, '#69be28');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. GOAL-LINE JUKE
       ---------------------------------------------------------------------- */
    {
      id: 'p05-redzone-rush',
      title: 'GOAL-LINE JUKE',
      desc: 'Burst across 3 turf lanes, juking red linebackers to punch it into the end zone!',
      command: 'SCORE THE TD!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO JUKE LANES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let defenders = [];
        let spawnT = 0.25;
        let juked = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.76 / api.speed);
              const open = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== open && (api.rng() < 0.72 || l === (open + 1) % 3)) {
                  defenders.push({ lane: l, y: 54, passed: false });
                }
              }
            }

            const py = h - 86;
            for (let i = defenders.length - 1; i >= 0; i--) {
              const d = defenders[i];
              d.y += 235 * api.speed * dt;
              if (d.lane === lane && Math.abs(d.y - py) < 22) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (!d.passed && d.y > py + 24) {
                d.passed = true;
                juked++;
                api.addScore(80);
                api.sfx('score');
                if (api.isDocket && juked >= goal) api.win();
              }
              if (d.y > h) defenders.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, w, h);
            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(255,255,255,0.22)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            defenders.forEach((d) => {
              const cx = d.lane * lw + lw / 2;
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(cx - 22, d.y - 16, 44, 30);
              drawCenterText(ctx, 'LB', cx, d.y + 4, 'bold 11px "Silkscreen", monospace', '#ffffff');
            });

            api.drawAvatar(ctx, lane * lw + lw / 2, h - 72, 1.5, 'patrol');
            if (api.isDocket) drawGoalBadge(ctx, w, `JUKES ${juked}/${goal}`, '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. NORTH LONDON SAVE
       ---------------------------------------------------------------------- */
    {
      id: 'p05-keeper-dive',
      title: 'NORTH LONDON SAVE',
      desc: 'Read the rival striker’s shot indicator and dive Left or Right to make a clutch penalty save!',
      command: 'MAKE THE SAVE!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT TO DIVE!',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let phase = 'telegraph'; // 'telegraph' | 'flight' | 'result'
        let shotSide = api.rng() > 0.5 ? 1 : -1;
        let timer = 0.65 / api.speed;
        let diveSide = 0;
        let saves = 0;
        let dead = false;

        function nextKick() {
          phase = 'telegraph';
          shotSide = api.rng() > 0.5 ? 1 : -1;
          timer = (api.mode === 'turbo' ? 0.52 : 0.72) / Math.max(0.85, api.speed * 0.85);
          diveSide = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (phase === 'telegraph') {
              if (inp.leftJustPressed) diveSide = -1;
              if (inp.rightJustPressed) diveSide = 1;
              timer -= dt;
              if (diveSide !== 0 || timer <= 0) {
                phase = 'flight';
                timer = 0.42;
                api.sfx('jump');
              }
            } else if (phase === 'flight') {
              if (diveSide === 0) {
                if (inp.leftJustPressed) diveSide = -1;
                if (inp.rightJustPressed) diveSide = 1;
              }
              timer -= dt;
              if (timer <= 0) {
                if (diveSide === shotSide) {
                  saves++;
                  api.addScore(180);
                  api.sfx('win');
                  if (api.isDocket && saves >= goal) api.win();
                  else nextKick();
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
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.58, w, h * 0.42);

            // Goal frame
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5;
            ctx.strokeRect(w * 0.12, 82, w * 0.76, 128);

            // Flashing shot corner indicator
            const tx = shotSide < 0 ? w * 0.24 : w * 0.76;
            ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
            ctx.fillRect(tx - 34, 102, 68, 86);
            drawCenterText(ctx, shotSide < 0 ? '← [A]' : '[D] →', tx, 152, 'bold 18px "Jersey 10", monospace', '#fef08a');

            // Diving Keeper (your avatar!)
            const kx = w / 2 + diveSide * (w * 0.26);
            api.drawAvatar(ctx, kx, 206, 1.7, diveSide === shotSide ? 'celebrate' : 'squint');

            if (phase === 'flight') {
              const prog = 1 - clamp(timer / 0.42, 0, 1);
              const bx = w / 2 + (tx - w / 2) * prog;
              const by = (h - 68) + (148 - (h - 68)) * prog;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(bx, by, 12 - prog * 3, 0, Math.PI * 2); ctx.fill();
            }

            drawGoalBadge(ctx, w, api.isDocket ? `SAVES ${saves}/${goal}` : 'DIVE TO RED BOX!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. 4.6 FORTY DASH
       ---------------------------------------------------------------------- */
    {
      id: 'p05-40-dash',
      title: '4.6 FORTY DASH',
      desc: 'Alternate left and right strides rapidly to explode down the combine turf and beat 4.6 seconds!',
      command: 'SPRINT 40 YDS!',
      mobileControl: 'tap-zones',
      controlsHint: 'ALTERNATE A / D (OR TAP LEFT / RIGHT) FAST!',
      create(api) {
        let yards = 0;
        let expectLeft = true;
        let clock = 0;
        let finished = false;
        let dead = false;
        const limit = api.mode === 'turbo' ? 3.8 : 4.6;

        return {
          update(dt, inp) {
            if (dead || finished) return;
            clock += dt;
            if (!api.isDocket && clock > limit) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            const hitL = inp.leftJustPressed;
            const hitR = inp.rightJustPressed;
            const hitSpace = inp.actionJustPressed && !hitL && !hitR;

            if ((expectLeft && (hitL || hitSpace)) || (!expectLeft && (hitR || hitSpace))) {
              expectLeft = !expectLeft;
              yards += api.isDocket ? 3.2 : 2.6;
              api.addScore(25);
              api.sfx('blip');
              if (yards >= 40) {
                finished = true;
                api.addScore(Math.max(100, Math.round((limit - clock) * 200)));
                api.sfx('win');
                if (api.isDocket) {
                  api.win();
                } else {
                  setTimeout(() => { yards = 0; clock = 0; finished = false; }, 850);
                }
              }
            }
          },
          draw(ctx, w, h) {
            // Red track / green combine lane
            ctx.fillStyle = '#14532d';
            ctx.fillRect(0, 0, w, h);

            // Scrolling yard markers
            const trackY = h * 0.56;
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, trackY - 36, w, 86);
            for (let y = 0; y <= 40; y += 10) {
              const lx = 36 + ((w - 72) * y) / 40;
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(lx, trackY - 36, 2, 86);
              drawCenterText(ctx, `${y}`, lx, trackY + 64, 'bold 10px "Silkscreen", monospace', '#fef08a');
            }

            // Finish tape
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(w - 38, trackY - 36, 6, 86);

            // Sprinting Avatar
            const rx = 36 + ((w - 72) * clamp(yards / 40, 0, 1));
            api.drawAvatar(ctx, rx, trackY + 24, 1.5, finished ? 'celebrate' : 'patrol');

            // Left / Right foot prompt
            const ky = h - 98;
            ctx.fillStyle = expectLeft ? '#22c55e' : '#334155';
            ctx.fillRect(w / 2 - 96, ky, 84, 34);
            ctx.fillStyle = !expectLeft ? '#22c55e' : '#334155';
            ctx.fillRect(w / 2 + 12, ky, 84, 34);
            drawCenterText(ctx, '[A] LEFT', w / 2 - 54, ky + 22, 'bold 12px "Silkscreen", monospace', '#ffffff');
            drawCenterText(ctx, '[D] RIGHT', w / 2 + 54, ky + 22, 'bold 12px "Silkscreen", monospace', '#ffffff');

            drawGoalBadge(ctx, w, `TIME: ${clock.toFixed(2)}s (BEAT ${limit.toFixed(1)}s)`, clock > limit - 0.8 ? '#ef4444' : '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. WAIVER WIRE SNIPE
       ---------------------------------------------------------------------- */
    {
      id: 'p05-fantasy-waiver',
      title: 'WAIVER WIRE SNIPE',
      desc: 'Tap CLAIM on green Sleeper breakouts as the ticker scrolls—never roster a red OUT/IR bust!',
      command: 'CLAIM STUD!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN GREEN BREAKOUT CROSSES CLAIM BOX',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        const cards = [
          { name: 'WR1 BOOM', tag: 'ACTIVE', good: true },
          { name: 'RB1 STUD', tag: 'ACTIVE', good: true },
          { name: 'TE SLEEPER', tag: 'ACTIVE', good: true },
          { name: 'QB BUST', tag: 'OUT / IR', good: false },
          { name: 'WR DECOY', tag: 'DOUBTFUL', good: false }
        ];
        let activeCard = null;
        let claims = 0;
        let dead = false;

        function spawnCard(w) {
          const pick = cards[Math.floor(api.rng() * (api.isDocket && claims === 0 ? 3 : cards.length))];
          activeCard = { x: w + 60, speed: 235 * api.speed, ...pick };
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (!activeCard) spawnCard(w);
            activeCard.x -= activeCard.speed * dt;

            const inBox = Math.abs(activeCard.x - w / 2) < 56;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (inBox && activeCard.good) {
                claims++;
                api.addScore(120);
                api.sfx('score');
                activeCard = null;
                if (api.isDocket && claims >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (activeCard && activeCard.x < -70) {
              if (activeCard.good && !api.isDocket) {
                dead = true; api.sfx('fail'); api.lose();
              } else {
                activeCard = null;
              }
            }
          },
          draw(ctx, w, h) {
            // Sleeper-style dark fantasy draft board
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Center Claim Target Box
            const cy = h * 0.5;
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - 66, cy - 42, 132, 84);
            drawCenterText(ctx, 'CLAIM ZONE', w / 2, cy + 58, 'bold 10px "Silkscreen", monospace', '#2dd4bf');

            if (activeCard) {
              const cx = activeCard.x;
              ctx.fillStyle = activeCard.good ? '#14532d' : '#7f1d1d';
              ctx.fillRect(cx - 58, cy - 34, 116, 68);
              ctx.strokeStyle = activeCard.good ? '#4ade80' : '#f87171';
              ctx.lineWidth = 2;
              ctx.strokeRect(cx - 58, cy - 34, 116, 68);
              drawCenterText(ctx, activeCard.name, cx, cy - 4, 'bold 18px "Jersey 10", monospace', '#ffffff');
              drawCenterText(ctx, activeCard.tag, cx, cy + 18, 'bold 10px "Silkscreen", monospace', activeCard.good ? '#4ade80' : '#fca5a5');
            }

            drawGoalBadge(ctx, w, api.isDocket ? `CLAIMED ${claims}/${goal}` : 'SNIPE GREEN STUDS!', '#2dd4bf');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-05',
    num: 'P05',
    name: 'Flag Football & Pro Sports',
    accent: '#22c55e',
    games: GAMES
  });
})();
