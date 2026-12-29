/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 08: ANIME ARENA (10 GAMES)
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
    ctx.fillRect(w / 2 - 86, 52, 172, 22);
    ctx.strokeStyle = color || '#a855f7';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 86, 52, 172, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#a855f7';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. BLACK FLASH (JUJUTSU KAISEN CURSED ENERGY STRIKE)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-black-flash',
      title: 'BLACK FLASH',
      desc: 'Channel cursed energy and strike the exact split-second the aura turns black-and-crimson!',
      command: 'BLACK FLASH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN ENERGY RINGS COLLIDE',
      create(api) {
        let converge = 1.0;
        let flashAnim = 0;
        let combo = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (flashAnim > 0) {
              flashAnim -= dt;
              if (flashAnim <= 0) {
                converge = 1.0;
                if (api.isDocket) api.win();
              }
              return;
            }

            converge -= (0.78 + combo * 0.1) * api.speed * dt;
            if (converge < -0.14) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (converge >= -0.04 && converge <= (api.mode === 'turbo' ? 0.2 : 0.28)) {
                combo++;
                flashAnim = 0.7;
                api.addScore(250);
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
            ctx.fillStyle = flashAnim > 0 ? '#090205' : '#0f0c1d';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.52;

            // Hero on left, cursed spirit on right
            api.drawAvatar(ctx, w * 0.24, h - 76, 1.7, flashAnim > 0 ? 'turbo' : 'squint');
            api.drawProf(ctx, w * 0.76, h - 76, 1.7, 'coldcall');

            if (flashAnim > 0) {
              // Iconic Black & Crimson Lightning Crack!
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.moveTo(cx - 90, cy - 45);
              ctx.lineTo(cx - 10, cy + 5);
              ctx.lineTo(cx + 25, cy - 30);
              ctx.lineTo(cx + 95, cy + 45);
              ctx.stroke();
              ctx.strokeStyle = '#000000';
              ctx.lineWidth = 3;
              ctx.stroke();
              drawCenterText(ctx, 'BLACK FLASH!!', cx, 118, 'bold 44px "Jersey 10", monospace', '#ef4444');
            } else {
              // Core impact point
              const hot = converge <= 0.26;
              ctx.fillStyle = hot ? '#ef4444' : '#38bdf8';
              ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();

              // Converging cursed ring
              ctx.strokeStyle = hot ? '#ef4444' : '#2dd4bf';
              ctx.lineWidth = 5;
              ctx.beginPath(); ctx.arc(cx, cy, 18 + Math.max(0, converge) * 86, 0, Math.PI * 2); ctx.stroke();

              drawGoalBadge(ctx, w, hot ? 'STRIKE NOW!!' : 'WAIT FOR IMPACT...', hot ? '#ef4444' : '#38bdf8');
            }
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. DOMAIN CLASH (JUJUTSU KAISEN BARRIER TUG-OF-WAR)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-domain-clash',
      title: 'DOMAIN CLASH',
      desc: 'Expand your violet Domain faster than your rival—mash to shatter their crimson barrier!',
      command: 'EXPAND DOMAIN!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO OVERPOWER RIVAL DOMAIN',
      create(api) {
        let domain = 48;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            domain -= (api.mode === 'turbo' ? 30 : 24) * api.speed * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              domain += 11.2;
              api.addScore(18);
              api.sfx('blip');
            }
            if (domain <= 0) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }
            if (domain >= 100) {
              api.addScore(240);
              api.sfx('win');
              api.shake();
              if (api.isDocket) api.win();
              else domain = 48;
            }
          },
          draw(ctx, w, h) {
            const splitX = w * clamp(domain / 100, 0, 1);

            // Player Violet Infinite Domain (left)
            ctx.fillStyle = '#3b0764';
            ctx.fillRect(0, 0, splitX, h);
            // Rival Crimson Shrine Domain (right)
            ctx.fillStyle = '#450a0a';
            ctx.fillRect(splitX, 0, w - splitX, h);

            // Crackling boundary wall
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(splitX - 4, 0, 8, h);
            ctx.fillStyle = '#a855f7';
            ctx.fillRect(splitX - 10, 0, 6, h);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(splitX + 4, 0, 6, h);

            api.drawAvatar(ctx, w * 0.18, h - 72, 1.75, 'turbo');
            api.drawProf(ctx, w * 0.82, h - 72, 1.75, 'coldcall');

            drawGoalBadge(ctx, w, `DOMAIN CONTROL: ${Math.round(domain)}%`, '#c084fc');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. RIPCORD REV (CHAINSAW MAN STARTER PULL)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-ripcord-rev',
      title: 'RIPCORD REV',
      desc: 'Hold to yank the chest ripcord back and release in the roaring orange RPM zone to ignite!',
      command: 'PULL CORD!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO PULL • RELEASE IN ORANGE ZONE',
      create(api) {
        let pulling = false;
        let rev = 0;
        let ignitedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (ignitedT > 0) {
              ignitedT -= dt;
              if (ignitedT <= 0) {
                if (api.isDocket) api.win();
                else rev = 0;
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (down) {
              pulling = true;
              rev += 1.15 * api.speed * dt;
              if (rev > 1.06) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            } else if (pulling) {
              pulling = false;
              if (rev >= 0.68 && rev <= 0.94) {
                ignitedT = 0.72;
                api.addScore(200);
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
            ctx.fillStyle = ignitedT > 0 ? '#431407' : '#18181b';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.48;

            // Ripcord ring being pulled down
            const pullPx = clamp(rev, 0, 1) * 76;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx, cy - 42); ctx.lineTo(cx, cy - 42 + pullPx); ctx.stroke();

            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(cx, cy - 30 + pullPx, 18, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.arc(cx, cy - 30 + pullPx, 9, 0, Math.PI * 2); ctx.fill();

            // Saw teeth flash when ignited!
            if (ignitedT > 0) {
              ctx.fillStyle = '#f97316';
              ctx.fillRect(cx - 105, cy - 64, 210, 26);
              drawCenterText(ctx, 'VROOOOM!!', cx, cy - 44, 'bold 34px "Jersey 10", monospace', '#fef08a');
            }

            // Horizontal RPM Gauge
            const bx = w * 0.14;
            const bw = w * 0.72;
            const by = h - 92;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, by, bw, 22);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(bx + bw * 0.68, by + 2, bw * 0.26, 18);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(bx, by + 4, bw * clamp(rev, 0, 1), 14);

            drawGoalBadge(ctx, w, 'PULL & RELEASE IN ORANGE!', '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. GUM-GUM PISTOL (ONE PIECE STRETCH PUNCH)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-gum-gum-reach',
      title: 'GUM-GUM PISTOL',
      desc: 'Hold to wind up your rubber arm and release to snipe the moving pirate target at exact range!',
      command: 'STRETCH PUNCH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO AIM RANGE • RELEASE TO PUNCH!',
      create(api) {
        let charging = false;
        let power = 0;
        let targetX = 0.56 + api.rng() * 0.3;
        let punch = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (punch) {
              punch.t += dt * 3.5;
              if (punch.t >= 1) {
                const hit = Math.abs(punch.reach - targetX) < 0.1;
                punch = null;
                if (hit) {
                  api.addScore(180);
                  api.sfx('slam');
                  api.shake();
                  targetX = 0.45 + api.rng() * 0.42;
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
              power = clamp(power + 0.92 * api.speed * dt, 0, 1.05);
            } else if (charging) {
              charging = false;
              const reach = 0.24 + power * 0.72;
              punch = { t: 0, reach };
              power = 0;
              api.sfx('jump');
            }
          },
          draw(ctx, w, h) {
            // Grand Line Blue Ocean
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(0, 0, w, h * 0.64);
            ctx.fillStyle = '#0369a1';
            ctx.fillRect(0, h * 0.64, w, h * 0.36);

            const deckY = h * 0.66;
            // Pirate ship deck left
            ctx.fillStyle = '#92400e';
            ctx.fillRect(0, deckY, w * 0.26, 26);

            // Straw-hat pirate hero
            api.drawAvatar(ctx, w * 0.16, deckY, 1.55, punch ? 'celebrate' : 'squint');
            // Straw hat brim
            ctx.fillStyle = '#facc15';
            ctx.fillRect(w * 0.16 - 16, deckY - 62, 32, 7);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(w * 0.16 - 10, deckY - 66, 20, 4);

            // Target marine buoy
            const tx = targetX * w;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(tx - 20, deckY - 46, 40, 46);
            drawCenterText(ctx, 'TARGET', tx, deckY - 52, 'bold 9px "Silkscreen", monospace', '#fef08a');

            // Stretched arm visual!
            if (charging) {
              const guideX = (0.24 + power * 0.72) * w;
              ctx.strokeStyle = '#fef08a';
              ctx.setLineDash([5, 5]);
              ctx.beginPath(); ctx.moveTo(w * 0.18, deckY - 28); ctx.lineTo(guideX, deckY - 28); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(guideX, deckY - 28, 7, 0, Math.PI * 2); ctx.fill();
            } else if (punch) {
              const fx = w * 0.18 + (punch.reach * w - w * 0.18) * clamp(punch.t * 1.4, 0, 1);
              ctx.strokeStyle = '#f0c29e';
              ctx.lineWidth = 10;
              ctx.beginPath(); ctx.moveTo(w * 0.18, deckY - 28); ctx.lineTo(fx, deckY - 28); ctx.stroke();
              ctx.fillStyle = '#f0c29e';
              ctx.beginPath(); ctx.arc(fx, deckY - 28, 15, 0, Math.PI * 2); ctx.fill();
            }

            drawGoalBadge(ctx, w, 'CHARGE & RELEASE ON TARGET!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. ATOMIC BREATH (SHIN GODZILLA / MINUS ONE KAIJU BEAM)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-atomic-breath',
      title: 'ATOMIC BREATH',
      desc: 'Sweep your glowing violet kaiju atomic laser across the Tokyo skyline to vaporize incoming jets!',
      command: 'VAPORIZE JETS!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO SWEEP ATOMIC LASER ACROSS JETS',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let aimX = 0.5;
        let jets = [];
        let spawnT = 0.2;
        let hits = 0;
        let dead = false;

        return {
          update(dt, inp, w) {
            if (dead) return;
            if (inp.left) aimX -= 0.96 * dt;
            if (inp.right) aimX += 0.96 * dt;
            if (inp.dragDeltaX) aimX += inp.dragDeltaX / Math.max(190, w);
            aimX = clamp(aimX, 0.08, 0.92);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = (0.58 / api.speed);
              const fromLeft = api.rng() > 0.5;
              jets.push({
                x: fromLeft ? -20 : w + 20,
                y: 92 + api.rng() * 78,
                vx: (fromLeft ? 1 : -1) * (120 + api.rng() * 65) * api.speed
              });
            }

            const beamX = aimX * w;
            for (let i = jets.length - 1; i >= 0; i--) {
              const j = jets[i];
              j.x += j.vx * dt;
              if (Math.abs(j.x - beamX) < 26) {
                hits++;
                jets.splice(i, 1);
                api.addScore(90);
                api.sfx('score');
                if (api.isDocket && hits >= goal) api.win();
                continue;
              }
              if (j.x < -50 || j.x > w + 50) {
                jets.splice(i, 1);
              }
            }
          },
          draw(ctx, w, h) {
            // Burning crimson Tokyo night sky
            ctx.fillStyle = '#14091a';
            ctx.fillRect(0, 0, w, h);

            // City skyline silhouettes
            ctx.fillStyle = '#1f162b';
            for (let x = 0; x < w; x += 36) {
              const bh = 50 + ((x * 17) % 65);
              ctx.fillRect(x, h - 60 - bh, 30, bh + 60);
            }

            // Kaiju silhouette & glowing violet dorsal spikes at bottom
            const bx = aimX * w;
            ctx.fillStyle = '#09090b';
            ctx.fillRect(w / 2 - 42, h - 98, 84, 58);
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(w / 2 - 34, h - 106, 12, 12);
            ctx.fillRect(w / 2 - 6, h - 110, 12, 16);
            ctx.fillRect(w / 2 + 22, h - 106, 12, 12);

            // Sweeping Shin-Godzilla Violet Atomic Beam!
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
            ctx.lineWidth = 24;
            ctx.beginPath(); ctx.moveTo(w / 2, h - 96); ctx.lineTo(bx, 52); ctx.stroke();
            ctx.strokeStyle = '#f5d0fe';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(w / 2, h - 96); ctx.lineTo(bx, 52); ctx.stroke();

            // Fighter jets
            jets.forEach((j) => {
              ctx.fillStyle = '#cbd5e1';
              ctx.fillRect(j.x - 16, j.y - 5, 32, 10);
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(j.x - 5, j.y - 10, 10, 20);
            });

            drawGoalBadge(ctx, w, api.isDocket ? `JETS ${hits}/${goal}` : 'SWEEP ATOMIC BEAM!', '#c084fc');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. ODM NAPE SLASH (ATTACK ON TITAN)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-titan-nape',
      title: 'ODM NAPE SLASH',
      desc: 'Swing on twin grapple wires and trigger your dual blades right across the glowing red nape!',
      command: 'SLASH NAPE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP AS SCOUT CROSSES RED TARGET',
      create(api) {
        let angle = -1.1;
        let dir = 1;
        let slashAnim = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (slashAnim > 0) {
              slashAnim -= dt;
              if (slashAnim <= 0) {
                if (api.isDocket) api.win();
                else angle = -1.1;
              }
              return;
            }

            angle += dir * 2.15 * api.speed * dt;
            if (angle < -1.15) { angle = -1.15; dir = 1; }
            if (angle > 1.15) { angle = 1.15; dir = -1; }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (Math.abs(angle) <= (api.mode === 'turbo' ? 0.24 : 0.32)) {
                slashAnim = 0.65;
                api.addScore(200);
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
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.56;

            // Giant Colossal silhouette
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(cx - 56, cy - 30, 112, 130);
            ctx.fillStyle = '#991b1b';
            ctx.beginPath(); ctx.arc(cx, cy - 42, 34, 0, Math.PI * 2); ctx.fill();

            // Glowing red Nape weak-spot box
            ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
            ctx.fillRect(cx - 28, cy - 16, 56, 26);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(cx - 28, cy - 16, 56, 26);

            // Swinging ODM Scout on grapple lines
            const sx = cx + Math.sin(angle) * 118;
            const sy = 76 + Math.cos(angle) * 124;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - 88, 64); ctx.lineTo(sx, sy);
            ctx.moveTo(cx + 88, 64); ctx.lineTo(sx, sy);
            ctx.stroke();

            // Scout cloak & twin blades
            ctx.fillStyle = '#15803d';
            ctx.fillRect(sx - 12, sy - 12, 24, 24);
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(sx - 24, sy - 2, 48, 4);

            if (slashAnim > 0) {
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.moveTo(cx - 58, cy - 28); ctx.lineTo(cx + 58, cy + 20); ctx.stroke();
              drawCenterText(ctx, 'CLEAN SLASH!!', cx, 118, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }

            drawGoalBadge(ctx, w, 'SLASH INSIDE GOLD BOX!', '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. WATER BREATHING (DEMON SLAYER BOULDER CUT)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-breathing-cut',
      title: 'WATER BREATHING',
      desc: 'Spot the glowing cyan Opening Thread across the giant boulder and cleave it right at the knot!',
      command: 'SLICE BOULDER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN CYAN PULSE REACHES CENTER KNOT',
      create(api) {
        let pos = 0;
        let cutAnim = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (cutAnim > 0) {
              cutAnim -= dt;
              if (cutAnim <= 0) {
                pos = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            pos += 0.88 * api.speed * dt;
            if (pos > 1.05) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (Math.abs(pos - 0.5) <= (api.mode === 'turbo' ? 0.1 : 0.14)) {
                cutAnim = 0.72;
                api.addScore(200);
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
            ctx.fillStyle = '#0c1622';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.55;
            const split = cutAnim > 0 ? (0.72 - cutAnim) * 45 : 0;

            // Giant Boulder halves
            ctx.fillStyle = '#475569';
            ctx.beginPath(); ctx.arc(cx - split, cy, 68, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + split, cy, 68, -Math.PI * 0.5, Math.PI * 0.5); ctx.fill();

            if (cutAnim <= 0) {
              // Glowing Cyan Opening Thread
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(cx, cy - 84); ctx.lineTo(cx, cy + 84); ctx.stroke();

              // Center target knot
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.stroke();

              // Descending cyan pulse
              const py = (cy - 84) + pos * 168;
              ctx.fillStyle = '#7dd3fc';
              ctx.beginPath(); ctx.arc(cx, py, 11, 0, Math.PI * 2); ctx.fill();
            } else {
              drawCenterText(ctx, 'CLEAVED!!', cx, 114, 'bold 42px "Jersey 10", monospace', '#38bdf8');
            }

            drawGoalBadge(ctx, w, 'STRIKE THE OPENING THREAD!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. BEAM STRUGGLE (DRAGON BALL KAMEHAMEHA CLASH)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-kame-clash',
      title: 'BEAM STRUGGLE',
      desc: 'Alternate A & D at full power to push your blue energy wave back over the rival’s purple blast!',
      command: 'PUSH IT BACK!',
      mobileControl: 'tap-zones',
      controlsHint: 'ALTERNATE A / D (OR TAP LEFT / RIGHT) TO WIN CLASH!',
      create(api) {
        let clash = 48; // 0..100
        let expectLeft = true;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            clash -= (api.mode === 'turbo' ? 28 : 22) * api.speed * dt;

            const hitL = inp.leftJustPressed;
            const hitR = inp.rightJustPressed;
            const hitS = inp.actionJustPressed && !hitL && !hitR;

            if ((expectLeft && (hitL || hitS)) || (!expectLeft && (hitR || hitS))) {
              expectLeft = !expectLeft;
              clash += 9.5;
              api.addScore(20);
              api.sfx('blip');
            }

            if (clash <= 4) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }
            if (clash >= 96) {
              api.addScore(250);
              api.sfx('win');
              api.shake();
              if (api.isDocket) api.win();
              else clash = 50;
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090d18';
            ctx.fillRect(0, 0, w, h);

            const beamY = h * 0.54;
            const midX = w * clamp(clash / 100, 0.1, 0.9);

            // Hero Left + Rival Right
            api.drawAvatar(ctx, 42, beamY + 34, 1.5, 'turbo');
            api.drawProf(ctx, w - 42, beamY + 34, 1.5, 'coldcall');

            // Blue Player Beam
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(62, beamY - 20, Math.max(0, midX - 62), 40);
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(62, beamY - 8, Math.max(0, midX - 62), 16);

            // Purple Rival Beam
            ctx.fillStyle = '#9333ea';
            ctx.fillRect(midX, beamY - 20, Math.max(0, w - 62 - midX), 40);
            ctx.fillStyle = '#f3e8ff';
            ctx.fillRect(midX, beamY - 8, Math.max(0, w - 62 - midX), 16);

            // Exploding energy sphere
            const r = 24 + Math.sin(performance.now() * 0.03) * 5;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(midX, beamY, r, 0, Math.PI * 2); ctx.fill();

            drawCenterText(ctx, expectLeft ? 'NEXT: [A] LEFT!' : 'NEXT: [D] RIGHT!', w / 2, h - 78, 'bold 14px "Silkscreen", monospace', '#fef08a');
            drawGoalBadge(ctx, w, 'OVERPOWER THE BEAM!', '#38bdf8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. HAND SEAL COMBO (NARUTO JUTSU SEQUENCE)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-ninja-seals',
      title: 'HAND SEAL COMBO',
      desc: 'Weave the 3 displayed ninja hand seals in exact order to unleash your ultimate fire jutsu!',
      command: 'WEAVE SEALS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A / SPACE / D (OR TAP LEFT / MID / RIGHT SEAL)',
      create(api) {
        const seals = [
          { name: 'TIGER', key: '[A]', col: '#f97316' },
          { name: 'DRAGON', key: '[SPACE]', col: '#38bdf8' },
          { name: 'BIRD', key: '[D]', col: '#a855f7' }
        ];
        let seq = [];
        let idx = 0;
        let dead = false;

        function nextSeq() {
          const len = api.mode === 'turbo' ? 4 : 3;
          seq = [];
          for (let i = 0; i < len; i++) seq.push(Math.floor(api.rng() * 3));
          idx = 0;
        }
        nextSeq();

        return {
          update(dt, inp) {
            if (dead) return;
            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed || inp.upJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === seq[idx]) {
                idx++;
                api.addScore(75);
                api.sfx('blip');
                if (idx >= seq.length) {
                  api.addScore(140);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else nextSeq();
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
            ctx.fillStyle = '#1c1412';
            ctx.fillRect(0, 0, w, h);

            // Scroll showing target sequence
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(w * 0.1, 84, w * 0.8, 72);
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.1, 84, w * 0.8, 72);

            const stepW = (w * 0.76) / seq.length;
            seq.forEach((sIdx, i) => {
              const s = seals[sIdx];
              const sx = w * 0.12 + i * stepW + stepW / 2;
              const done = i < idx;
              const cur = i === idx;
              ctx.fillStyle = done ? '#22c55e' : (cur ? s.col : '#d6d3d1');
              ctx.fillRect(sx - 30, 96, 60, 48);
              if (cur) { ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.strokeRect(sx - 30, 96, 60, 48); }
              drawCenterText(ctx, done ? '✓' : s.name, sx, 126, 'bold 11px "Silkscreen", monospace', '#0f172a');
            });

            // 3 clickable bottom seal buttons
            const bw = (w - 48) / 3;
            seals.forEach((s, i) => {
              const bx = 14 + i * (bw + 10);
              const by = h - 134;
              ctx.fillStyle = s.col;
              ctx.fillRect(bx, by, bw, 56);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2;
              ctx.strokeRect(bx, by, bw, 56);
              drawCenterText(ctx, s.name, bx + bw / 2, by + 26, 'bold 18px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, s.key, bx + bw / 2, by + 46, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, `SEAL ${idx + 1}/${seq.length}`, '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. BANKAI PARRY (BLADE GLINT DEFLECTION)
       ---------------------------------------------------------------------- */
    {
      id: 'p08-parry-flash',
      title: 'BANKAI PARRY',
      desc: 'Watch the rival blade glint gold in the dark, then tap at the flash to parry with steel sparks!',
      command: 'PARRY FLASH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'WAIT FOR GOLD GLINT • SPACE / TAP TO PARRY',
      create(api) {
        const goal = api.mode === 'turbo' ? 2 : 1;
        let phase = 'charge'; // 'charge' | 'glint' | 'parried' | 'dead'
        let timer = 0.75 + api.rng() * 0.75;
        let windowT = (api.mode === 'turbo' ? 0.36 : 0.48) / Math.max(0.85, api.speed * 0.85);
        let parries = 0;

        function nextDuel() {
          phase = 'charge';
          timer = 0.65 + api.rng() * 0.75;
          windowT = Math.max(0.24, windowT - 0.04);
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            const hit = inp.actionJustPressed || inp.pointerJustDown;

            if (phase === 'parried') {
              timer -= dt;
              if (timer <= 0) {
                if (api.isDocket && parries >= goal) api.win();
                else nextDuel();
              }
              return;
            }

            if (phase === 'charge') {
              if (hit) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'glint';
                timer = windowT;
                api.sfx('blip');
              }
            } else if (phase === 'glint') {
              if (hit) {
                parries++;
                phase = 'parried';
                timer = 0.55;
                api.addScore(180);
                api.sfx('slam');
                api.shake();
                return;
              }
              timer -= dt;
              if (timer <= 0) {
                phase = 'dead';
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = phase === 'glint' ? '#1e1b4b' : '#09090b';
            ctx.fillRect(0, 0, w, h);

            // Moonlit dojo horizon
            ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
            ctx.beginPath(); ctx.arc(w / 2, h * 0.42, 66, 0, Math.PI * 2); ctx.fill();

            api.drawAvatar(ctx, w * 0.28, h - 72, 1.85, phase === 'parried' ? 'celebrate' : 'squint');
            api.drawProf(ctx, w * 0.72, h - 72, 1.85, phase === 'glint' ? 'coldcall' : 'calm');

            if (phase === 'glint') {
              // Massive golden blade glint star!
              const gx = w / 2;
              const gy = h * 0.46;
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(gx - 58, gy - 4, 116, 8);
              ctx.fillRect(gx - 4, gy - 58, 8, 116);
              drawCenterText(ctx, 'PARRY!!', gx, 118, 'bold 42px "Jersey 10", monospace', '#fef08a');
            } else if (phase === 'parried') {
              drawCenterText(ctx, 'CLASHED!!', w / 2, 118, 'bold 40px "Jersey 10", monospace', '#38bdf8');
            } else {
              drawGoalBadge(ctx, w, `WAIT FOR GLINT... (${parries}/${goal})`, '#a855f7');
            }
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-08',
    num: 'P08',
    name: 'Anime Arena',
    accent: '#a855f7',
    games: GAMES
  });
})();
