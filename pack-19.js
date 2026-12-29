/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 19: COMBAT ARENA (UFC & WWE) (10 GAMES)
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
    ctx.fillStyle = 'rgba(12, 16, 23, 0.88)';
    ctx.fillRect(w / 2 - 90, 52, 180, 22);
    ctx.strokeStyle = color || '#dc2626';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 90, 52, 180, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#f87171';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. HEAD KICK KO (OCTAGON GUARD READ)
       ---------------------------------------------------------------------- */
    {
      id: 'p19-head-kick',
      title: 'HEAD KICK KO',
      desc: 'Wait for your rival inside the Octagon to drop their hands, then snap a lightning head kick for the KO!',
      command: 'HEAD KICK KO!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR "GUARD DOWN!" • SPACE / TAP TO KICK!',
      create(api) {
        let phase = 'guard'; // 'guard' | 'open' | 'ko' | 'dead'
        let timer = 0.8 + api.rng() * 0.8;
        let windowT = (api.mode === 'turbo' ? 0.38 : 0.54) / Math.max(0.85, api.speed * 0.85);
        let foeFall = 0;

        function reset() {
          phase = 'guard';
          timer = 0.75 + api.rng() * 0.75;
          foeFall = 0;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const act = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'ko') {
              foeFall = Math.min(1, foeFall + dt * 3.5);
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            if (phase === 'guard') {
              if (act) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); return; }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'open';
                timer = windowT;
                api.sfx('blip');
              }
            } else if (phase === 'open') {
              if (act) {
                phase = 'ko';
                timer = 0.75;
                api.addScore(220);
                api.sfx('slam');
                api.shake();
                return;
              }
              timer -= dt;
              if (timer <= 0) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); }
            }
          },
          draw(ctx, w, h) {
            // Octagon cage chainlink backdrop
            ctx.fillStyle = '#141720';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
            ctx.lineWidth = 1;
            for (let x = -h; x < w + h; x += 22) {
              ctx.beginPath(); ctx.moveTo(x, 68); ctx.lineTo(x + h, h); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 68); ctx.stroke();
            }

            const matY = h - 74;
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(0, matY, w, h - matY);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(0, matY, w, 5);

            // Your Fighter left
            api.drawAvatar(ctx, w * 0.32, matY, 1.7, phase === 'ko' ? 'celebrate' : 'squint');

            // High kick flash arc
            if (phase === 'ko') {
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.arc(w * 0.48, matY - 46, 36, -1.2, 0.5); ctx.stroke();
            }

            // Opponent right (tilts back on KO)
            ctx.save();
            ctx.translate(w * 0.66, matY);
            ctx.rotate(foeFall * 1.4);
            api.drawProf(ctx, 0, 0, 1.7, phase === 'open' ? 'calm' : 'coldcall');
            // Red gloves up when guarding
            if (phase === 'guard') {
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(-18, -62, 14, 14);
              ctx.fillRect(4, -62, 14, 14);
            }
            ctx.restore();

            if (phase === 'open') {
              drawCenterText(ctx, 'CHIN WIDE OPEN!!', w / 2, 118, 'bold 38px "Jersey 10", monospace', '#4ade80');
            } else if (phase === 'ko') {
              drawCenterText(ctx, 'KNOCKOUT!!', w / 2, 118, 'bold 46px "Jersey 10", monospace', '#facc15');
            }

            drawGoalBadge(ctx, w, phase === 'guard' ? 'GUARD UP — WAIT...' : 'FIRE HEAD KICK!', phase === 'open' ? '#4ade80' : '#dc2626');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. 2.99 KICKOUT (WWE PINFALL ESCAPE)
       ---------------------------------------------------------------------- */
    {
      id: 'p19-kickout-pin',
      title: '2.99 KICKOUT',
      desc: 'The ref is slamming the mat! Stop the moving WWE kickout marker inside the gold band before the 3-count!',
      command: 'KICK OUT!!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CURSOR HITS GOLD KICKOUT ZONE',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let cur = 0.05;
        let dir = 1;
        let countTimer = 0;
        let refCount = 0;
        let kickouts = 0;
        let savedT = 0;
        let dead = false;

        function nextPin() {
          cur = 0.05;
          dir = 1;
          countTimer = 0;
          refCount = 0;
          savedT = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (savedT > 0) {
              savedT -= dt;
              if (savedT <= 0) {
                if (api.isDocket && kickouts >= goal) api.win();
                else nextPin();
              }
              return;
            }

            cur += dir * (1.28 + kickouts * 0.16) * api.speed * dt;
            if (cur < 0.04) { cur = 0.04; dir = 1; }
            if (cur > 0.96) { cur = 0.96; dir = -1; }

            if (!api.isDocket) {
              countTimer += dt * api.speed;
              const nextRef = Math.floor(countTimer / 0.95);
              if (nextRef > refCount) {
                refCount = nextRef;
                api.sfx('slam');
                api.shake();
              }
              if (refCount >= 3) {
                dead = true; api.sfx('fail'); api.lose(); return;
              }
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const tol = api.mode === 'turbo' ? 0.10 : 0.14;
              if (Math.abs(cur - 0.62) <= tol) {
                kickouts++;
                savedT = 0.72;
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
            // Pro-Wrestling Squared Circle Arena
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Red/White/Blue Ring Ropes
            const matY = h * 0.62;
            ['#ef4444', '#f8fafc', '#2563eb'].forEach((col, i) => {
              ctx.fillStyle = col;
              ctx.fillRect(0, matY - 58 + i * 18, w, 4);
            });
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(0, matY, w, h - matY);

            // Referee count callout
            if (savedT > 0) {
              drawCenterText(ctx, 'KICKOUT AT 2.99!!', w / 2, 126, 'bold 40px "Jersey 10", monospace', '#4ade80');
            } else {
              drawCenterText(ctx, refCount > 0 ? `${refCount}...!!` : 'PINFALL!', w / 2, 128, 'bold 52px "Jersey 10", monospace', '#ef4444');
            }

            // WWE 2K-style Kickout Bar
            const bx = w * 0.12;
            const bw = w * 0.76;
            const by = h - 90;
            ctx.fillStyle = '#09090b';
            ctx.fillRect(bx, by, bw, 24);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(bx + bw * 0.48, by + 2, bw * 0.28, 20);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx + cur * bw - 4, by - 4, 8, 32);

            drawGoalBadge(ctx, w, api.isDocket ? `KICKOUTS ${kickouts}/${goal}` : 'STOP IN GOLD BEFORE 3!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. SPRAWL DEFENSE (TAKEDOWN STUFF)
       ---------------------------------------------------------------------- */
    {
      id: 'p19-takedown-sprawl',
      title: 'SPRAWL DEFENSE',
      desc: 'Watch the wrestler shoot for a low double-leg takedown and slam Sprawl inside the red danger ring!',
      command: 'STUFF SHOT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN SHOOTER ENTERS RED BOX',
      create(api) {
        let foeX = 0.86;
        let stuffedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (stuffedT > 0) {
              stuffedT -= dt;
              if (stuffedT <= 0) {
                foeX = 0.86;
                if (api.isDocket) api.win();
              }
              return;
            }

            foeX -= (0.64 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (foeX >= 0.28 && foeX <= 0.54) {
                stuffedT = 0.72;
                api.addScore(190);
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

            if (foeX < 0.25) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#18181b';
            ctx.fillRect(0, 0, w, h);
            const matY = h - 74;
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(0, matY, w, h - matY);

            // Sprawl Trigger Zone
            ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
            ctx.fillRect(w * 0.28, matY - 76, w * 0.26, 76);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(w * 0.28, matY - 76, w * 0.26, 76);

            // Player Fighter
            api.drawAvatar(ctx, w * 0.24, matY, 1.6, stuffedT > 0 ? 'celebrate' : 'squint');

            // Diving opponent shooting low
            ctx.save();
            ctx.translate(foeX * w, matY - (stuffedT > 0 ? 4 : 10));
            ctx.rotate(stuffedT > 0 ? -1.35 : -0.65);
            api.drawProf(ctx, 0, 0, 1.5, 'coldcall');
            ctx.restore();

            if (stuffedT > 0) {
              drawCenterText(ctx, 'STUFFED!!', w / 2, 118, 'bold 44px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, 'SPRAWL IN RED BOX!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. MONEY LADDER (MONEY IN THE BANK CLIMB)
       ---------------------------------------------------------------------- */
    {
      id: 'p19-ladder-belt',
      title: 'MONEY LADDER',
      desc: 'Alternate left and right rungs rapidly to race up the 20-foot steel ladder and unhook the Gold Briefcase!',
      command: 'GRAB BRIEFCASE!',
      mobileControl: 'tap-zones',
      controlsHint: 'ALTERNATE A / D (OR TAP LEFT / RIGHT) TO CLIMB FAST!',
      create(api) {
        let climb = 0; // 0..100
        let rival = 0;
        let expectLeft = true;
        let wonT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (wonT > 0) {
              wonT -= dt;
              if (wonT <= 0) {
                if (api.isDocket) api.win();
                else { climb = 0; rival = 0; }
              }
              return;
            }

            rival += (api.mode === 'turbo' ? 24 : 19) * api.speed * dt;
            if (rival >= 100) {
              dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
            }

            const hitL = inp.leftJustPressed;
            const hitR = inp.rightJustPressed;
            const hitS = inp.actionJustPressed && !hitL && !hitR;

            if ((expectLeft && (hitL || hitS)) || (!expectLeft && (hitR || hitS))) {
              expectLeft = !expectLeft;
              climb += (api.mode === 'turbo' ? 8.5 : 10);
              api.addScore(25);
              api.sfx('blip');
              if (climb >= 100) {
                climb = 100;
                wonT = 0.72;
                api.addScore(220);
                api.sfx('win');
                api.shake();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1020';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const topY = 92;
            const botY = h - 72;

            // Hanging Gold Money-in-the-Bank Briefcase!
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx, 52); ctx.lineTo(cx, topY); ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(cx - 26, topY - 12, 52, 32);
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.strokeRect(cx - 26, topY - 12, 52, 32);
            drawCenterText(ctx, '$$$', cx, topY + 10, 'bold 14px "Silkscreen", monospace', '#0f172a');

            // Steel Ladder Rails & Rungs
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(cx - 34, topY + 24, 6, botY - topY - 24);
            ctx.fillRect(cx + 28, topY + 24, 6, botY - topY - 24);
            for (let ry = topY + 38; ry < botY; ry += 20) {
              ctx.fillRect(cx - 28, ry, 56, 4);
            }

            // Player climbing Left side, Rival climbing Right side
            const py = botY - (clamp(climb / 100, 0, 1)) * (botY - topY - 56);
            const ry = botY - (clamp(rival / 100, 0, 1)) * (botY - topY - 56);
            api.drawAvatar(ctx, cx - 22, py, 1.3, wonT > 0 ? 'celebrate' : 'patrol');
            api.drawProf(ctx, cx + 24, ry, 1.3, 'coldcall');

            if (wonT > 0) {
              drawCenterText(ctx, 'CASH IT IN!!', cx, h / 2, 'bold 42px "Jersey 10", monospace', '#facc15');
            }
            drawGoalBadge(ctx, w, expectLeft ? 'NEXT RUNG: [A] LEFT!' : 'NEXT RUNG: [D] RIGHT!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. SUBMISSION ESCAPE
       ---------------------------------------------------------------------- */
    {
      id: 'p19-submission-escape',
      title: 'SUBMISSION ESCAPE',
      desc: 'You’re locked in a tight rear-naked choke! Pulse your strength meter inside the green band to break the grip!',
      command: 'BREAK GRIP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD / RELEASE SPACE OR SCREEN TO STAY IN GREEN ZONE',
      create(api) {
        let pos = 0.5;
        let vel = 0;
        let holdSec = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.4 : 2.8;

        return {
          update(dt, inp) {
            if (dead) return;
            const push = inp.action || inp.pointerDown;
            vel += (push ? 1.65 : -1.55) * api.speed * dt;
            vel = clamp(vel, -0.95, 0.95);
            pos += vel * dt;

            if (pos <= 0.04 || pos >= 0.96) {
              dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
            }

            if (pos >= 0.34 && pos <= 0.68) {
              holdSec += dt;
              api.addScore(Math.ceil(95 * dt));
              if (api.isDocket && holdSec >= winSec) api.win();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#141720';
            ctx.fillRect(0, 0, w, h);

            // UFC-style horizontal grappling struggle meter
            const mx = w * 0.12;
            const mw = w * 0.76;
            const my = h * 0.54;

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(mx, my - 18, mw, 36);
            ctx.fillStyle = 'rgba(34, 197, 94, 0.38)';
            ctx.fillRect(mx + mw * 0.34, my - 16, mw * 0.34, 32);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 3;
            ctx.strokeRect(mx + mw * 0.34, my - 16, mw * 0.34, 32);

            // Fighter struggle marker
            const px = mx + clamp(pos, 0, 1) * mw;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px - 8, my - 24, 16, 48);

            // Escape progress bar
            const pct = clamp(holdSec / winSec, 0, 1);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(w * 0.2, h - 82, w * 0.6, 14);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(w * 0.2, h - 82, w * 0.6 * pct, 14);

            drawCenterText(ctx, 'DON’T TAP OUT!!', w / 2, 134, 'bold 34px "Jersey 10", monospace', '#f87171');
            drawGoalBadge(ctx, w, `ESCAPE: ${Math.round(pct * 100)}%`, '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. TOP-ROPE SPLASH
       ---------------------------------------------------------------------- */
    {
      id: 'p19-top-rope-frog',
      title: 'TOP-ROPE SPLASH',
      desc: 'Perch on the top turnbuckle and launch a five-star frog splash right onto the sliding rival below!',
      command: 'FIVE-STAR SPLASH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN RIVAL PASSES UNDER TARGET CROSSHAIR',
      create(api) {
        let foeX = 0.2;
        let foeDir = 1;
        let dive = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            foeX += foeDir * (0.62 * api.speed) * dt;
            if (foeX < 0.16) { foeX = 0.16; foeDir = 1; }
            if (foeX > 0.84) { foeX = 0.84; foeDir = -1; }

            if (dive) {
              dive.t += dt * 2.4;
              if (dive.t >= 1) {
                const hit = Math.abs(foeX - 0.5) <= 0.16;
                dive = null;
                if (hit) {
                  api.addScore(210);
                  api.sfx('slam');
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

            if (inp.actionJustPressed || inp.pointerJustDown) {
              dive = { t: 0 };
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Ring Mat below
            const matY = h - 78;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(0, matY, w, h - matY);

            // Target drop crosshair on center mat
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(w / 2, matY - 12, 26, 0, Math.PI * 2); ctx.stroke();

            // Opponent rolling across mat
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(foeX * w - 28, matY - 16, 56, 16);
            drawCenterText(ctx, 'RIVAL', foeX * w, matY - 22, 'bold 9px "Silkscreen", monospace', '#fca5a5');

            // Turnbuckle Post top-left + Leaping High-Flyer!
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(24, 114, 16, matY - 114);
            const fx = dive ? w * 0.12 + (w * 0.5 - w * 0.12) * dive.t : w * 0.12;
            const fy = dive ? 114 + (matY - 114) * dive.t - Math.sin(dive.t * Math.PI) * 58 : 114;
            api.drawAvatar(ctx, fx, fy, 1.4, 'celebrate');

            drawGoalBadge(ctx, w, 'LEAP ONTO RIVAL!', '#dc2626');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. SLIP & COUNTER
       ---------------------------------------------------------------------- */
    {
      id: 'p19-slip-counter',
      title: 'SLIP & COUNTER',
      desc: 'Read which heavy boxing hook is coming and slip to the opposite side to land a clean counter!',
      command: 'SLIP THE HOOK!',
      mobileControl: 'tap-zones',
      controlsHint: 'RED LEFT -> PRESS [D] • RED RIGHT -> PRESS [A]',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let punchSide = api.rng() > 0.5 ? 1 : -1; // -1 = left side danger, +1 = right side danger
        let slips = 0;
        let roundT = 1.65 / api.speed;
        let dead = false;

        function nextPunch() {
          punchSide = api.rng() > 0.5 ? 1 : -1;
          roundT = Math.max(0.72, (1.65 - slips * 0.12) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              roundT -= dt;
              if (roundT <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let move = 0;
            if (inp.leftJustPressed) move = -1;
            else if (inp.rightJustPressed) move = 1;

            if (move !== 0) {
              if (move === -punchSide) {
                slips++;
                api.addScore(130);
                api.sfx('slam');
                api.shake();
                if (api.isDocket && slips >= goal) api.win();
                else nextPunch();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#14111a';
            ctx.fillRect(0, 0, w, h);

            // Opponent throwing giant boxing glove on punchSide
            api.drawProf(ctx, w / 2, h * 0.54, 1.9, 'coldcall');

            const gx = w / 2 + punchSide * 78;
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.arc(gx, h * 0.44, 30, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.stroke();
            drawCenterText(ctx, 'HOOK!', gx, h * 0.44 + 6, 'bold 12px "Silkscreen", monospace', '#ffffff');

            // Safe Slip Side Indicator
            const sx = w / 2 - punchSide * 80;
            ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
            ctx.fillRect(sx - 44, h * 0.36, 88, 66);
            drawCenterText(ctx, punchSide < 0 ? 'SLIP [D] →' : '← SLIP [A]', sx, h * 0.44 + 6, 'bold 12px "Silkscreen", monospace', '#4ade80');

            drawGoalBadge(ctx, w, api.isDocket ? `SLIPS ${slips}/${goal}` : 'DODGE AWAY FROM GLOVE!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. RUMBLE ELIMINATE
       ---------------------------------------------------------------------- */
    {
      id: 'p19-royal-rumble',
      title: 'RUMBLE ELIMINATE',
      desc: 'You’re teetering on the Royal Rumble apron! Mash with everything you’ve got to toss your rival over the top rope!',
      command: 'TOSS THEM OUT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO ELIMINATE RIVAL OVER TOP ROPE!',
      create(api) {
        let push = 46; // 0 = eliminated, 100 = win!
        let wonT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (wonT > 0) {
              wonT -= dt;
              if (wonT <= 0) {
                if (api.isDocket) api.win();
                else push = 48;
              }
              return;
            }

            push -= (api.mode === 'turbo' ? 30 : 24) * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              push += 11.4;
              api.addScore(20);
              api.sfx('blip');
            }

            if (push >= 100) {
              push = 100;
              wonT = 0.72;
              api.addScore(220);
              api.sfx('slam');
              api.shake();
              return;
            }
            if (push <= 0) {
              dead = true; api.shake(); api.sfx('fail'); api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Ring apron & top rope on right edge
            const matY = h - 76;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(0, matY, w * 0.84, 76);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(w * 0.82, matY - 68, 8, 76); // Turnbuckle edge!

            const px = w * 0.16 + (w * 0.62) * clamp(push / 100, 0, 1);
            api.drawAvatar(ctx, px - 22, matY, 1.6, 'turbo');
            api.drawProf(ctx, px + 24, matY + (wonT > 0 ? 48 : 0), 1.6, 'coldcall');

            // Shove Tug-of-War Bar
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(w * 0.14, 92, w * 0.72, 18);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(w * 0.14, 92, w * 0.72 * clamp(push / 100, 0, 1), 18);

            if (wonT > 0) {
              drawCenterText(ctx, 'ELIMINATED!!', w / 2, 152, 'bold 44px "Jersey 10", monospace', '#facc15');
            }
            drawGoalBadge(ctx, w, 'OVER THE TOP ROPE!', '#dc2626');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. STEEL CHAIR DODGE
       ---------------------------------------------------------------------- */
    {
      id: 'p19-chair-dodge',
      title: 'STEEL CHAIR DODGE',
      desc: 'No-DQ chaos! Sidestep across 3 ringside lanes to dodge hurled folding steel chairs!',
      command: 'DODGE CHAIRS!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO DODGE STEEL CHAIRS',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let chairs = [];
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
              spawnT = 0.65 / api.speed;
              const open = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== open) chairs.push({ lane: l, y: 54, spin: 0, counted: l === (open + 1) % 3 });
              }
            }

            const py = h - 86;
            for (let i = chairs.length - 1; i >= 0; i--) {
              const c = chairs[i];
              c.y += 245 * api.speed * dt;
              c.spin += 9 * dt;
              if (c.lane === lane && Math.abs(c.y - py) < 24) {
                dead = true; api.shake(); api.sfx('slam'); api.lose(); return;
              }
              if (c.counted && c.y > py + 24) {
                c.counted = false;
                dodged++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && dodged >= goal) api.win();
              }
              if (c.y > h) chairs.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#18181b';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(220, 38, 38, 0.2)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            chairs.forEach((c) => {
              const cx = c.lane * lw + lw / 2;
              ctx.save();
              ctx.translate(cx, c.y);
              ctx.rotate(c.spin);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(-16, -20, 32, 38);
              ctx.fillStyle = '#334155';
              ctx.fillRect(-12, -14, 24, 14);
              ctx.restore();
            });

            api.drawAvatar(ctx, lane * lw + lw / 2, h - 72, 1.5, 'squint');
            drawGoalBadge(ctx, w, api.isDocket ? `CHAIRS ${dodged}/${goal}` : 'NO-DQ CHAIR STORM!', '#dc2626');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. SLUGFEST COMBO
       ---------------------------------------------------------------------- */
    {
      id: 'p19-heavyweight-slug',
      title: 'SLUGFEST COMBO',
      desc: 'Chain the crisp 3-punch boxing combination (JAB, CROSS, HOOK) in exact order to drop the champ!',
      command: 'LAND 3-PIECE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP) IN DISPLAYED ORDER',
      create(api) {
        const moves = [
          { lbl: 'JAB', key: '[A]', col: '#38bdf8' },
          { lbl: 'CROSS', key: '[SPACE]', col: '#facc15' },
          { lbl: 'HOOK', key: '[D]', col: '#ef4444' }
        ];
        let combo = [];
        let idx = 0;
        let dead = false;

        function nextCombo() {
          const len = api.mode === 'turbo' ? 4 : 3;
          combo = [];
          for (let i = 0; i < len; i++) combo.push(Math.floor(api.rng() * 3));
          idx = 0;
        }
        nextCombo();

        return {
          update(dt, inp) {
            if (dead) return;
            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === combo[idx]) {
                idx++;
                api.addScore(80);
                api.sfx('slam');
                api.shake();
                if (idx >= combo.length) {
                  api.addScore(150);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else nextCombo();
                }
              } else {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#190c12';
            ctx.fillRect(0, 0, w, h);

            // Combo Banner
            const stepW = (w - 40) / combo.length;
            combo.forEach((mIdx, i) => {
              const m = moves[mIdx];
              const cx = 20 + i * stepW + stepW / 2;
              const done = i < idx;
              const cur = i === idx;
              ctx.fillStyle = done ? '#22c55e' : (cur ? m.col : '#1e293b');
              ctx.fillRect(cx - 32, 92, 64, 48);
              if (cur) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(cx - 32, 92, 64, 48); }
              drawCenterText(ctx, done ? 'HIT!' : m.lbl, cx, 122, 'bold 12px "Silkscreen", monospace', done || cur ? '#0f172a' : '#94a3b8');
            });

            // 3 Heavyweight Punch Buttons
            const bw = (w - 44) / 3;
            moves.forEach((m, i) => {
              const bx = 12 + i * (bw + 10);
              const by = h - 134;
              ctx.fillStyle = m.col;
              ctx.fillRect(bx, by, bw, 60);
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 60);
              drawCenterText(ctx, m.lbl, bx + bw / 2, by + 28, 'bold 20px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, m.key, bx + bw / 2, by + 50, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, `STRIKE ${idx + 1}/${combo.length}`, '#ef4444');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-19',
    num: 'P19',
    name: 'Combat Arena (UFC & WWE)',
    accent: '#dc2626',
    games: GAMES
  });
})();
