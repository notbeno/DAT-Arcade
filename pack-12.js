/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 12: SUPER SMASH BROS. ARENA (10 GAMES)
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
    ctx.strokeStyle = color || '#f97316';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#f97316';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. FINAL SMASH BALL
       ---------------------------------------------------------------------- */
    {
      id: 'p12-smash-ball',
      title: 'FINAL SMASH BALL',
      desc: 'Chase down the floating rainbow Smash Ball and land 3 aerial hits to break it open first!',
      command: 'BREAK BALL!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A/D + SPACE (OR TAP DIRECTLY ON THE SMASH BALL)',
      create(api) {
        let bx = 0.5, by = 0.44;
        let vx = 0.42 * api.speed, vy = 0.28 * api.speed;
        let px = 0.5;
        let hp = api.mode === 'turbo' ? 3 : 2;
        let brokenT = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (brokenT > 0) {
              brokenT -= dt;
              if (brokenT <= 0) {
                hp = api.mode === 'turbo' ? 3 : 2;
                if (api.isDocket) api.win();
              }
              return;
            }

            bx += vx * dt;
            by += vy * dt;
            if (bx < 0.14 || bx > 0.86) vx *= -1;
            if (by < 0.26 || by > 0.58) vy *= -1;

            if (inp.left) px -= 0.9 * dt;
            if (inp.right) px += 0.9 * dt;
            px = clamp(px, 0.12, 0.88);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const hitX = inp.pointerJustDown ? inp.pointerX : px;
              if (inp.pointerJustDown) px = hitX;
              if (Math.abs(hitX - bx) <= 0.15) {
                hp--;
                api.addScore(110);
                api.sfx('slam');
                api.shake();
                vx *= -1.1;
                if (hp <= 0) {
                  brokenT = 0.72;
                  api.addScore(180);
                  api.sfx('win');
                }
              } else {
                api.sfx('blip');
              }
            }
          },
          draw(ctx, w, h) {
            // Final Destination cosmic sky
            ctx.fillStyle = '#0c1026';
            ctx.fillRect(0, 0, w, h);

            // Floating Battlefield platform
            const stageY = h - 78;
            ctx.fillStyle = '#334155';
            ctx.fillRect(w * 0.12, stageY, w * 0.76, 16);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(w * 0.12, stageY, w * 0.76, 4);

            // Rainbow Smash Ball
            if (brokenT <= 0) {
              const x = bx * w;
              const y = by * h;
              const hue = (performance.now() * 0.25) % 360;
              ctx.fillStyle = `hsl(${hue}, 90%, 60%)`;
              ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
              // Iconic Smash Cross Logo
              ctx.fillStyle = '#09090b';
              ctx.fillRect(x - 10, y - 24, 6, 48);
              ctx.fillRect(x - 24, y + 6, 48, 5);
            } else {
              drawCenterText(ctx, 'FINAL SMASH!!', w / 2, 138, 'bold 42px "Jersey 10", monospace', '#facc15');
            }

            api.drawAvatar(ctx, px * w, stageY, 1.5, brokenT > 0 ? 'turbo' : 'squint');
            drawGoalBadge(ctx, w, `HITS LEFT: ${hp}`, '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. EDGE-GUARD SPIKE
       ---------------------------------------------------------------------- */
    {
      id: 'p12-edge-spike',
      title: 'EDGE-GUARD SPIKE',
      desc: 'Time your Forward-Air meteor dunk right as the recovering opponent rises to the ledge!',
      command: 'SPIKE THEM!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN RIVAL RISES INTO RED SPIKE BOX',
      create(api) {
        let foeY = 0.92;
        let spikedT = 0;
        let dead = false;

        function resetFoe() { foeY = 0.92; spikedT = 0; }

        return {
          update(dt, inp) {
            if (dead) return;
            if (spikedT > 0) {
              foeY += 1.65 * dt;
              spikedT -= dt;
              if (spikedT <= 0) {
                if (api.isDocket) api.win();
                else resetFoe();
              }
              return;
            }

            foeY -= (0.48 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (foeY >= 0.42 && foeY <= 0.68) {
                spikedT = 0.72;
                api.addScore(220);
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

            if (foeY < 0.36) {
              dead = true;
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            // Stage cliff on left half
            const ledgeY = h * 0.52;
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, ledgeY, w * 0.48, h - ledgeY);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(0, ledgeY, w * 0.48, 8);

            // Offstage Meteor Spike Box
            const rx = w * 0.68;
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.strokeRect(rx - 36, ledgeY - 26, 72, 82);

            // Your Fighter hovering offstage ready to dunk!
            api.drawAvatar(ctx, rx - 14, ledgeY - 26, 1.5, spikedT > 0 ? 'celebrate' : 'turbo');

            // Recovering rival rising from bottom
            api.drawProf(ctx, rx, foeY * h, 1.45, spikedT > 0 ? 'coldcall' : 'calm');

            if (spikedT > 0) {
              drawCenterText(ctx, 'GAME!!', w / 2, 118, 'bold 48px "Jersey 10", monospace', '#ef4444');
            }
            drawGoalBadge(ctx, w, 'DUNK INSIDE RED BOX!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. PERFECT SHIELD
       ---------------------------------------------------------------------- */
    {
      id: 'p12-perfect-shield',
      title: 'PERFECT SHIELD',
      desc: 'Flash your bubble shield at the exact impact frame of the incoming Warlock Punch to Parry!',
      command: 'PARRY PUNCH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP JUST BEFORE FIST CONNECTS!',
      create(api) {
        let fistX = 0.84;
        let parriedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (parriedT > 0) {
              parriedT -= dt;
              if (parriedT <= 0) {
                fistX = 0.84;
                if (api.isDocket) api.win();
              }
              return;
            }

            fistX -= (0.68 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (fistX >= 0.24 && fistX <= 0.44) {
                parriedT = 0.72;
                api.addScore(200);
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

            if (fistX < 0.22) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = parriedT > 0 ? '#111827' : '#1e1b2e';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 76;
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, floorY, w, h - floorY);

            const hx = w * 0.26;
            api.drawAvatar(ctx, hx, floorY, 1.6, parriedT > 0 ? 'turbo' : 'squint');

            // Glowing Perfect Shield Flash!
            if (parriedT > 0) {
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.arc(hx, floorY - 34, 42, 0, Math.PI * 2); ctx.stroke();
              drawCenterText(ctx, 'PARRY!!', w / 2, 118, 'bold 44px "Jersey 10", monospace', '#fef08a');
            } else {
              // Target parry window line
              ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(w * 0.36, floorY - 82); ctx.lineTo(w * 0.36, floorY); ctx.stroke();
              ctx.setLineDash([]);
            }

            // Giant Purple Warlock Punch Fist rocketing left!
            const fx = fistX * w;
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath(); ctx.arc(fx, floorY - 34, 24, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#e879f9';
            ctx.beginPath(); ctx.arc(fx - 4, floorY - 34, 12, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, 'TAP AT DASHED LINE!', '#2dd4bf');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. TECH THE STAGE
       ---------------------------------------------------------------------- */
    {
      id: 'p12-stage-tech',
      title: 'TECH THE STAGE',
      desc: 'You got sent flying toward the cliff wall at 160%! Press Shield right before impact to green-flash Tech!',
      command: 'WE TECH THOSE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP RIGHT BEFORE HITTING STAGE WALL',
      create(api) {
        let fx = 0.85;
        let techedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (techedT > 0) {
              techedT -= dt;
              if (techedT <= 0) {
                fx = 0.85;
                if (api.isDocket) api.win();
              }
              return;
            }

            fx -= (0.72 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (fx >= 0.24 && fx <= 0.44) {
                techedT = 0.72;
                api.addScore(210);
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

            if (fx < 0.21) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1222';
            ctx.fillRect(0, 0, w, h);

            // Vertical stone stage cliff wall on left
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, 72, w * 0.24, h - 72);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(w * 0.24 - 6, 72, 6, h - 72);

            // Tech impact timing band
            ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
            ctx.fillRect(w * 0.24, 72, w * 0.2, h - 72);

            const py = h * 0.56;
            const px = fx * w;

            // Knockback smoke trail
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(px + 20, py - 18); ctx.lineTo(w, py - 18); ctx.stroke();

            api.drawAvatar(ctx, px, py + 12, 1.5, techedT > 0 ? 'celebrate' : 'squint');

            if (techedT > 0) {
              ctx.strokeStyle = '#4ade80';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.arc(w * 0.26, py - 14, 38, 0, Math.PI * 2); ctx.stroke();
              drawCenterText(ctx, 'WE TECH THOSE!!', w / 2, 118, 'bold 36px "Jersey 10", monospace', '#4ade80');
            }

            drawGoalBadge(ctx, w, 'TAP INSIDE GREEN ZONE!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. LEDGE RECOVERY
       ---------------------------------------------------------------------- */
    {
      id: 'p12-ledge-recover',
      title: 'LEDGE RECOVERY',
      desc: 'Mash Up-B rapidly to climb back up from the bottom blast zone and snap onto the glowing ledge!',
      command: 'RECOVER NOW!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO CLIMB UP TO THE LEDGE!',
      create(api) {
        let alt = 28; // 0 = KO, 100 = grab ledge
        let savedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (savedT > 0) {
              savedT -= dt;
              if (savedT <= 0) {
                if (api.isDocket) api.win();
                else alt = 30;
              }
              return;
            }

            alt -= (api.mode === 'turbo' ? 38 : 30) * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              alt += 13.5;
              api.addScore(20);
              api.sfx('jump');
            }

            if (alt >= 100) {
              alt = 100;
              savedT = 0.72;
              api.addScore(190);
              api.sfx('win');
              return;
            }

            if (alt <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d1b';
            ctx.fillRect(0, 0, w, h);

            // Red bottom blast-zone danger line
            ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
            ctx.fillRect(0, h - 56, w, 56);

            // Stage ledge upper-left
            const ledgeY = 114;
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, ledgeY, w * 0.45, 30);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(w * 0.45 - 12, ledgeY, 16, 12);

            // Rising fighter climbing diagonally to ledge
            const prog = clamp(alt / 100, 0, 1);
            const fx = w * 0.74 - prog * (w * 0.28);
            const fy = (h - 62) - prog * ((h - 62) - (ledgeY + 28));
            api.drawAvatar(ctx, fx, fy, 1.5, savedT > 0 ? 'celebrate' : 'turbo');

            if (savedT > 0) {
              drawCenterText(ctx, 'LEDGE SNAP!!', w / 2, h / 2, 'bold 40px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, `UP-B CLIMB: ${Math.floor(alt)}%`, '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. FALCON PUNCH
       ---------------------------------------------------------------------- */
    {
      id: 'p12-falcon-punch',
      title: 'FALCON PUNCH',
      desc: 'Hold to ignite your blazing Falcon Punch and unleash it as the charging rival steps in range!',
      command: 'FALCON PUNCH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO CHARGE • RELEASE WHEN RIVAL ENTERS FLAME BOX',
      create(api) {
        let foeX = 0.88;
        let charging = false;
        let charge = 0;
        let koT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (koT > 0) {
              foeX += 2.2 * dt;
              koT -= dt;
              if (koT <= 0) {
                foeX = 0.88;
                charge = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            foeX -= (0.42 * api.speed) * dt;
            const down = inp.action || inp.pointerDown;
            if (down) {
              charging = true;
              charge = Math.min(1, charge + 1.4 * dt);
            } else if (charging) {
              charging = false;
              if (charge >= 0.35 && foeX >= 0.32 && foeX <= 0.56) {
                koT = 0.78;
                api.addScore(240);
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

            if (foeX < 0.28) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = koT > 0 ? '#431407' : '#14111c';
            ctx.fillRect(0, 0, w, h);

            const floorY = h - 76;
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Fiery Sweet-Spot Strike Box
            ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
            ctx.fillRect(w * 0.32, floorY - 76, w * 0.24, 76);
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(w * 0.32, floorY - 76, w * 0.24, 76);

            // Player charging fiery fist
            api.drawAvatar(ctx, w * 0.24, floorY, 1.6, charging || koT > 0 ? 'turbo' : 'squint');
            if (charging || koT > 0) {
              ctx.fillStyle = '#f97316';
              ctx.beginPath(); ctx.arc(w * 0.24 + (koT > 0 ? 48 : -16), floorY - 34, 14 + charge * 12, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(w * 0.24 + (koT > 0 ? 48 : -16), floorY - 34, 8, 0, Math.PI * 2); ctx.fill();
            }

            // Rival running in
            api.drawProf(ctx, foeX * w, floorY, 1.6, 'coldcall');

            if (koT > 0) {
              drawCenterText(ctx, 'SHOW ME YA MOVES!!', w / 2, 116, 'bold 34px "Jersey 10", monospace', '#facc15');
            }
            drawGoalBadge(ctx, w, 'HOLD & RELEASE IN FLAME BOX!', '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. HOME-RUN BAT
       ---------------------------------------------------------------------- */
    {
      id: 'p12-homerun-bat',
      title: 'HOME-RUN BAT',
      desc: 'Stop the smash power bar dead inside the glowing crimson sweet spot to blast Sandbag 1,200 feet!',
      command: 'HOME RUN!!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CURSOR HITS RED HOME-RUN ZONE',
      create(api) {
        let cur = 0.08;
        let dir = 1;
        let launched = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (launched) {
              launched.t += dt * 1.9;
              if (launched.t >= 1) {
                launched = null;
                cur = 0.08;
                if (api.isDocket) api.win();
              }
              return;
            }

            cur += dir * (1.35 * api.speed) * dt;
            if (cur < 0.06) { cur = 0.06; dir = 1; }
            if (cur > 0.94) { cur = 0.94; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const tol = api.mode === 'turbo' ? 0.095 : 0.13;
              if (Math.abs(cur - 0.8) <= tol) {
                const feet = Math.round(1250 - Math.abs(cur - 0.8) * 2400);
                launched = { t: 0, feet };
                api.addScore(Math.floor(feet / 5));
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
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(0, 0, w, h * 0.64);
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, h * 0.64, w, h * 0.36);

            const floorY = h * 0.64;
            api.drawAvatar(ctx, w * 0.22, floorY, 1.55, launched ? 'celebrate' : 'squint');

            // Sandbag (stationary or blasting off!)
            const sx = launched ? w * 0.38 + launched.t * w * 0.72 : w * 0.38;
            const sy = launched ? floorY - 22 - launched.t * 145 : floorY - 22;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(sx - 12, sy - 20, 24, 38);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(sx - 6, sy - 10, 4, 4);
            ctx.fillRect(sx + 2, sy - 10, 4, 4);

            if (launched) {
              drawCenterText(ctx, `${launched.feet} FT!!`, w / 2, 118, 'bold 44px "Jersey 10", monospace', '#facc15');
            }

            // Home-Run Swing Meter
            const bx = w * 0.12;
            const bw = w * 0.76;
            const by = h - 88;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, by, bw, 22);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx + bw * 0.68, by + 2, bw * 0.24, 18);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + cur * bw - 4, by - 4, 8, 30);

            drawGoalBadge(ctx, w, 'SWING IN RED SWEET SPOT!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. BOB-OMB SUDDEN DEATH
       ---------------------------------------------------------------------- */
    {
      id: 'p12-bobomb-dodge',
      title: 'BOB-OMB RAIN',
      desc: 'You’re stuck at 300% damage in Sudden Death—weave past falling Bob-ombs on Final Destination!',
      command: 'DODGE BOMBS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO DODGE FALLING BOB-OMBS',
      create(api) {
        let px = 0.5;
        let bombs = [];
        let spawnT = 0.22;
        let survived = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            survived += dt;
            if (inp.left) px -= 0.9 * dt;
            if (inp.right) px += 0.9 * dt;
            if (inp.dragDeltaX) px += inp.dragDeltaX / Math.max(200, w);
            px = clamp(px, 0.14, 0.86);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.36 / api.speed;
              bombs.push({ x: 0.14 + api.rng() * 0.72, y: 54, vy: (190 + api.rng() * 65) * api.speed });
            }

            const stageY = h - 78;
            for (let i = bombs.length - 1; i >= 0; i--) {
              const b = bombs[i];
              b.y += b.vy * dt;
              if (Math.abs(b.x * w - px * w) < 24 && Math.abs(b.y - (stageY - 22)) < 26) {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
                return;
              }
              if (b.y > stageY + 12) {
                bombs.splice(i, 1);
                api.addScore(25);
              }
            }

            if (api.isDocket && survived >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#180c1c';
            ctx.fillRect(0, 0, w, h);

            const stageY = h - 78;
            ctx.fillStyle = '#334155';
            ctx.fillRect(w * 0.1, stageY, w * 0.8, 16);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(w * 0.1, stageY, w * 0.8, 4);

            bombs.forEach((b) => {
              const bx = b.x * w;
              ctx.fillStyle = '#09090b';
              ctx.beginPath(); ctx.arc(bx, b.y, 15, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(bx - 5, b.y - 4, 3, 7);
              ctx.fillRect(bx + 2, b.y - 4, 3, 7);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(bx - 2, b.y - 22, 4, 8);
            });

            api.drawAvatar(ctx, px * w, stageY, 1.45, 'squint');
            drawCenterText(ctx, '300%', px * w, stageY + 34, 'bold 14px "Silkscreen", monospace', '#ef4444');
            drawGoalBadge(ctx, w, api.isDocket ? `SURVIVE ${survived.toFixed(1)}/${winSec.toFixed(1)}s` : 'SUDDEN DEATH 300%!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. SPOT-DODGE COUNTER
       ---------------------------------------------------------------------- */
    {
      id: 'p12-spot-dodge',
      title: 'SPOT-DODGE COUNTER',
      desc: 'Spot-dodge the rival’s flashing crimson grab with [S] / Tap, then immediately counter-launch them!',
      command: 'DODGE & SMASH!',
      mobileControl: 'tap-anywhere',
      controlsHint: '1) TAP ON RED GRAB • 2) TAP AGAIN TO COUNTER!',
      create(api) {
        let phase = 'wait'; // 'wait' | 'grab' | 'counter' | 'ko' | 'dead'
        let timer = 0.75 + api.rng() * 0.65;
        let koX = 0.66;

        function reset() {
          phase = 'wait';
          timer = 0.7 + api.rng() * 0.65;
          koX = 0.66;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const act = inp.actionJustPressed || inp.downJustPressed || inp.pointerJustDown;

            if (phase === 'ko') {
              koX += 1.6 * dt;
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            if (phase === 'wait') {
              if (act) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); return; }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'grab';
                timer = (api.mode === 'turbo' ? 0.42 : 0.56) / Math.max(0.85, api.speed * 0.85);
                api.sfx('blip');
              }
            } else if (phase === 'grab') {
              if (act) {
                phase = 'counter';
                timer = 0.75;
                api.addScore(90);
                api.sfx('jump');
                return;
              }
              timer -= dt;
              if (timer <= 0) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); }
            } else if (phase === 'counter') {
              if (act) {
                phase = 'ko';
                timer = 0.68;
                api.addScore(180);
                api.sfx('slam');
                api.shake();
                return;
              }
              timer -= dt;
              if (timer <= 0) { phase = 'dead'; api.sfx('fail'); api.lose(); }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);
            const floorY = h - 76;
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, floorY, w, h - floorY);

            // Spot-dodging hero (fades ghostly during dodge)
            ctx.save();
            if (phase === 'counter') ctx.globalAlpha = 0.55;
            api.drawAvatar(ctx, w * 0.34, floorY, 1.6, phase === 'ko' ? 'celebrate' : 'squint');
            ctx.restore();

            // Rival grabbing / getting launched
            const rx = (phase === 'grab' ? 0.46 : koX) * w;
            const ry = phase === 'ko' ? floorY - (koX - 0.66) * 200 : floorY;
            api.drawProf(ctx, rx, ry, 1.6, 'coldcall');

            if (phase === 'grab') {
              drawCenterText(ctx, 'DODGE NOW!!', w / 2, 118, 'bold 40px "Jersey 10", monospace', '#ef4444');
            } else if (phase === 'counter') {
              drawCenterText(ctx, 'COUNTER SMASH!!', w / 2, 118, 'bold 40px "Jersey 10", monospace', '#4ade80');
            } else if (phase === 'ko') {
              drawCenterText(ctx, 'STAR KO!!', w / 2, 118, 'bold 44px "Jersey 10", monospace', '#facc15');
            }

            drawGoalBadge(ctx, w, phase === 'wait' ? 'WAIT FOR RED GRAB...' : (phase === 'grab' ? '1) SPOT-DODGE!' : '2) COUNTER NOW!'), phase === 'counter' ? '#4ade80' : '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. 300% SUDDEN DEATH
       ---------------------------------------------------------------------- */
    {
      id: 'p12-sudden-death',
      title: '300% SUDDEN DEATH',
      desc: 'Final stock, 300% damage! Hold still until GO! flashes, then strike first for an instant Star KO!',
      command: 'STRIKE FIRST!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR "GO!" FLASH • SPACE / TAP IMMEDIATELY!',
      create(api) {
        let phase = 'ready'; // 'ready' | 'go' | 'won' | 'dead'
        let timer = 0.85 + api.rng() * 0.9;
        let winWindow = (api.mode === 'turbo' ? 0.36 : 0.5) / Math.max(0.85, api.speed * 0.85);
        let starY = 0.55;

        function reset() {
          phase = 'ready';
          timer = 0.85 + api.rng() * 0.9;
          starY = 0.55;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const act = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'won') {
              starY -= 0.75 * dt;
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            if (phase === 'ready') {
              if (act) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); return; }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'go';
                timer = winWindow;
                api.sfx('blip');
              }
            } else if (phase === 'go') {
              if (act) {
                phase = 'won';
                timer = 0.75;
                api.addScore(240);
                api.sfx('slam');
                api.shake();
                return;
              }
              timer -= dt;
              if (timer <= 0) { phase = 'dead'; api.shake(); api.sfx('fail'); api.lose(); }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = phase === 'go' ? '#450a0a' : '#0b0e18';
            ctx.fillRect(0, 0, w, h);

            const stageY = h - 76;
            ctx.fillStyle = '#334155';
            ctx.fillRect(w * 0.14, stageY, w * 0.72, 16);

            // Standoff fighters
            api.drawAvatar(ctx, w * 0.34, stageY, 1.65, phase === 'won' ? 'celebrate' : 'turbo');
            if (phase !== 'won') {
              api.drawProf(ctx, w * 0.66, stageY, 1.65, 'coldcall');
            } else {
              // Tiny twinkling Star KO flying into deep space!
              drawCenterText(ctx, '✦', w * 0.7, starY * h, 'bold 34px monospace', '#fef08a');
            }

            // 300% HUD meters
            drawCenterText(ctx, '300%', w * 0.32, stageY + 38, 'bold 16px "Silkscreen", monospace', '#ef4444');
            drawCenterText(ctx, '300%', w * 0.68, stageY + 38, 'bold 16px "Silkscreen", monospace', '#ef4444');

            if (phase === 'ready') {
              drawCenterText(ctx, 'SUDDEN DEATH...', w / 2, 126, 'bold 36px "Jersey 10", monospace', '#94a3b8');
            } else if (phase === 'go') {
              drawCenterText(ctx, 'GO!!', w / 2, 134, 'bold 64px "Jersey 10", monospace', '#facc15');
            } else if (phase === 'won') {
              drawCenterText(ctx, 'GAME SET!!', w / 2, 128, 'bold 48px "Jersey 10", monospace', '#4ade80');
            }
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-12',
    num: 'P12',
    name: 'Super Smash Bros. Arena',
    accent: '#f97316',
    games: GAMES
  });
})();
