/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 20: WINTER & EXTREME SPORTS (10 GAMES)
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
    ctx.fillStyle = 'rgba(10, 18, 28, 0.86)';
    ctx.fillRect(w / 2 - 90, 52, 180, 22);
    ctx.strokeStyle = color || '#67e8f9';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 90, 52, 180, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#67e8f9';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. HALFPIPE 1080
       ---------------------------------------------------------------------- */
    {
      id: 'p20-halfpipe-grab',
      title: 'HALFPIPE 1080',
      desc: 'Hold mid-air above the snowy superpipe to spin a massive 1080° grab—release before hitting the deck to stomp it!',
      command: 'STOMP 1080°!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN IN AIR TO SPIN • RELEASE BEFORE LANDING!',
      create(api) {
        let t = 0; // 0..1 airtime arc
        let spinDeg = 0;
        let landedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (landedT > 0) {
              landedT -= dt;
              if (landedT <= 0) {
                t = 0; spinDeg = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            const grabbing = inp.action || inp.pointerDown;
            t += (0.52 * api.speed) * dt;
            if (grabbing) {
              spinDeg += 640 * api.speed * dt;
              api.addScore(Math.ceil(120 * dt));
            }

            if (t >= 1) {
              if (!grabbing && spinDeg >= 360) {
                landedT = 0.72;
                api.addScore(200);
                api.sfx('win');
                api.shake();
              } else {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            // Crisp alpine sunset sky
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#0c4a6e');
            grad.addColorStop(1, '#38bdf8');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Curved White Snow Halfpipe Deck
            const lipY = h - 98;
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, lipY, w, h - lipY);
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(0, lipY, w, 8);

            // Spinning Snowboarder arcing through sky!
            const bx = w * 0.24 + (w * 0.52) * clamp(t, 0, 1);
            const by = lipY - 18 - Math.sin(clamp(t, 0, 1) * Math.PI) * 140;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate((spinDeg * Math.PI) / 180);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(-26, 8, 52, 8); // Snowboard
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-10, -16, 20, 24);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-8, -26, 16, 12); // Beanie/goggles
            ctx.restore();

            const degLabel = Math.floor(spinDeg / 180) * 180;
            drawCenterText(ctx, `${degLabel}°`, w / 2, 124, 'bold 44px "Jersey 10", monospace', degLabel >= 360 ? '#fef08a' : '#ffffff');

            if (landedT > 0) {
              drawCenterText(ctx, 'STOMPED!!', w / 2, 164, 'bold 38px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, t > 0.78 ? 'RELEASE TO LAND NOW!!' : 'HOLD TO SPIN — RELEASE LATE!', t > 0.78 ? '#facc15' : '#67e8f9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. POWDER SLALOM
       ---------------------------------------------------------------------- */
    {
      id: 'p20-slalom-carve',
      title: 'POWDER SLALOM',
      desc: 'Carve crisp downhill turns through red and blue Olympic slalom flag gates on fresh mountain powder!',
      command: 'CARVE GATES!',
      mobileControl: 'horiz-drag',
      controlsHint: 'A/D OR DRAG TO CARVE THROUGH EVERY SKI GATE',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let sx = 0.5;
        let gates = [{ x: 0.34, y: 80, red: true, cleared: false }];
        let spawnT = 0.85;
        let cleared = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.left) sx -= 0.94 * dt;
            if (inp.right) sx += 0.94 * dt;
            if (inp.dragDeltaX) sx += inp.dragDeltaX / Math.max(190, w);
            sx = clamp(sx, 0.1, 0.9);

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.92 / api.speed;
              const isRed = gates.length % 2 === 0;
              gates.push({ x: isRed ? (0.24 + api.rng() * 0.22) : (0.54 + api.rng() * 0.22), y: 54, red: isRed, cleared: false });
            }

            const skierY = h - 88;
            for (let i = gates.length - 1; i >= 0; i--) {
              const g = gates[i];
              g.y += 205 * api.speed * dt;
              if (!g.cleared && g.y >= skierY - 12) {
                g.cleared = true;
                if (Math.abs(g.x - sx) <= 0.15) {
                  cleared++;
                  api.addScore(120);
                  api.sfx('score');
                  if (api.isDocket && cleared >= goal) api.win();
                } else {
                  dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
                }
              }
              if (g.y > h) gates.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(0, 0, w, h);

            gates.forEach((g) => {
              const gx = g.x * w;
              const half = w * 0.15;
              const col = g.cleared ? '#22c55e' : (g.red ? '#ef4444' : '#2563eb');
              ctx.fillStyle = col;
              ctx.fillRect(gx - half - 4, g.y - 16, 8, 28);
              ctx.fillRect(gx + half - 4, g.y - 16, 8, 28);
              ctx.strokeStyle = col;
              ctx.setLineDash([5, 5]);
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.moveTo(gx - half, g.y); ctx.lineTo(gx + half, g.y); ctx.stroke();
              ctx.setLineDash([]);
            });

            // Skier + twin skis
            const x = sx * w;
            const y = h - 88;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(x - 10, y - 10, 4, 28);
            ctx.fillRect(x + 6, y - 10, 4, 28);
            api.drawAvatar(ctx, x, y + 6, 1.35, 'squint');

            drawGoalBadge(ctx, w, api.isDocket ? `GATES ${cleared}/${goal}` : 'PASS BETWEEN FLAGS!', '#0284c7');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. 50-50 RAIL GRIND (TONY HAWK BALANCE METER)
       ---------------------------------------------------------------------- */
    {
      id: 'p20-skate-grind',
      title: '50-50 RAIL GRIND',
      desc: 'Lock your skateboard trucks onto the sparking steel rail and keep the Tony Hawk balance arrow centered!',
      command: 'HOLD GRIND!',
      mobileControl: 'tap-zones',
      controlsHint: 'HOLD A / D (OR LEFT / RIGHT) TO BALANCE ON RAIL',
      create(api) {
        let tilt = (api.rng() > 0.5 ? 1 : -1) * 0.16;
        let vel = 0;
        let hold = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 2.9;

        return {
          update(dt, inp) {
            if (dead) return;
            hold += dt;
            let steer = 0;
            if (inp.left) steer -= 3.8;
            if (inp.right) steer += 3.8;

            vel += (Math.sin(tilt) * 2.75 * api.speed + Math.sin(hold * 3.8) * 0.45 + steer) * dt;
            vel *= 0.93;
            tilt += vel * dt;

            api.addScore(Math.ceil(110 * dt));
            if (Math.abs(tilt) > 0.88) {
              dead = true; api.shake(); api.sfx('slam'); api.lose(); return;
            }
            if (api.isDocket && hold >= winSec) api.win();
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, w, h);

            // Long Skatepark Handrail receding in perspective!
            const cx = w / 2;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.moveTo(cx, 118); ctx.lineTo(cx, h - 56); ctx.stroke();

            // Grinding sparks
            for (let i = 0; i < 6; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#f97316';
              ctx.fillRect(cx + (Math.random() - 0.5) * 32, h - 86 + (Math.random() - 0.5) * 14, 4, 4);
            }

            // Classic THPS Curved Balance Meter above skater!
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(cx, h * 0.46, 62, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(cx, h * 0.46, 62, Math.PI * 1.4, Math.PI * 1.6); ctx.stroke();

            const mAng = Math.PI * 1.5 + tilt * 0.42;
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(cx + Math.cos(mAng) * 62, h * 0.46 + Math.sin(mAng) * 62, 9, 0, Math.PI * 2); ctx.fill();

            // Leaning Skater + Board
            ctx.save();
            ctx.translate(cx, h - 88);
            ctx.rotate(tilt * 0.65);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(-24, -4, 48, 8);
            api.drawAvatar(ctx, 0, -4, 1.45, 'squint');
            ctx.restore();

            drawGoalBadge(ctx, w, api.isDocket ? `GRIND ${hold.toFixed(1)}/${winSec.toFixed(1)}s` : '50-50 COMBO!', '#facc15');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. BMX BACKFLIP
       ---------------------------------------------------------------------- */
    {
      id: 'p20-bmx-backflip',
      title: 'BMX BACKFLIP',
      desc: 'Hold to whip a full 360° dirt-jump BMX backflip—release right as your tires line up with the landing slope!',
      command: 'LAND BACKFLIP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO FLIP • RELEASE LEVEL TO LAND!',
      create(api) {
        let t = 0;
        let angle = 0; // degrees, want ~360 (within 300..420)
        let landedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (landedT > 0) {
              landedT -= dt;
              if (landedT <= 0) {
                t = 0; angle = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            t += (0.56 * api.speed) * dt;
            if (inp.action || inp.pointerDown) {
              angle += 410 * api.speed * dt;
            }

            if (t >= 1) {
              const mod = ((angle % 360) + 360) % 360;
              const clean = angle >= 270 && (mod <= 58 || mod >= 302);
              if (clean) {
                landedT = 0.72;
                api.addScore(210);
                api.sfx('win');
                api.shake();
              } else {
                dead = true; api.shake(); api.sfx('slam'); api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const gy = h - 78;
            // Dirt takeoff & landing ramps
            ctx.fillStyle = '#92400e';
            ctx.beginPath(); ctx.moveTo(0, gy + 16); ctx.lineTo(w * 0.28, gy - 26); ctx.lineTo(w * 0.28, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(w * 0.72, gy - 22); ctx.lineTo(w, gy + 18); ctx.lineTo(w, h); ctx.lineTo(w * 0.72, h); ctx.closePath(); ctx.fill();

            // BMX Bike flying across gap!
            const bx = w * 0.22 + (w * 0.56) * clamp(t, 0, 1);
            const by = (gy - 30) - Math.sin(clamp(t, 0, 1) * Math.PI) * 126;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate((-angle * Math.PI) / 180);
            // Wheels
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(-18, 12, 11, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(18, 12, 11, 0, Math.PI * 2); ctx.stroke();
            // Frame
            ctx.strokeStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(0, -6); ctx.lineTo(18, 12); ctx.stroke();
            // Rider helmet
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(0, -18, 9, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            const fl = Math.round(angle);
            drawCenterText(ctx, `${fl}°`, w / 2, 122, 'bold 42px "Jersey 10", monospace', fl >= 300 ? '#4ade80' : '#facc15');
            drawGoalBadge(ctx, w, landedT > 0 ? 'CLEAN BACKFLIP!!' : 'STOP AT 360° LEVEL!', '#67e8f9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. CURLING BUTTON
       ---------------------------------------------------------------------- */
    {
      id: 'p20-curling-button',
      title: 'CURLING BUTTON',
      desc: 'Hold to slide the granite curling stone down the ice sheet and stop dead inside the red Olympic bullseye!',
      command: 'HIT THE BUTTON!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO SET WEIGHT • RELEASE IN GREEN ZONE',
      create(api) {
        let charging = false;
        let power = 0;
        let stone = null;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (stone) {
              stone.y -= stone.vy * dt;
              stone.vy = Math.max(0, stone.vy - 0.65 * dt);
              if (stone.vy <= 0.01) {
                const dist = Math.abs(stone.y - 0.34);
                stone = null;
                power = 0;
                if (dist <= (api.mode === 'turbo' ? 0.085 : 0.115)) {
                  api.addScore(220);
                  api.sfx('win');
                  if (api.isDocket) api.win();
                } else {
                  dead = true; api.shake(); api.sfx('fail'); api.lose();
                }
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (down) {
              charging = true;
              power = clamp(power + 0.92 * api.speed * dt, 0, 1.06);
            } else if (charging) {
              charging = false;
              // Physics: stopping distance = vy^2 / (2 * 0.65). From y=0.82 to y=0.34 => dist=0.48 => vy ~ 0.79
              const vy = 0.32 + power * 0.68;
              stone = { y: 0.82, vy };
              api.sfx('blip');
            }
          },
          draw(ctx, w, h) {
            // Glossy Olympic Ice Sheet
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const houseY = h * 0.34;

            // Olympic Curling House Rings (Blue -> White -> Red Button!)
            ctx.fillStyle = '#2563eb';
            ctx.beginPath(); ctx.arc(cx, houseY, 58, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, houseY, 38, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.arc(cx, houseY, 18, 0, Math.PI * 2); ctx.fill();

            // Granite Curling Stone with Yellow Handle
            const sy = stone ? stone.y * h : h * 0.82;
            ctx.fillStyle = '#475569';
            ctx.beginPath(); ctx.arc(cx, sy, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(cx - 8, sy - 4, 16, 8);

            // Weight Gauge on right
            const gx = w - 38;
            const gy = 98;
            const gh = h - 180;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(gx, gy, 18, gh);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(gx + 2, gy + gh * 0.2, 14, gh * 0.24);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(gx - 2, gy + (1 - clamp(power, 0, 1)) * gh - 3, 22, 6);

            drawGoalBadge(ctx, w, 'RELEASE WEIGHT IN GREEN!', '#2563eb');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. AVALANCHE DROP
       ---------------------------------------------------------------------- */
    {
      id: 'p20-avalanche-run',
      title: 'AVALANCHE DROP',
      desc: 'Shred down the backcountry mountain face ahead of a roaring avalanche—weave past alpine pine trees!',
      command: 'OUTRUN SNOW!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO DODGE PINE TREES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let trees = [];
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
                if (l !== open) trees.push({ lane: l, y: h + 16, counted: l === (open + 1) % 3 });
              }
            }

            const boardY = h * 0.44;
            for (let i = trees.length - 1; i >= 0; i--) {
              const t = trees[i];
              t.y -= 240 * api.speed * dt;
              if (t.lane === lane && Math.abs(t.y - boardY) < 22) {
                dead = true; api.shake(); api.sfx('slam'); api.lose(); return;
              }
              if (t.counted && t.y < boardY - 24) {
                t.counted = false;
                dodged++;
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && dodged >= goal) api.win();
              }
              if (t.y < 52) trees.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#f1f5f9';
            ctx.fillRect(0, 0, w, h);

            // Roaring Wall of Avalanche Snow tumbling down from top!
            ctx.fillStyle = '#bae6fd';
            for (let x = 0; x < w + 30; x += 34) {
              const r = 24 + Math.sin(performance.now() * 0.015 + x) * 6;
              ctx.beginPath(); ctx.arc(x, 78, r, 0, Math.PI * 2); ctx.fill();
            }

            const lw = w / 3;
            // Pine Trees rushing upward as you shred downhill!
            trees.forEach((t) => {
              const tx = t.lane * lw + lw / 2;
              ctx.fillStyle = '#15803d';
              ctx.beginPath();
              ctx.moveTo(tx, t.y - 22); ctx.lineTo(tx - 18, t.y + 12); ctx.lineTo(tx + 18, t.y + 12);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#78350f';
              ctx.fillRect(tx - 4, t.y + 12, 8, 8);
            });

            // Snowboarder racing downhill
            const bx = lane * lw + lw / 2;
            const by = h * 0.44;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx - 12, by - 4, 24, 10);
            api.drawAvatar(ctx, bx, by + 4, 1.35, 'squint');

            drawGoalBadge(ctx, w, api.isDocket ? `TREES ${dodged}/${goal}` : 'DODGE ALPINE PINES!', '#0284c7');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. PIPELINE BARREL
       ---------------------------------------------------------------------- */
    {
      id: 'p20-surf-barrel',
      title: 'PIPELINE BARREL',
      desc: 'Hold to climb the glassy turquoise wave wall and release to drop in—thread the curling barrel cleanly!',
      command: 'RIDE THE TUBE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO CARVE UP • RELEASE TO DROP DOWN',
      create(api) {
        let sy = 0.52;
        let vy = 0;
        let t = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 3.0;

        function tubeCenter(time) {
          return 0.5 + Math.sin(time * 2.1) * 0.16;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            t += dt * api.speed;
            const up = inp.action || inp.pointerDown;
            vy += (up ? -1.8 : 1.75) * dt;
            vy = clamp(vy, -0.72, 0.72);
            sy += vy * dt;

            const center = tubeCenter(t);
            const halfGap = api.mode === 'turbo' ? 0.15 : 0.19;
            if (Math.abs(sy - center) > halfGap) {
              dead = true; api.shake(); api.sfx('fail'); api.lose(); return;
            }

            api.addScore(Math.ceil(105 * dt));
            if (api.isDocket && t >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Deep Pipeline Turquoise Ocean Barrel
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(0, 0, w, h);

            const halfGap = (api.mode === 'turbo' ? 0.15 : 0.19) * h;
            const surfx = w * 0.28;

            // Draw bright sunlit barrel tunnel opening!
            ctx.fillStyle = '#38bdf8';
            for (let s = 0; s < 24; s++) {
              const x = (s / 23) * w;
              const cy = tubeCenter(t + (x - surfx) * 0.004) * h;
              ctx.fillRect(x, cy - halfGap, w / 22 + 2, halfGap * 2);
              // White curling lip foam at top
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(x, cy - halfGap - 6, w / 22 + 2, 8);
              ctx.fillStyle = '#38bdf8';
            }

            // Surfer + Neon Surfboard
            const syPx = sy * h;
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.ellipse(surfx, syPx + 8, 22, 6, vy * 0.4, 0, Math.PI * 2); ctx.fill();
            api.drawAvatar(ctx, surfx, syPx + 6, 1.3, 'celebrate');

            drawGoalBadge(ctx, w, api.isDocket ? `TUBE ${t.toFixed(1)}/${winSec.toFixed(1)}s` : 'STAY INSIDE THE BARREL!', '#67e8f9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. STAIR KICKFLIP
       ---------------------------------------------------------------------- */
    {
      id: 'p20-kickflip-gap',
      title: 'STAIR KICKFLIP',
      desc: 'Pop an ollie at the top of the 12-stair set, then tap mid-air when the spinning skateboard flashes griptape-up!',
      command: 'CATCH KICKFLIP!',
      mobileControl: 'tap-anywhere',
      controlsHint: '1) TAP AT STAIR EDGE TO POP • 2) TAP MID-AIR TO CATCH!',
      create(api) {
        let phase = 'roll'; // 'roll' | 'air' | 'landed' | 'dead'
        let px = 0.12;
        let py = 0;
        let vy = 0;
        let flip = 0;
        let resetT = 0;

        function reset() { phase = 'roll'; px = 0.12; py = 0; vy = 0; flip = 0; }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'landed') {
              resetT -= dt;
              if (resetT <= 0) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            const tap = inp.actionJustPressed || inp.pointerJustDown;
            if (phase === 'roll') {
              px += 0.42 * api.speed * dt;
              if (tap) {
                if (px >= 0.24 && px <= 0.46) {
                  phase = 'air';
                  vy = 320;
                  api.sfx('jump');
                } else {
                  phase = 'dead'; api.shake(); api.sfx('fail'); api.lose();
                }
              } else if (px > 0.48) {
                phase = 'dead'; api.sfx('fail'); api.lose();
              }
            } else if (phase === 'air') {
              px += 0.36 * api.speed * dt;
              py += vy * dt;
              vy -= 540 * dt;
              flip += 480 * api.speed * dt;

              if (tap) {
                if (px >= 0.52 && px <= 0.84) {
                  phase = 'landed';
                  resetT = 0.72;
                  api.addScore(210);
                  api.sfx('slam');
                  api.shake();
                } else {
                  phase = 'dead'; api.shake(); api.sfx('fail'); api.lose();
                }
                return;
              }

              if (px > 0.88 || py < -95) {
                phase = 'dead'; api.shake(); api.sfx('fail'); api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, w, h);

            const topY = h * 0.54;
            const botY = h - 72;

            // Upper Plaza + Concrete 12-Stair Set + Lower Landing
            ctx.fillStyle = '#475569';
            ctx.fillRect(0, topY, w * 0.44, h - topY);
            for (let i = 0; i < 6; i++) {
              const sx = w * 0.44 + i * (w * 0.05);
              const sy = topY + (i + 1) * ((botY - topY) / 6);
              ctx.fillRect(sx, sy, w * 0.06, h - sy);
            }
            ctx.fillRect(w * 0.74, botY, w * 0.26, h - botY);

            // Pop Zone highlight
            ctx.fillStyle = 'rgba(103, 232, 249, 0.35)';
            ctx.fillRect(w * 0.26, topY - 6, w * 0.18, 10);

            // Skater & Flipping Deck
            const sx = px * w;
            const sy = phase === 'landed' ? botY : (topY - py);
            api.drawAvatar(ctx, sx, sy - 6, 1.4, phase === 'landed' ? 'celebrate' : 'squint');

            // Spinning Skateboard Deck
            ctx.save();
            ctx.translate(sx, sy - 4);
            ctx.scale(1, phase === 'air' ? Math.cos((flip * Math.PI) / 180) : 1);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(-18, -3, 36, 6);
            ctx.restore();

            if (phase === 'landed') {
              drawCenterText(ctx, 'BOLTS!! CLEAN!!', w / 2, 118, 'bold 40px "Jersey 10", monospace', '#4ade80');
            }
            drawGoalBadge(ctx, w, phase === 'roll' ? '1) POP AT BLUE LIP!' : '2) TAP MID-AIR TO CATCH!', '#67e8f9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. OLYMPIC SKI JUMP
       ---------------------------------------------------------------------- */
    {
      id: 'p20-ski-jump',
      title: 'OLYMPIC SKI JUMP',
      desc: 'Tuck down the icy 120-meter ramp and snap your takeoff right inside the glowing cyan launch lip!',
      command: 'LAUNCH 140M!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP RIGHT AT THE CYAN RAMP LIP!',
      create(api) {
        let phase = 'ramp'; // 'ramp' | 'fly' | 'dead'
        let px = 0.08;
        let flyT = 0;
        let distM = 0;

        function reset() { phase = 'ramp'; px = 0.08; flyT = 0; }

        return {
          update(dt, inp) {
            if (phase === 'dead') return;
            if (phase === 'fly') {
              flyT += dt * 1.6;
              if (flyT >= 1) {
                if (api.isDocket) api.win();
                else reset();
              }
              return;
            }

            px += (0.56 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (px >= 0.44 && px <= 0.62) {
                phase = 'fly';
                distM = Math.round(145 - Math.abs(px - 0.54) * 200);
                api.addScore(distM + 80);
                api.sfx('win');
                api.shake();
              } else {
                phase = 'dead'; api.shake(); api.sfx('fail'); api.lose();
              }
              return;
            }

            if (px > 0.64) {
              phase = 'dead'; api.shake(); api.sfx('fail'); api.lose();
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#0c1f38';
            ctx.fillRect(0, 0, w, h);

            // Icy Ski Jump In-Run Ramp
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(0, 114);
            ctx.quadraticCurveTo(w * 0.34, h * 0.64, w * 0.58, h * 0.56);
            ctx.stroke();

            // Glowing Cyan Takeoff Sweet-Spot Zone
            ctx.fillStyle = 'rgba(103, 232, 249, 0.35)';
            ctx.fillRect(w * 0.44, h * 0.46, w * 0.18, 44);
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(w * 0.44, h * 0.46, w * 0.18, 44);

            // Skier position along curve or soaring V-style!
            let sx, sy;
            if (phase === 'ramp') {
              const u = clamp(px / 0.58, 0, 1);
              sx = px * w;
              sy = 114 * (1 - u) * (1 - u) + 2 * (1 - u) * u * (h * 0.64) + u * u * (h * 0.56);
            } else {
              sx = w * 0.56 + flyT * w * 0.38;
              sy = h * 0.54 - Math.sin(flyT * Math.PI) * 76 + flyT * 42;
            }
            api.drawAvatar(ctx, sx, sy - 6, 1.35, phase === 'fly' ? 'celebrate' : 'squint');

            if (phase === 'fly') {
              drawCenterText(ctx, `${distM} METERS!!`, w / 2, 118, 'bold 42px "Jersey 10", monospace', '#facc15');
            }
            drawGoalBadge(ctx, w, 'JUMP AT CYAN LIP!', '#67e8f9');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. ONE-TIMER SLAPSHOT (ICE HOCKEY)
       ---------------------------------------------------------------------- */
    {
      id: 'p20-hockey-slap',
      title: 'ONE-TIMER SLAPSHOT',
      desc: 'Wait for the crisp cross-ice saucer pass to enter your glowing circle and rip a bar-down slapshot!',
      command: 'ONE-TIMER!!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN PUCK ENTERS CYAN SLOT CIRCLE',
      create(api) {
        let puckX = 0.08;
        let shot = null;
        let dead = false;

        function resetPass() { puckX = 0.08; shot = null; }

        return {
          update(dt, inp) {
            if (dead) return;
            if (shot) {
              shot.t += dt * 2.8;
              if (shot.t >= 1) {
                if (api.isDocket) api.win();
                else resetPass();
              }
              return;
            }

            puckX += (0.68 * api.speed) * dt;
            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (puckX >= 0.52 && puckX <= 0.74) {
                shot = { t: 0, sx: puckX };
                api.addScore(220);
                api.sfx('slam');
                api.shake();
              } else {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
              return;
            }

            if (puckX > 0.78) {
              dead = true; api.shake(); api.sfx('fail'); api.lose();
            }
          },
          draw(ctx, w, h) {
            // Crisp Hockey Rink Ice Surface
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(0, 0, w, h);

            // Red Goal Line & Blue Crease
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(0, 124, w, 4);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.beginPath(); ctx.arc(w / 2, 124, 34, 0, Math.PI); ctx.fill();

            // Hockey Net
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 5;
            ctx.strokeRect(w / 2 - 42, 82, 84, 42);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
            ctx.fillRect(w / 2 - 42, 82, 84, 42);

            // Flashing Red Goal Light on score!
            if (shot && shot.t > 0.4) {
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.arc(w / 2, 72, 10, 0, Math.PI * 2); ctx.fill();
              drawCenterText(ctx, 'GOAL!! BAR DOWN!!', w / 2, 168, 'bold 38px "Jersey 10", monospace', '#dc2626');
            }

            // One-Timer Sweet-Spot Slot Circle
            const slotX = w * 0.63;
            const slotY = h - 98;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(slotX, slotY, 26, 0, Math.PI * 2); ctx.stroke();

            // Your Skater winding up at right slot!
            api.drawAvatar(ctx, slotX + 26, slotY + 14, 1.45, shot ? 'celebrate' : 'squint');

            // Black Vulcanized Hockey Puck
            const px = shot ? (shot.sx * w + (w / 2 - shot.sx * w) * shot.t) : (puckX * w);
            const py = shot ? (slotY + (104 - slotY) * shot.t) : slotY;
            ctx.fillStyle = '#09090b';
            ctx.beginPath(); ctx.ellipse(px, py, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

            drawGoalBadge(ctx, w, 'RIP PUCK IN BLUE RING!', '#0284c7');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-20',
    num: 'P20',
    name: 'Winter & Extreme Sports',
    accent: '#67e8f9',
    games: GAMES
  });
})();
