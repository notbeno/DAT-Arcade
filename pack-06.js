/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 06: SURVIVOR & BIG BROTHER (10 GAMES)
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
    ctx.strokeStyle = color || '#eab308';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 84, 52, 168, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#eab308';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. FINAL 4 FIRE MAKING
       ---------------------------------------------------------------------- */
    {
      id: 'p06-fire-making',
      title: 'FINAL 4 FIRE',
      desc: 'Strike flint rapidly to build a roaring island flame and burn through your rope before your rival!',
      command: 'BURN THE ROPE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO STRIKE FLINT & GROW FLAME',
      create(api) {
        let flame = 18;
        let rivalFlame = 10;
        let sparks = [];
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            flame = Math.max(8, flame - 18 * dt);
            rivalFlame += (api.mode === 'turbo' ? 23 : 18) * api.speed * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              flame += 11.5;
              api.addScore(20);
              api.sfx('blip');
              for (let i = 0; i < 4; i++) {
                sparks.push({ x: w * 0.34, y: h - 98, vx: (api.rng() - 0.5) * 90, vy: -90 - api.rng() * 80, life: 0.45 });
              }
            }

            for (let i = sparks.length - 1; i >= 0; i--) {
              sparks[i].x += sparks[i].vx * dt;
              sparks[i].y += sparks[i].vy * dt;
              sparks[i].life -= dt;
              if (sparks[i].life <= 0) sparks.splice(i, 1);
            }

            if (flame >= 100) {
              api.addScore(240);
              api.sfx('win');
              if (api.isDocket) api.win();
              else { flame = 18; rivalFlame = 10; }
            } else if (rivalFlame >= 100) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#18110c';
            ctx.fillRect(0, 0, w, h);

            const ropeY = 104;
            [w * 0.34, w * 0.68].forEach((cx, idx) => {
              ctx.fillStyle = '#78350f';
              ctx.fillRect(cx - 48, ropeY - 12, 8, h - ropeY - 56);
              ctx.fillRect(cx + 40, ropeY - 12, 8, h - ropeY - 56);
              ctx.fillStyle = '#fef3c7';
              ctx.fillRect(cx - 44, ropeY, 88, 5);

              ctx.fillStyle = '#451a03';
              ctx.fillRect(cx - 32, h - 84, 64, 18);

              const f = idx === 0 ? flame : rivalFlame;
              const fh = (f / 100) * (h - 84 - ropeY);
              ctx.fillStyle = '#f97316';
              ctx.beginPath();
              ctx.moveTo(cx - 24, h - 84);
              ctx.lineTo(cx + 24, h - 84);
              ctx.lineTo(cx, h - 84 - fh);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.moveTo(cx - 12, h - 84);
              ctx.lineTo(cx + 12, h - 84);
              ctx.lineTo(cx, h - 84 - fh * 0.68);
              ctx.closePath();
              ctx.fill();

              drawCenterText(ctx, idx === 0 ? 'YOU' : 'RIVAL', cx, h - 54, 'bold 11px "Silkscreen", monospace', idx === 0 ? '#4ade80' : '#f87171');
            });

            ctx.fillStyle = '#fef08a';
            sparks.forEach((s) => ctx.fillRect(s.x, s.y, 4, 4));
            drawGoalBadge(ctx, w, 'BURN ROPE FIRST!', '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. IMMUNITY IDOL BALANCE (UPGRADED CHALLENGE: WIND GUSTS + SLIDE PHYSICS)
       ---------------------------------------------------------------------- */
    {
      id: 'p06-idol-balance',
      title: 'IMMUNITY IDOL',
      desc: 'Counter shifting tropical wind gusts to keep the sliding gold idol perched atop your narrow bamboo beam!',
      command: 'HOLD THE IDOL!',
      mobileControl: 'tap-zones',
      controlsHint: 'HOLD A / D (OR LEFT / RIGHT) TO COUNTER GUSTS & TILT',
      create(api) {
        let tilt = (api.rng() > 0.5 ? 1 : -1) * 0.16;
        let vel = (api.rng() > 0.5 ? 1 : -1) * 0.25;
        let idolPos = tilt * 40; // slides along -58..+58 px
        let idolVel = 0;
        let gustDir = api.rng() > 0.5 ? 1 : -1;
        let gustStrength = 0.95;
        let gustTimer = 0.75 + api.rng() * 0.45;
        let hold = 0;
        let windPhase = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.6 : 3.0;

        return {
          update(dt, inp) {
            if (dead) return;
            hold += dt;
            windPhase += dt * 16;

            // Shifting island gusts force constant active counter-steering
            gustTimer -= dt;
            if (gustTimer <= 0) {
              gustDir *= -1;
              gustStrength = (1.15 + Math.min(0.85, hold * 0.14)) * (api.mode === 'turbo' ? 1.2 : 1.0);
              gustTimer = Math.max(0.48, (0.95 - hold * 0.04) / api.speed);
              api.sfx('blip');
            }

            let push = 0;
            if (inp.left) push -= 5.2;
            if (inp.right) push += 5.2;

            // Combined destabilizing torque: beam angle + sliding idol weight + tropical gust
            const gravTorque = Math.sin(tilt) * 4.1 * api.speed;
            const weightTorque = (idolPos / 58) * 2.4;
            const windTorque = gustDir * gustStrength * 0.95 * api.speed;

            vel += (gravTorque + weightTorque + windTorque + push) * dt;
            vel *= Math.pow(0.88, dt * 60);
            tilt += vel * dt;

            // Physical gold idol slides toward the lower end of the plank
            idolVel += (Math.sin(tilt) * 255 * api.speed + gustDir * gustStrength * 28) * dt;
            idolVel *= Math.pow(0.91, dt * 60);
            idolPos += idolVel * dt;

            api.addScore(Math.ceil(115 * dt));

            if (Math.abs(tilt) > 0.72 || Math.abs(idolPos) > 58) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
              return;
            }
            if (api.isDocket && hold >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Tropical sunset ocean
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#0369a1';
            ctx.fillRect(0, h * 0.65, w, h * 0.35);

            // Visual wind streaks sweeping across the sky
            ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
            ctx.lineWidth = 2.5;
            for (let i = 0; i < 6; i++) {
              const rawX = ((windPhase * 22 * gustDir + i * 85) % (w + 80) + (w + 80)) % (w + 80) - 40;
              const wy = 96 + i * 26;
              ctx.beginPath();
              ctx.moveTo(rawX, wy);
              ctx.lineTo(rawX + gustDir * 38, wy);
              ctx.stroke();
            }

            // Wind Direction Banner
            const danger = Math.abs(idolPos) > 36 || Math.abs(tilt) > 0.45;
            drawCenterText(
              ctx,
              gustDir > 0 ? 'GUST WIND →→' : '←← GUST WIND',
              w / 2,
              100,
              'bold 12px "Silkscreen", monospace',
              danger ? '#fca5a5' : '#bae6fd'
            );

            // Bamboo perch pole
            const cx = w / 2;
            const py = h - 78;
            ctx.fillStyle = '#854d0e';
            ctx.fillRect(cx - 10, py - 42, 20, 56);

            // Swaying horizontal plank + sliding golden totem
            ctx.save();
            ctx.translate(cx, py - 42);
            ctx.rotate(tilt);

            // Plank with red danger edge markers
            ctx.fillStyle = '#ca8a04';
            ctx.fillRect(-68, -6, 136, 12);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(-68, -6, 12, 12);
            ctx.fillRect(56, -6, 12, 12);

            // Sliding gold immunity idol
            const ix = clamp(idolPos, -64, 64);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(ix - 15, -54, 30, 48);
            ctx.strokeStyle = danger ? '#ef4444' : '#78350f';
            ctx.lineWidth = 2;
            ctx.strokeRect(ix - 15, -54, 30, 48);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(ix - 9, -44, 6, 6);
            ctx.fillRect(ix + 3, -44, 6, 6);
            ctx.fillRect(ix - 8, -28, 16, 5);
            ctx.restore();

            drawGoalBadge(
              ctx,
              w,
              api.isDocket ? `ENDURE ${hold.toFixed(1)}/${winSec.toFixed(1)}s` : (danger ? 'SLIPPING! COUNTER!' : 'COUNTER THE GUSTS!'),
              danger ? '#ef4444' : '#facc15'
            );
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. TRIBAL BLINDSIDE VOTE
       ---------------------------------------------------------------------- */
    {
      id: 'p06-blindside-vote',
      title: 'TRIBAL BLINDSIDE',
      desc: 'Check the alliance whisper at the top and cast your parchment for the TARGET—never vote your ally!',
      command: 'BLINDSIDE THEM!',
      mobileControl: 'tap-zones',
      controlsHint: 'A / TAP LEFT OR D / TAP RIGHT TO VOTE OUT TARGET',
      create(api) {
        const names = ['BOSTON ROB', 'PARVATI', 'TONY', 'SANDRA', 'CIRIE', 'OZZY', 'COACH', 'TYSON'];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let target = '';
        let leftName = '';
        let rightName = '';
        let votes = 0;
        let roundT = 2.4;
        let dead = false;

        function nextVote() {
          const i1 = Math.floor(api.rng() * names.length);
          let i2 = Math.floor(api.rng() * names.length);
          if (i2 === i1) i2 = (i1 + 1) % names.length;
          target = names[i1];
          if (api.rng() > 0.5) { leftName = names[i1]; rightName = names[i2]; }
          else { leftName = names[i2]; rightName = names[i1]; }
          roundT = Math.max(1.15, (2.4 - votes * 0.14) / api.speed);
        }
        nextVote();

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              roundT -= dt;
              if (roundT <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }
            let pick = null;
            if (inp.leftJustPressed) pick = leftName;
            else if (inp.rightJustPressed) pick = rightName;

            if (pick) {
              if (pick === target) {
                votes++;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && votes >= goal) api.win();
                else nextVote();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1c120a';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#451a03';
            ctx.fillRect(w * 0.14, 86, w * 0.72, 54);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.strokeRect(w * 0.14, 86, w * 0.72, 54);
            drawCenterText(ctx, 'ALLIANCE TARGET:', w / 2, 104, 'bold 9px "Silkscreen", monospace', '#fbbf24');
            drawCenterText(ctx, target, w / 2, 130, 'bold 28px "Jersey 10", monospace', '#ffffff');

            const bw = Math.min(138, w * 0.4);
            const by = h * 0.56;
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(w / 2 - bw - 10, by, bw, 62);
            ctx.fillRect(w / 2 + 10, by, bw, 62);
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - bw - 10, by, bw, 62);
            ctx.strokeRect(w / 2 + 10, by, bw, 62);

            drawCenterText(ctx, `[A] ${leftName}`, w / 2 - bw / 2 - 10, by + 37, 'bold 18px "Jersey 10", monospace', '#1c1917');
            drawCenterText(ctx, `[D] ${rightName}`, w / 2 + bw / 2 + 10, by + 37, 'bold 18px "Jersey 10", monospace', '#1c1917');

            drawGoalBadge(ctx, w, api.isDocket ? `VOTES ${votes}/${goal}` : 'CAST THE BLINDSIDE!', '#f59e0b');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. IMMUNITY LOCK (3-TUMBLER TOTEM PUZZLE)
       ---------------------------------------------------------------------- */
    {
      id: 'p06-slide-puzzle',
      title: 'IMMUNITY LOCK',
      desc: 'Stop each spinning tribal totem dial on the glowing gold star to unlock the immunity necklace!',
      command: 'UNLOCK TOTEM!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO LOCK EACH GOLDEN STAR DIAL',
      create(api) {
        const dials = [
          { y: 0, spd: 2.2 * api.speed, locked: false },
          { y: 0.4, spd: 2.7 * api.speed, locked: false },
          { y: 0.7, spd: 3.2 * api.speed, locked: false }
        ];
        let cur = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            for (let i = cur; i < dials.length; i++) {
              dials[i].y = (dials[i].y + dials[i].spd * dt) % 1;
            }
            if (inp.actionJustPressed || inp.pointerJustDown) {
              const d = dials[cur];
              const dist = Math.abs(d.y - 0.5);
              if (dist <= (api.mode === 'turbo' ? 0.16 : 0.21)) {
                d.y = 0.5;
                d.locked = true;
                cur++;
                api.addScore(100);
                api.sfx('score');
                if (cur >= dials.length) {
                  api.addScore(150);
                  api.sfx('win');
                  if (api.isDocket) {
                    api.win();
                  } else {
                    cur = 0;
                    dials.forEach((dl) => { dl.locked = false; dl.spd *= 1.12; });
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
            ctx.fillStyle = '#1e1610';
            ctx.fillRect(0, 0, w, h);

            const fw = Math.min(260, w - 40);
            const fx = (w - fw) / 2;
            const fy = 104;
            const fh = 152;
            ctx.fillStyle = '#451a03';
            ctx.fillRect(fx, fy, fw, fh);

            ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
            ctx.fillRect(fx, fy + fh / 2 - 20, fw, 40);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2;
            ctx.strokeRect(fx, fy + fh / 2 - 20, fw, 40);

            const colW = fw / 3;
            dials.forEach((d, idx) => {
              const cx = fx + idx * colW + colW / 2;
              ctx.fillStyle = d.locked ? '#14532d' : (idx === cur ? '#292524' : '#1c1917');
              ctx.fillRect(fx + idx * colW + 8, fy + 8, colW - 16, fh - 16);

              const sy = fy + 16 + d.y * (fh - 32);
              drawCenterText(ctx, '★', cx, sy + 9, 'bold 30px "Jersey 10", monospace', d.locked ? '#4ade80' : '#facc15');
            });

            drawGoalBadge(ctx, w, `DIAL ${Math.min(3, cur + 1)}/3 — STOP IN GOLD`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. JUNGLE IDOL HUNT
       ---------------------------------------------------------------------- */
    {
      id: 'p06-hidden-idol',
      title: 'JUNGLE IDOL HUNT',
      desc: 'Spot which jungle tree hollow briefly gleams gold, then tap that exact tree to claim the idol!',
      command: 'FIND THE IDOL!',
      mobileControl: 'tap-zones',
      controlsHint: 'WATCH THE GLEAM • PRESS A / SPACE / D (OR TAP TREE)',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let idolTree = Math.floor(api.rng() * 3);
        let gleamT = 0.72 / Math.max(0.85, api.speed * 0.8);
        let found = 0;
        let dead = false;

        function nextHunt() {
          idolTree = Math.floor(api.rng() * 3);
          gleamT = 0.72 / Math.max(0.85, api.speed * 0.8);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (gleamT > 0) {
              gleamT -= dt;
              return;
            }

            let pick = -1;
            if (inp.pointerJustDown) {
              pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            } else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === idolTree) {
                found++;
                api.addScore(160);
                api.sfx('win');
                if (api.isDocket && found >= goal) api.win();
                else nextHunt();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#052e16';
            ctx.fillRect(0, 0, w, h);

            const colW = w / 3;
            const keys = ['[A]', '[SPACE]', '[D]'];
            for (let i = 0; i < 3; i++) {
              const cx = i * colW + colW / 2;
              ctx.fillStyle = '#78350f';
              ctx.fillRect(cx - 22, 118, 44, h - 180);
              ctx.fillStyle = '#15803d';
              ctx.beginPath(); ctx.arc(cx, 116, 42, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#0c0a09';
              ctx.beginPath(); ctx.arc(cx, h * 0.56, 16, 0, Math.PI * 2); ctx.fill();

              if (gleamT > 0 && i === idolTree) {
                ctx.fillStyle = '#facc15';
                ctx.beginPath(); ctx.arc(cx, h * 0.56, 12, 0, Math.PI * 2); ctx.fill();
                drawCenterText(ctx, '★', cx, h * 0.56 + 6, 'bold 16px "Silkscreen", monospace', '#78350f');
              }

              drawCenterText(ctx, keys[i], cx, h - 54, 'bold 11px "Silkscreen", monospace', '#fef08a');
            }

            drawGoalBadge(ctx, w, gleamT > 0 ? 'WATCH THE GLEAM!' : `PICK THE TREE! (${found}/${goal})`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. THE PRESSURE WALL (BIG BROTHER)
       ---------------------------------------------------------------------- */
    {
      id: 'p06-bb-wall',
      title: 'THE PRESSURE WALL',
      desc: 'Hold on while the Big Brother wall tilts forward—release to duck whenever the freezing spray blasts!',
      command: 'HOLD THE WALL!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO GRIP • RELEASE DURING WATER BLAST',
      create(api) {
        let grip = 70;
        let spray = 'calm';
        let sprayT = 1.0;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.6 : 3.0;

        return {
          update(dt, inp) {
            if (dead) return;
            survived += dt;
            sprayT -= dt * api.speed;
            if (sprayT <= 0) {
              if (spray === 'calm') { spray = 'warn'; sprayT = 0.52; api.sfx('tick'); }
              else if (spray === 'warn') { spray = 'blast'; sprayT = 0.65; api.sfx('slam'); }
              else { spray = 'calm'; sprayT = 1.0 + api.rng() * 0.6; }
            }

            const holding = inp.action || inp.pointerDown;
            if (spray === 'blast' && holding) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (holding) {
              grip = Math.min(100, grip + 32 * dt);
              api.addScore(Math.ceil(95 * dt));
            } else {
              grip -= (spray === 'blast' ? 8 : 34) * api.speed * dt;
            }

            if (grip <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }
            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = spray === 'blast' ? '#0284c7' : '#312e81';
            ctx.fillRect(w * 0.16, 86, w * 0.68, h - 166);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.16, 86, w * 0.68, h - 166);

            if (spray === 'blast') {
              ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
              for (let i = 0; i < 6; i++) {
                ctx.fillRect(w * 0.2 + i * 44, 92, 14, h - 178);
              }
            }

            api.drawAvatar(ctx, w / 2, h - 98, 1.85, spray === 'blast' ? 'squint' : 'calm');

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(w * 0.2, h - 70, w * 0.6, 14);
            ctx.fillStyle = grip < 30 ? '#ef4444' : '#22c55e';
            ctx.fillRect(w * 0.2 + 2, h - 68, (w * 0.6 - 4) * clamp(grip / 100, 0, 1), 10);

            const label = spray === 'blast' ? 'WATER BLAST! LET GO!' : (spray === 'warn' ? 'SPRAY INCOMING...!' : 'HOLD GRIP ON WALL!');
            drawGoalBadge(ctx, w, label, spray === 'blast' ? '#38bdf8' : (spray === 'warn' ? '#fbbf24' : '#22c55e'));
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. VETO BALL MAZE (POWER OF VETO)
       ---------------------------------------------------------------------- */
    {
      id: 'p06-pov-ball',
      title: 'VETO BALL MAZE',
      desc: 'Guide the silver Power of Veto ball through shifting neon bumpers into the golden necklace slot!',
      command: 'WIN THE VETO!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO STEER BALL INTO GOLD SLOT',
      create(api) {
        let bx = 0.5;
        let by = 0.82;
        let bumpers = [
          { y: 0.62, gapX: 0.28 + api.rng() * 0.44, dir: 1 },
          { y: 0.42, gapX: 0.28 + api.rng() * 0.44, dir: -1 }
        ];
        let dead = false;

        function resetMaze() {
          bx = 0.5;
          by = 0.82;
          bumpers.forEach((b) => { b.gapX = 0.25 + api.rng() * 0.5; });
        }

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) bx -= 0.78 * dt;
            if (inp.right) bx += 0.78 * dt;
            if (inp.dragDeltaX) bx += inp.dragDeltaX / Math.max(200, w);
            bx = clamp(bx, 0.08, 0.92);

            by -= 0.24 * api.speed * dt;

            for (const b of bumpers) {
              b.gapX += b.dir * 0.28 * api.speed * dt;
              if (b.gapX < 0.2 || b.gapX > 0.8) b.dir *= -1;
              if (Math.abs(by - b.y) < 0.04 && Math.abs(bx - b.gapX) > 0.13) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            if (by <= 0.24) {
              api.addScore(200);
              api.sfx('win');
              if (api.isDocket) api.win();
              else resetMaze();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#ca8a04';
            ctx.fillRect(w * 0.34, 78, w * 0.32, 26);
            drawCenterText(ctx, 'VETO SLOT', w / 2, 95, 'bold 10px "Silkscreen", monospace', '#0f172a');

            bumpers.forEach((b) => {
              const y = b.y * h;
              const gapLeft = (b.gapX - 0.13) * w;
              const gapRight = (b.gapX + 0.13) * w;
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(0, y - 7, Math.max(0, gapLeft), 14);
              ctx.fillRect(gapRight, y - 7, Math.max(0, w - gapRight), 14);
            });

            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(bx * w, by * h, 11, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();

            drawGoalBadge(ctx, w, 'THREAD THE GAPS!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. TORCH KEEPER
       ---------------------------------------------------------------------- */
    {
      id: 'p06-torch-snuff',
      title: 'TORCH KEEPER',
      desc: 'In this game, fire represents your life—dodge falling monsoon rain clouds to keep your torch lit!',
      command: 'PROTECT FIRE!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO DODGE RAIN DROPS',
      create(api) {
        let tx = 0.5;
        let drops = [];
        let spawnT = 0.2;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            survived += dt;
            if (inp.left) tx -= 0.85 * dt;
            if (inp.right) tx += 0.85 * dt;
            if (inp.dragDeltaX) tx += inp.dragDeltaX / Math.max(200, w);
            tx = clamp(tx, 0.1, 0.9);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.34 / api.speed);
              drops.push({ x: 0.08 + api.rng() * 0.84, y: 54, vy: (195 + api.rng() * 65) * api.speed });
            }

            const flameY = h - 108;
            for (let i = drops.length - 1; i >= 0; i--) {
              const d = drops[i];
              d.y += d.vy * dt;
              if (Math.abs(d.x * w - tx * w) < 22 && Math.abs(d.y - flameY) < 24) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              if (d.y > h) {
                drops.splice(i, 1);
                api.addScore(15);
              }
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1322';
            ctx.fillRect(0, 0, w, h);

            drops.forEach((d) => {
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(d.x * w - 5, d.y - 12, 10, 22);
              ctx.fillStyle = '#bae6fd';
              ctx.fillRect(d.x * w - 2, d.y - 8, 4, 10);
            });

            const cx = tx * w;
            const fy = h - 108;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(cx - 7, fy + 10, 14, 48);
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(cx, fy, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(cx, fy + 2, 8, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, api.isDocket ? `LIT ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'FIRE = YOUR LIFE!', '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. HOH TIEBREAKER
       ---------------------------------------------------------------------- */
    {
      id: 'p06-hoh-buzzer',
      title: 'HOH TIEBREAKER',
      desc: 'Stop the rapid Big Brother Head-of-Household counter inside the target range without busting!',
      command: 'STOP IN RANGE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO LOCK COUNTER INSIDE GREEN TARGET',
      create(api) {
        let target = 55 + Math.floor(api.rng() * 30);
        let tol = api.mode === 'turbo' ? 7 : 10;
        let val = 0;
        let spd = 48 * api.speed;
        let wins = 0;
        let dead = false;

        function nextQ() {
          target = 45 + Math.floor(api.rng() * 42);
          val = 0;
          spd = Math.min(95, spd + 7);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            val += spd * dt;
            if (val > 100) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }
            if (inp.actionJustPressed || inp.pointerJustDown) {
              const locked = Math.round(val);
              if (locked >= target - tol && locked <= target) {
                wins++;
                api.addScore(180);
                api.sfx('win');
                if (api.isDocket) api.win();
                else nextQ();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#141128';
            ctx.fillRect(0, 0, w, h);

            drawCenterText(ctx, `TARGET: ${target - tol} TO ${target}`, w / 2, 110, 'bold 26px "Jersey 10", monospace', '#4ade80');
            drawCenterText(ctx, '(DON’T GO OVER!)', w / 2, 130, 'bold 10px "Silkscreen", monospace', '#fca5a5');

            ctx.fillStyle = '#090d16';
            ctx.fillRect(w / 2 - 76, 146, 152, 82);
            ctx.strokeStyle = '#eab308';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - 76, 146, 152, 82);

            const num = Math.round(val);
            const inRange = num >= target - tol && num <= target;
            drawCenterText(ctx, String(num), w / 2, 206, 'bold 58px "Jersey 10", monospace', inRange ? '#4ade80' : '#ffffff');

            const bx = w * 0.14;
            const bw = w * 0.72;
            const by = h - 86;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx, by, bw, 16);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(bx + ((target - tol) / 100) * bw, by, (tol / 100) * bw, 16);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(bx, by + 3, (val / 100) * bw, 10);

            drawGoalBadge(ctx, w, 'HOH TIEBREAKER', '#eab308');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. COCONUT CHOP
       ---------------------------------------------------------------------- */
    {
      id: 'p06-coconut-chop',
      title: 'COCONUT CHOP',
      desc: 'Swing your camp machete right as brown coconuts fall into the chop block—dodge red tribal skulls!',
      command: 'CHOP COCONUTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO SLICE COCONUTS ON BLOCK',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let drop = null;
        let chops = 0;
        let slashAnim = 0;
        let dead = false;

        function spawn() {
          const isSkull = !api.isDocket && api.rng() < 0.3;
          drop = { y: 58, vy: (215 + chops * 18) * api.speed, skull: isSkull };
        }

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            slashAnim = Math.max(0, slashAnim - dt * 5);
            if (!drop) spawn();

            drop.y += drop.vy * dt;
            const blockY = h - 98;
            const inZone = Math.abs(drop.y - blockY) < 34;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              slashAnim = 1;
              if (inZone && !drop.skull) {
                chops++;
                api.addScore(110);
                api.sfx('slam');
                api.shake();
                drop = null;
                if (api.isDocket && chops >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
              return;
            }

            if (drop && drop.y > h - 42) {
              if (!drop.skull && !api.isDocket) {
                dead = true; api.sfx('fail'); api.lose();
              } else {
                drop = null;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f291e';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const by = h - 98;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(cx - 44, by + 10, 88, 36);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.strokeRect(cx - 34, by - 26, 68, 42);

            if (drop) {
              if (drop.skull) {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath(); ctx.arc(cx, drop.y, 18, 0, Math.PI * 2); ctx.fill();
                drawCenterText(ctx, '☠', cx, drop.y + 7, 'bold 20px monospace', '#ffffff');
              } else {
                ctx.fillStyle = '#92400e';
                ctx.beginPath(); ctx.arc(cx, drop.y, 19, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#451a03';
                ctx.fillRect(cx - 6, drop.y - 6, 4, 4);
                ctx.fillRect(cx + 2, drop.y - 6, 4, 4);
              }
            }

            if (slashAnim > 0) {
              ctx.strokeStyle = '#f8fafc';
              ctx.lineWidth = 6;
              ctx.beginPath();
              ctx.moveTo(cx - 56, by - 12);
              ctx.lineTo(cx + 56, by + 8);
              ctx.stroke();
            }

            drawGoalBadge(ctx, w, api.isDocket ? `CHOPS ${chops}/${goal}` : 'SLICE IN GOLD BOX!', '#fbbf24');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-06',
    num: 'P06',
    name: 'Survivor & Big Brother',
    accent: '#eab308',
    games: GAMES
  });
})();
