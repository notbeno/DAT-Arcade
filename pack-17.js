/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 17: BLUE RALLY DRIFT NIGHT (10 GAMES)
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
    ctx.fillStyle = 'rgba(10, 15, 28, 0.86)';
    ctx.fillRect(w / 2 - 90, 52, 180, 22);
    ctx.strokeStyle = color || '#2563eb';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 90, 52, 180, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#60a5fa';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  // Signature WR Blue Rally Coupe with Gold Wheels & Wing (top-down)
  function drawRallyCarTop(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    const s = scale || 1;
    ctx.scale(s, s);
    // Gold wheels peeking out
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-19, -18, 6, 11);
    ctx.fillRect(13, -18, 6, 11);
    ctx.fillRect(-19, 8, 6, 11);
    ctx.fillRect(13, 8, 6, 11);
    // WR Blue chassis
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-16, -24, 32, 48);
    // Hood scoop
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-7, -18, 14, 7);
    // Windshield & cabin
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-12, -8, 24, 18);
    // Rear STI-style wing
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(-17, 17, 34, 6);
    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-13, -25, 7, 4);
    ctx.fillRect(6, -25, 7, 4);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. APEX DRIFT
       ---------------------------------------------------------------------- */
    {
      id: 'p17-apex-drift',
      title: 'APEX DRIFT',
      desc: 'Hold drift through the glowing midnight hairpin and release cleanly inside the gold exit boost zone!',
      command: 'DRIFT APEX!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN THROUGH CURVE • RELEASE IN GOLD EXIT',
      create(api) {
        let prog = 0; // 0..1 around hairpin arc
        let driftCharge = 0;
        let boostT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (boostT > 0) {
              boostT -= dt;
              if (boostT <= 0) {
                prog = 0; driftCharge = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            const holding = inp.action || inp.pointerDown;
            prog += (0.44 * api.speed) * dt;

            if (prog >= 0.22 && prog <= 0.72) {
              if (holding) {
                driftCharge = Math.min(1, driftCharge + 1.35 * dt);
                api.addScore(Math.ceil(90 * dt));
              }
            }

            if (prog > 0.72 && prog <= 0.96) {
              if (!holding && driftCharge >= 0.45) {
                boostT = 0.72;
                api.addScore(200);
                api.sfx('win');
                api.shake();
                return;
              }
            }

            if (prog >= 0.98) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090e1c';
            ctx.fillRect(0, 0, w, h);

            const cx = w * 0.5;
            const cy = h * 0.56;
            const r = Math.min(w, h) * 0.31;

            // Hairpin Asphalt Arc
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 54;
            ctx.beginPath();
            ctx.arc(cx, cy, r, Math.PI * 0.95, Math.PI * 2.05);
            ctx.stroke();

            // Blue Apex Drift Zone (0.22..0.72)
            const aStart = Math.PI * 0.95;
            const aSpan = Math.PI * 1.1;
            ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
            ctx.lineWidth = 48;
            ctx.beginPath();
            ctx.arc(cx, cy, r, aStart + aSpan * 0.22, aStart + aSpan * 0.72);
            ctx.stroke();

            // Gold Release Boost Strip (0.72..0.95)
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
            ctx.lineWidth = 48;
            ctx.beginPath();
            ctx.arc(cx, cy, r, aStart + aSpan * 0.72, aStart + aSpan * 0.95);
            ctx.stroke();

            // Car sweeping around curve
            const carAng = aStart + aSpan * clamp(prog, 0, 1);
            const carX = cx + Math.cos(carAng) * r;
            const carY = cy + Math.sin(carAng) * r;
            const drifting = prog >= 0.22 && prog <= 0.72 && driftCharge > 0.05;
            drawRallyCarTop(ctx, carX, carY, carAng + Math.PI / 2 + (drifting ? 0.45 : 0), 0.9);

            if (boostT > 0) {
              drawCenterText(ctx, 'TURBO EXIT!!', cx, cy + 16, 'bold 40px "Jersey 10", monospace', '#facc15');
            }

            const msg = prog < 0.22 ? 'READY TO DRIFT...' : (prog <= 0.72 ? 'HOLD THROUGH BLUE APEX!' : 'RELEASE IN GOLD NOW!!');
            drawGoalBadge(ctx, w, msg, prog > 0.72 ? '#facc15' : '#60a5fa');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. TURBO SPOOL
       ---------------------------------------------------------------------- */
    {
      id: 'p17-turbo-spool',
      title: 'TURBO SPOOL',
      desc: 'Feather the throttle to keep your boxer-turbo boost gauge inside the 18 PSI green zone without overboosting!',
      command: 'HOLD 18 PSI!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PULSE SPACE / SCREEN TO HOLD BOOST IN GREEN ZONE',
      create(api) {
        let psi = 0.48;
        let vel = 0;
        let holdSec = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.4 : 2.8;

        return {
          update(dt, inp) {
            if (dead) return;
            const gas = inp.action || inp.pointerDown;
            vel += (gas ? 1.75 : -1.55) * api.speed * dt;
            vel = clamp(vel, -0.95, 0.95);
            psi += vel * dt;

            if (psi <= 0.03 || psi >= 0.97) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
              return;
            }

            if (psi >= 0.48 && psi <= 0.78) {
              holdSec += dt;
              api.addScore(Math.ceil(100 * dt));
              if (api.isDocket && holdSec >= winSec) api.win();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#090c14';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.56;
            const r = Math.min(w, h) * 0.31;

            // Carbon fiber boost dial
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 14;
            ctx.beginPath(); ctx.arc(cx, cy, r - 4, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();

            const a0 = Math.PI * 0.8;
            const span = Math.PI * 1.4;
            // Green 18 PSI Sweet Spot
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 14;
            ctx.beginPath(); ctx.arc(cx, cy, r - 4, a0 + span * 0.48, a0 + span * 0.78); ctx.stroke();
            // Red Overboost Danger
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 14;
            ctx.beginPath(); ctx.arc(cx, cy, r - 4, a0 + span * 0.84, a0 + span); ctx.stroke();

            // Needle
            const nAng = a0 + span * clamp(psi, 0, 1);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(nAng) * (r - 14), cy + Math.sin(nAng) * (r - 14));
            ctx.stroke();

            const psiVal = Math.round(psi * 28);
            const inZone = psi >= 0.48 && psi <= 0.78;
            drawCenterText(ctx, `${psiVal} PSI`, cx, cy + 36, 'bold 28px "Jersey 10", monospace', inZone ? '#4ade80' : '#f8fafc');
            drawGoalBadge(ctx, w, api.isDocket ? `BOOST ${holdSec.toFixed(1)}/${winSec.toFixed(1)}s` : 'HOLD IN GREEN PSI!', inZone ? '#4ade80' : '#60a5fa');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. GRAVEL SLALOM
       ---------------------------------------------------------------------- */
    {
      id: 'p17-gravel-slalom',
      title: 'GRAVEL SLALOM',
      desc: 'Whip your WR Blue coupe cleanly through red-and-white rally checkpoint gates down a forest dirt stage!',
      command: 'HIT THE GATES!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO THREAD EVERY RALLY GATE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let cx = 0.5;
        let prevX = 0.5;
        let gates = [{ x: 0.3 + api.rng() * 0.4, y: 80, cleared: false }];
        let spawnT = 0.85;
        let cleared = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            prevX = cx;
            if (inp.left) cx -= 0.94 * dt;
            if (inp.right) cx += 0.94 * dt;
            if (inp.dragDeltaX) cx += inp.dragDeltaX / Math.max(190, w);
            cx = clamp(cx, 0.12, 0.88);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.92 / api.speed;
              gates.push({ x: 0.22 + api.rng() * 0.56, y: 54, cleared: false });
            }

            const carY = h - 88;
            for (let i = gates.length - 1; i >= 0; i--) {
              const g = gates[i];
              g.y += 205 * api.speed * dt;
              if (!g.cleared && g.y >= carY - 12) {
                g.cleared = true;
                if (Math.abs(g.x - cx) <= 0.15) {
                  cleared++;
                  api.addScore(120);
                  api.sfx('score');
                  if (api.isDocket && cleared >= goal) api.win();
                } else {
                  dead = true;
                  api.shake();
                  api.sfx('fail');
                  api.lose();
                  return;
                }
              }
              if (g.y > h) gates.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Forest trees on sides + dirt rally road
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(w * 0.08, 0, w * 0.84, h);
            ctx.fillStyle = '#92400e';
            ctx.fillRect(w * 0.12, 0, w * 0.76, h);

            // Rally Gate Flags
            gates.forEach((g) => {
              const gx = g.x * w;
              const half = w * 0.15;
              ctx.fillStyle = g.cleared ? '#4ade80' : '#ef4444';
              ctx.fillRect(gx - half - 8, g.y - 12, 10, 24);
              ctx.fillRect(gx + half - 2, g.y - 12, 10, 24);
              ctx.strokeStyle = g.cleared ? '#4ade80' : '#fef08a';
              ctx.setLineDash([5, 5]);
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(gx - half, g.y); ctx.lineTo(gx + half, g.y); ctx.stroke();
              ctx.setLineDash([]);
            });

            const tilt = clamp((cx - prevX) * 28, -0.45, 0.45);
            drawRallyCarTop(ctx, cx * w, h - 88, tilt, 1.0);
            drawGoalBadge(ctx, w, api.isDocket ? `GATES ${cleared}/${goal}` : 'THREAD THE RALLY GATES!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. LAUNCH CONTROL
       ---------------------------------------------------------------------- */
    {
      id: 'p17-launch-control',
      title: 'LAUNCH CONTROL',
      desc: 'Hold gas to pin the blue RPM bar at 5,000, then release the exact moment the stage clock flashes GO!!',
      command: 'ROCKET LAUNCH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN ON COUNTDOWN • RELEASE ON GREEN GO!',
      create(api) {
        let phase = 'count'; // 'count' | 'go' | 'launched' | 'dead'
        let timer = 1.2 + api.rng() * 0.8;
        let held = false;
        let carX = 0.22;
        let windowT = (api.mode === 'turbo' ? 0.44 : 0.62) / Math.max(0.85, api.speed * 0.85);

        function reset() {
          phase = 'count';
          timer = 1.1 + api.rng() * 0.7;
          held = false;
          carX = 0.22;
        }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'launched') {
              carX += 1.55 * dt;
              if (carX > 1.08) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (phase === 'count') {
              if (down) held = true;
              timer -= dt * api.speed;
              if (timer <= 0) {
                phase = 'go';
                timer = windowT;
                api.sfx('blip');
              }
            } else if (phase === 'go') {
              if ((held && !down) || (!held && (inp.actionJustPressed || inp.pointerJustDown))) {
                phase = 'launched';
                api.addScore(210);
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
            // Midnight Rally Start Arch
            ctx.fillStyle = '#0c1222';
            ctx.fillRect(0, 0, w, h * 0.62);
            ctx.fillStyle = '#27272a';
            ctx.fillRect(0, h * 0.62, w, h * 0.38);

            // Start Gate Banner
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(w * 0.26, 86, w * 0.48, 42);
            ctx.strokeStyle = phase === 'go' ? '#4ade80' : '#facc15';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.26, 86, w * 0.48, 42);
            drawCenterText(ctx, phase === 'go' ? 'GO!! LAUNCH!!' : (phase === 'launched' ? '0-60 IN 2.8s!' : 'STAGE READY...'), w / 2, 114, 'bold 26px "Jersey 10", monospace', phase === 'go' ? '#4ade80' : '#facc15');

            // Side-profile WR Blue Rally Coupe with Gold Wheels & Exhaust Flame!
            const cx = carX * w;
            const cy = h * 0.72;
            const shake = held && phase === 'count' ? (Math.random() - 0.5) * 4 : 0;
            // Exhaust pop flame
            if ((held && phase === 'count') || phase === 'launched') {
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath();
              ctx.moveTo(cx - 38, cy + 4); ctx.lineTo(cx - 64 - (phase === 'launched' ? 26 : 0), cy + 10); ctx.lineTo(cx - 38, cy + 14);
              ctx.closePath(); ctx.fill();
            }
            // Body
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(cx - 38 + shake, cy - 10, 76, 22);
            ctx.fillRect(cx - 18 + shake, cy - 24, 38, 16);
            // Rear Wing
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(cx - 38 + shake, cy - 24, 12, 14);
            // Windows
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - 12 + shake, cy - 21, 26, 11);
            // Gold Rally Wheels!
            ctx.fillStyle = '#09090b';
            ctx.beginPath(); ctx.arc(cx - 22 + shake, cy + 14, 12, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 22 + shake, cy + 14, 12, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#eab308';
            ctx.beginPath(); ctx.arc(cx - 22 + shake, cy + 14, 7, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 22 + shake, cy + 14, 7, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, phase === 'go' ? 'RELEASE NOW!!' : 'HOLD REVS FOR GO!', phase === 'go' ? '#4ade80' : '#60a5fa');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. PIT LUGNUT
       ---------------------------------------------------------------------- */
    {
      id: 'p17-pit-lugnut',
      title: 'PIT LUGNUT',
      desc: 'Zip all 4 lugnuts onto your gold rally rim in record time—tap each flashing bolt before service ends!',
      command: 'TORQUE BOLTS!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'MASH SPACE / TAP TO TORQUE ALL 4 GOLD WHEEL BOLTS!',
      create(api) {
        let boltsDone = 0;
        let torque = 0;
        let doneT = 0;

        return {
          update(dt, inp) {
            if (doneT > 0) {
              doneT -= dt;
              if (doneT <= 0) {
                boltsDone = 0; torque = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              torque += (api.mode === 'turbo' ? 34 : 50);
              api.addScore(30);
              api.sfx('blip');
              if (torque >= 100) {
                torque = 0;
                boltsDone++;
                api.addScore(60);
                api.sfx('score');
                api.shake();
                if (boltsDone >= 4) {
                  doneT = 0.68;
                  api.addScore(150);
                  api.sfx('win');
                }
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.54;
            const r = 74;

            // Rubber Rally Tire + Gold Alloy Rim!
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.arc(cx, cy, r + 20, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ca8a04';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(cx, cy, r - 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();

            // 4 Lugnut Bolts around hub
            const offsets = [[0, -38], [38, 0], [0, 38], [-38, 0]];
            offsets.forEach(([ox, oy], i) => {
              const bx = cx + ox;
              const by = cy + oy;
              const done = i < boltsDone;
              const cur = i === boltsDone;
              ctx.fillStyle = done ? '#22c55e' : (cur ? '#ef4444' : '#475569');
              ctx.beginPath(); ctx.arc(bx, by, cur ? 14 : 11, 0, Math.PI * 2); ctx.fill();
              if (cur) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.stroke();
              }
              drawCenterText(ctx, done ? '✓' : String(i + 1), bx, by + 5, 'bold 11px "Silkscreen", monospace', '#ffffff');
            });

            if (doneT > 0) {
              drawCenterText(ctx, 'PIT COMPLETE!!', cx, 118, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, `LUGNUTS ${boltsDone}/4`, '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. CREST JUMP
       ---------------------------------------------------------------------- */
    {
      id: 'p17-crest-jump',
      title: 'CREST JUMP',
      desc: 'You just sent it 120 feet over a rally crest—pitch the nose level with A/D for a clean 4-wheel landing!',
      command: 'LEVEL LANDING!',
      mobileControl: 'tap-zones',
      controlsHint: 'HOLD A / D (OR LEFT / RIGHT) TO LEVEL CAR BEFORE TOUCHDOWN',
      create(api) {
        let alt = 1.0; // 1.0 = high air -> 0 = touchdown
        let pitch = (api.rng() > 0.5 ? 1 : -1) * (0.58 + api.rng() * 0.28);
        let landT = 0;
        let dead = false;

        function resetJump() {
          alt = 1.0;
          pitch = (api.rng() > 0.5 ? 1 : -1) * (0.55 + api.rng() * 0.3);
          landT = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (landT > 0) {
              landT -= dt;
              if (landT <= 0) {
                if (api.isDocket) api.win();
                else resetJump();
              }
              return;
            }

            if (inp.left) pitch -= 1.65 * dt;
            if (inp.right) pitch += 1.65 * dt;
            pitch = clamp(pitch, -1.2, 1.2);

            alt -= (0.44 * api.speed) * dt;
            if (alt <= 0) {
              alt = 0;
              if (Math.abs(pitch) <= (api.mode === 'turbo' ? 0.22 : 0.3)) {
                landT = 0.72;
                api.addScore(210);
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
            ctx.fillStyle = '#0c1a38';
            ctx.fillRect(0, 0, w, h);

            // Flat gravel landing runway at bottom
            const groundY = h - 82;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(0, groundY, w, h - groundY);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(w * 0.25, groundY, w * 0.5, 5);

            // Airborne WR Blue Rally Coupe pitching mid-air!
            const cx = w / 2;
            const cy = 114 + (1 - alt) * (groundY - 134);
            const level = Math.abs(pitch) <= 0.28;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(pitch);
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(-36, -12, 72, 20);
            ctx.fillRect(-16, -24, 34, 14);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-10, -21, 24, 10);
            ctx.fillStyle = '#eab308';
            ctx.beginPath(); ctx.arc(-22, 10, 10, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(22, 10, 10, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Horizon level indicator bar
            ctx.strokeStyle = level ? '#4ade80' : '#ef4444';
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cx - 58, cy); ctx.lineTo(cx + 58, cy); ctx.stroke();
            ctx.setLineDash([]);

            if (landT > 0) {
              drawCenterText(ctx, 'STUCK IT!!', cx, 118, 'bold 42px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, level ? 'LEVEL! HOLD STEADY!' : 'LEVEL OUT WITH A / D!', level ? '#4ade80' : '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. NIGHT HEADLIGHTS
       ---------------------------------------------------------------------- */
    {
      id: 'p17-night-beams',
      title: 'NIGHT HEADLIGHTS',
      desc: 'Tear down a pitch-black midnight touge—obstacles only glow inside your xenon beams, so react fast!',
      command: 'DODGE IN DARK!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO DODGE TRAFFIC CONES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let cones = [];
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
              spawnT = 0.66 / api.speed;
              const open = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== open) cones.push({ lane: l, y: 54, counted: l === (open + 1) % 3 });
              }
            }

            const carY = h - 88;
            for (let i = cones.length - 1; i >= 0; i--) {
              const c = cones[i];
              c.y += 235 * api.speed * dt;
              if (c.lane === lane && Math.abs(c.y - carY) < 24) {
                dead = true; api.shake(); api.sfx('slam'); api.lose(); return;
              }
              if (c.counted && c.y > carY + 26) {
                c.counted = false;
                dodged++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && dodged >= goal) api.win();
              }
              if (c.y > h) cones.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Pitch-black midnight mountain pass
            ctx.fillStyle = '#04060c';
            ctx.fillRect(0, 0, w, h);

            const rx = w * 0.14;
            const rw = w * 0.72;
            const lw = rw / 3;
            const carX = rx + lane * lw + lw / 2;
            const carY = h - 88;

            // Xenon Headlight Cone illuminating road ahead
            const grad = ctx.createLinearGradient(carX, carY - 20, carX, 64);
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
            grad.addColorStop(1, 'rgba(254, 240, 138, 0.04)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(carX - 18, carY - 22);
            ctx.lineTo(carX - 115, 64);
            ctx.lineTo(carX + 115, 64);
            ctx.lineTo(carX + 18, carY - 22);
            ctx.closePath(); ctx.fill();

            // Reflective Traffic Cones (brighter as they enter headlights!)
            cones.forEach((c) => {
              const cx = rx + c.lane * lw + lw / 2;
              const vis = clamp((c.y - 60) / 140, 0.18, 1);
              ctx.globalAlpha = vis;
              ctx.fillStyle = '#f97316';
              ctx.beginPath();
              ctx.moveTo(cx, c.y - 16); ctx.lineTo(cx - 14, c.y + 12); ctx.lineTo(cx + 14, c.y + 12);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(cx - 7, c.y - 2, 14, 5);
              ctx.globalAlpha = 1;
            });

            drawRallyCarTop(ctx, carX, carY, 0, 0.95);
            drawGoalBadge(ctx, w, api.isDocket ? `PASSES ${dodged}/${goal}` : 'HIGH BEAMS ON!', '#fef08a');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. HEEL-TOE SHIFT
       ---------------------------------------------------------------------- */
    {
      id: 'p17-heel-toe',
      title: 'HEEL-TOE SHIFT',
      desc: 'Execute a silky 3-step rally corner downshift (BRAKE -> BLIP -> GEAR) in exact order!',
      command: 'HEEL-TOE IT!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A (BRAKE) -> SPACE (BLIP) -> D (DOWNSHIFT)',
      create(api) {
        const steps = [
          { lbl: 'BRAKE', key: '[A]', col: '#ef4444' },
          { lbl: 'BLIP', key: '[SPACE]', col: '#facc15' },
          { lbl: 'SHIFT', key: '[D]', col: '#2563eb' }
        ];
        let cur = 0;
        let rounds = 0;
        let dead = false;
        const goal = api.mode === 'turbo' ? 2 : 1;

        return {
          update(dt, inp) {
            if (dead) return;
            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === cur) {
                cur++;
                api.addScore(75);
                api.sfx('blip');
                if (cur >= 3) {
                  cur = 0;
                  rounds++;
                  api.addScore(140);
                  api.sfx('win');
                  api.shake();
                  if (api.isDocket && rounds >= goal) api.win();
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
            ctx.fillStyle = '#0c101b';
            ctx.fillRect(0, 0, w, h);

            // Rally Cockpit Gear Indicator
            ctx.fillStyle = '#18181b';
            ctx.fillRect(w / 2 - 58, 86, 116, 78);
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 3;
            ctx.strokeRect(w / 2 - 58, 86, 116, 78);
            drawCenterText(ctx, `GEAR ${4 - cur}`, w / 2, 140, 'bold 40px "Jersey 10", monospace', '#60a5fa');

            // 3 Aluminum Rally Pedals
            const pw = (w - 48) / 3;
            steps.forEach((s, i) => {
              const px = 14 + i * (pw + 10);
              const py = h - 144;
              const done = i < cur;
              const active = i === cur;
              ctx.fillStyle = done ? '#22c55e' : (active ? s.col : '#334155');
              ctx.fillRect(px, py, pw, 72);
              if (active) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, 72); }
              drawCenterText(ctx, done ? 'DONE' : s.lbl, px + pw / 2, py + 32, 'bold 20px "Jersey 10", monospace', '#ffffff');
              drawCenterText(ctx, s.key, px + pw / 2, py + 56, 'bold 9px "Silkscreen", monospace', '#fef08a');
            });

            drawGoalBadge(ctx, w, `STEP ${cur + 1}/3 (${rounds}/${goal})`, '#60a5fa');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. RADAR BRAKE
       ---------------------------------------------------------------------- */
    {
      id: 'p17-radar-brake',
      title: 'RADAR BRAKE',
      desc: 'Hold gas to blast down the straightaway, then release early enough to drop below 55 MPH at the radar!',
      command: 'BEAT RADAR!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO ACCELERATE • RELEASE TO BRAKE BEFORE TRAP',
      create(api) {
        let carX = 0.1;
        let mph = 30;
        let passedT = 0;
        let dead = false;

        function reset() { carX = 0.1; mph = 30; passedT = 0; }

        return {
          update(dt, inp) {
            if (dead) return;
            if (passedT > 0) {
              passedT -= dt;
              if (passedT <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            const gas = inp.action || inp.pointerDown;
            if (gas) mph = Math.min(130, mph + 92 * api.speed * dt);
            else mph = Math.max(25, mph - 108 * api.speed * dt);

            carX += (0.14 + (mph / 130) * 0.42) * api.speed * dt;
            if (gas) api.addScore(Math.ceil(mph * dt));

            if (carX >= 0.78) {
              if (mph <= 55) {
                passedT = 0.72;
                api.addScore(180);
                api.sfx('win');
              } else {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const roadY = h * 0.64;
            ctx.fillStyle = '#27272a';
            ctx.fillRect(0, roadY - 22, w, 58);

            // Speed Trap Line & Sign at right
            const trapX = w * 0.78;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(trapX, roadY - 22, 6, 58);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(trapX - 24, roadY - 82, 52, 46);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.strokeRect(trapX - 24, roadY - 82, 52, 46);
            drawCenterText(ctx, 'LIMIT', trapX + 2, roadY - 64, 'bold 8px "Silkscreen", monospace', '#0f172a');
            drawCenterText(ctx, '55', trapX + 2, roadY - 40, 'bold 26px "Jersey 10", monospace', '#0f172a');

            // WR Blue Coupe speeding right
            const cx = carX * w;
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(cx - 26, roadY - 12, 52, 18);
            ctx.fillStyle = '#eab308';
            ctx.beginPath(); ctx.arc(cx - 14, roadY + 8, 8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 14, roadY + 8, 8, 0, Math.PI * 2); ctx.fill();

            // Big Speedometer Readout
            const safe = mph <= 55;
            drawCenterText(ctx, `${Math.round(mph)} MPH`, w / 2, 134, 'bold 48px "Jersey 10", monospace', safe ? '#4ade80' : '#ef4444');
            drawGoalBadge(ctx, w, passedT > 0 ? 'CLEAN PASS!!' : 'DROP TO 55 AT LINE!', safe ? '#4ade80' : '#ef4444');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. DONUT RING
       ---------------------------------------------------------------------- */
    {
      id: 'p17-donut-ring',
      title: 'DONUT RING',
      desc: 'Hold throttle to whip your WR Blue coupe in a tight smoky donut—release to drift wide and tag every gold cone!',
      command: 'BURN RUBBER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO TIGHTEN RADIUS • RELEASE TO GO WIDE',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let angle = 0;
        let radius = 0.24; // 0.16..0.34
        let cones = [
          { a: 1.4, r: 0.28, hit: false },
          { a: 3.1, r: 0.18, hit: false },
          { a: 4.8, r: 0.29, hit: false },
          { a: 0.4, r: 0.19, hit: false }
        ];
        let hits = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            const tight = inp.action || inp.pointerDown;
            const targetR = tight ? 0.17 : 0.30;
            radius += (targetR - radius) * 7.5 * dt;
            angle = (angle + 2.35 * api.speed * dt) % (Math.PI * 2);

            cones.forEach((c) => {
              if (c.hit) return;
              const ad = Math.min(Math.abs(angle - c.a), Math.PI * 2 - Math.abs(angle - c.a));
              if (ad < 0.25 && Math.abs(radius - c.r) < 0.065) {
                c.hit = true;
                hits++;
                api.addScore(110);
                api.sfx('score');
                if (api.isDocket && hits >= goal) api.win();
              }
            });

            if (cones.every((c) => c.hit)) {
              cones.forEach((c) => { c.hit = false; });
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#18181b';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.54;
            const dim = Math.min(w, h);

            // Inner & outer tire skid rings
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, dim * 0.17, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, dim * 0.30, 0, Math.PI * 2); ctx.stroke();

            // Center Pylon
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();

            // Gold Donut Checkpoints
            cones.forEach((c) => {
              if (c.hit) return;
              const gx = cx + Math.cos(c.a) * (dim * c.r);
              const gy = cy + Math.sin(c.a) * (dim * c.r);
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.arc(gx, gy, 11, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, '★', gx, gy + 5, 'bold 12px monospace', '#0f172a');
            });

            // Whipping WR Blue Coupe!
            const carX = cx + Math.cos(angle) * (dim * radius);
            const carY = cy + Math.sin(angle) * (dim * radius);
            drawRallyCarTop(ctx, carX, carY, angle + Math.PI / 2 + 0.52, 0.85);

            drawGoalBadge(ctx, w, api.isDocket ? `STARS ${hits}/${goal}` : 'HOLD = INNER • RELEASE = OUTER', '#facc15');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-17',
    num: 'P17',
    name: 'Blue Rally Drift Night',
    accent: '#2563eb',
    games: GAMES
  });
})();
