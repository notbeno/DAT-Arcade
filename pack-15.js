/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PACK 15: FAST-FOOD & KITCHEN RUSH (10 GAMES)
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
    ctx.strokeStyle = color || '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 - 88, 52, 176, 22);
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillStyle = color || '#fbbf24';
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 67);
    ctx.restore();
  }

  const GAMES = [
    /* ----------------------------------------------------------------------
       1. PIZZA DOUGH TOSS
       ---------------------------------------------------------------------- */
    {
      id: 'p15-pizza-toss',
      title: 'PIZZA DOUGH TOSS',
      desc: 'Launch the spinning pizza dough and slap it right inside the glowing green catch band to stretch the crust!',
      command: 'TOSS DOUGH!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN FALLING DOUGH HITS GREEN BAND',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let y = 0.25;
        let vy = 0.1;
        let spin = 0;
        let size = 34;
        let tosses = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            vy += 1.45 * api.speed * dt;
            y += vy * dt;
            spin += 7 * dt;

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (y >= 0.56 && y <= 0.82 && vy > 0) {
                vy = -0.96 * Math.min(1.3, api.speed);
                tosses++;
                size = Math.min(54, size + 6);
                api.addScore(110);
                api.sfx('jump');
                if (api.isDocket && tosses >= goal) api.win();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
                return;
              }
            }

            if (y > 0.88) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
            }
          },
          draw(ctx, w, h) {
            // Brick pizza oven backdrop
            ctx.fillStyle = '#291512';
            ctx.fillRect(0, 0, w, h);

            // Red & white pizzeria checkered counter
            const counterY = h - 72;
            for (let x = 0; x < w; x += 24) {
              ctx.fillStyle = (Math.floor(x / 24) % 2 === 0) ? '#dc2626' : '#f8fafc';
              ctx.fillRect(x, counterY, 24, 24);
            }

            // Green sweet-spot toss band
            ctx.fillStyle = 'rgba(34, 197, 94, 0.24)';
            ctx.fillRect(w * 0.18, h * 0.56, w * 0.64, h * 0.24);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.strokeRect(w * 0.18, h * 0.56, w * 0.64, h * 0.24);

            // Chef avatar below
            api.drawAvatar(ctx, w / 2, counterY + 6, 1.45, vy < 0 ? 'celebrate' : 'squint');

            // Spinning golden dough disc
            const dx = w / 2;
            const dy = y * h;
            ctx.save();
            ctx.translate(dx, dy);
            ctx.scale(1, 0.42 + Math.abs(Math.sin(spin)) * 0.18);
            ctx.fillStyle = '#fde68a';
            ctx.beginPath(); ctx.arc(0, 0, size, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 5;
            ctx.stroke();
            ctx.restore();

            drawGoalBadge(ctx, w, api.isDocket ? `TOSSES ${tosses}/${goal}` : 'SLAP IN GREEN BAND!', '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       2. CRUNCHWRAP FOLD
       ---------------------------------------------------------------------- */
    {
      id: 'p15-crunchwrap-fold',
      title: 'CRUNCHWRAP FOLD',
      desc: 'Fold the hexagonal tortilla flaps in exact order ([A] -> [SPACE] -> [D]) before pressing it on the grill!',
      command: 'FOLD IT UP!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'PRESS A -> SPACE -> D (OR TAP LEFT -> MID -> RIGHT FLAP)',
      create(api) {
        let step = 0; // 0, 1, 2
        let foldedT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (foldedT > 0) {
              foldedT -= dt;
              if (foldedT <= 0) {
                step = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === step) {
                step++;
                api.addScore(80);
                api.sfx('blip');
                if (step >= 3) {
                  foldedT = 0.72;
                  api.addScore(150);
                  api.sfx('win');
                  api.shake();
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
            // Late-night drive-thru prep steel table
            ctx.fillStyle = '#1e1b2e';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.48;

            // Toasted Hexagonal Crunchwrap
            ctx.fillStyle = foldedT > 0 ? '#d97706' : '#fef3c7';
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const ang = (i * Math.PI) / 3;
              const rx = cx + Math.cos(ang) * 66;
              const ry = cy + Math.sin(ang) * 58;
              if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.stroke();

            // Inner fillings (disappear as flaps fold in!)
            if (step < 3) {
              ctx.fillStyle = '#991b1b';
              ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#facc15';
              ctx.fillRect(cx - 22, cy - 10, 44, 18); // Nacho cheese
              ctx.fillStyle = '#22c55e';
              ctx.fillRect(cx - 18, cy + 4, 36, 8); // Lettuce
            }

            // Folded flap triangles
            if (step >= 1) { ctx.fillStyle = '#fde68a'; ctx.fillRect(cx - 56, cy - 26, 44, 52); }
            if (step >= 2) { ctx.fillStyle = '#fcd34d'; ctx.fillRect(cx - 24, cy - 48, 48, 46); }
            if (step >= 3) {
              ctx.fillStyle = '#d97706';
              ctx.fillRect(cx + 8, cy - 26, 48, 52);
              // Grill marks!
              ctx.fillStyle = '#78350f';
              for (let g = -34; g <= 34; g += 16) ctx.fillRect(cx - 42, cy + g, 84, 4);
              drawCenterText(ctx, 'GRILLED!!', cx, cy + 8, 'bold 34px "Jersey 10", monospace', '#ffffff');
            }

            // 3 Fold Buttons
            const labels = ['1) LEFT [A]', '2) TOP [SPACE]', '3) RIGHT [D]'];
            const bw = (w - 44) / 3;
            labels.forEach((lbl, i) => {
              const bx = 12 + i * (bw + 10);
              const by = h - 118;
              ctx.fillStyle = i < step ? '#22c55e' : (i === step ? '#fbbf24' : '#334155');
              ctx.fillRect(bx, by, bw, 46);
              drawCenterText(ctx, i < step ? 'FOLDED' : lbl, bx + bw / 2, by + 28, 'bold 9px "Silkscreen", monospace', i <= step ? '#0f172a' : '#cbd5e1');
            });

            drawGoalBadge(ctx, w, `FOLD FLAP ${Math.min(3, step + 1)}/3`, '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       3. BAGEL SCHMEAR
       ---------------------------------------------------------------------- */
    {
      id: 'p15-bagel-schmear',
      title: 'BAGEL SCHMEAR',
      desc: 'Swipe your spreading knife back and forth to coat the toasted garlic-salt bagel in thick scallion cream cheese!',
      command: 'SCHMEAR IT!',
      mobileControl: 'horiz-drag',
      controlsHint: 'ALTERNATE A / D OR SWIPE BACK & FORTH TO SPREAD!',
      create(api) {
        let coverage = 0; // 0..100
        let knifeX = 0.5;
        let lastDir = 0;
        let doneT = 0;

        return {
          update(dt, inp, w) {
            if (doneT > 0) {
              doneT -= dt;
              if (doneT <= 0) {
                if (api.isDocket) api.win();
                else coverage = 0;
              }
              return;
            }

            let moved = 0;
            if (inp.left) { knifeX = clamp(knifeX - 1.4 * dt, 0.2, 0.8); if (lastDir !== -1) { moved += 9; lastDir = -1; } moved += 22 * dt; }
            if (inp.right) { knifeX = clamp(knifeX + 1.4 * dt, 0.2, 0.8); if (lastDir !== 1) { moved += 9; lastDir = 1; } moved += 22 * dt; }
            if (inp.dragDeltaX) {
              knifeX = clamp(knifeX + inp.dragDeltaX / Math.max(180, w), 0.2, 0.8);
              moved += Math.abs(inp.dragDeltaX) * 0.45;
            }
            if (inp.actionJustPressed) {
              knifeX = knifeX < 0.5 ? 0.72 : 0.28;
              moved += 11;
            }

            if (moved > 0) {
              coverage = Math.min(100, coverage + moved * (api.mode === 'turbo' ? 0.88 : 1.05));
              api.addScore(Math.ceil(moved * 2));
              if (Math.random() < 0.25) api.sfx('blip');
              if (coverage >= 100) {
                doneT = 0.72;
                api.addScore(180);
                api.sfx('win');
              }
            }
          },
          draw(ctx, w, h) {
            // Warm bakery butcher-paper backdrop
            ctx.fillStyle = '#3b2416';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.52;

            // Toasted Rosemary Garlic Bagel
            ctx.fillStyle = '#b45309';
            ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill();

            // Thick Scallion Cream Cheese spreading across arc!
            if (coverage > 0) {
              ctx.strokeStyle = '#f8fafc';
              ctx.lineWidth = 34;
              ctx.beginPath();
              ctx.arc(cx, cy, 42, -Math.PI / 2, -Math.PI / 2 + (coverage / 100) * Math.PI * 2);
              ctx.stroke();

              // Little green scallion specks
              ctx.fillStyle = '#22c55e';
              const specks = Math.floor(coverage / 8);
              for (let i = 0; i < specks; i++) {
                const ang = -Math.PI / 2 + (i / 12) * Math.PI * 2;
                ctx.fillRect(cx + Math.cos(ang) * 42 - 3, cy + Math.sin(ang) * 42 - 2, 6, 4);
              }
            }

            // Bagel Center Hole
            ctx.fillStyle = '#3b2416';
            ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();

            // Silver Spreading Knife
            const kx = knifeX * w;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(kx - 8, cy - 58, 16, 54);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(kx - 6, cy - 4, 12, 34);

            drawGoalBadge(ctx, w, doneT > 0 ? 'ORDER UP!!' : `SCHMEAR: ${Math.floor(coverage)}%`, '#f8fafc');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       4. EXPO TRAY DASH
       ---------------------------------------------------------------------- */
    {
      id: 'p15-expo-tray',
      title: 'EXPO TRAY DASH',
      desc: 'Rush a stacked harbor-tavern expo tray of burgers & drinks to Table 12 without tipping it!',
      command: 'BALANCE TRAY!',
      mobileControl: 'tap-zones',
      controlsHint: 'HOLD A / D (OR LEFT / RIGHT) TO KEEP TRAY LEVEL',
      create(api) {
        let tilt = (api.rng() > 0.5 ? 1 : -1) * 0.14;
        let vel = 0;
        let hold = 0;
        let dead = false;
        const winSec = api.mode === 'turbo' ? 2.5 : 2.9;

        return {
          update(dt, inp) {
            if (dead) return;
            hold += dt;
            let steer = 0;
            if (inp.left) steer -= 3.7;
            if (inp.right) steer += 3.7;

            vel += (Math.sin(tilt) * 2.55 * api.speed + Math.sin(hold * 3.3) * 0.45 + steer) * dt;
            vel *= 0.93;
            tilt += vel * dt;

            api.addScore(Math.ceil(90 * dt));
            if (Math.abs(tilt) > 0.85) {
              dead = true;
              api.shake();
              api.sfx('slam');
              api.lose();
              return;
            }
            if (api.isDocket && hold >= winSec) api.win();
          },
          draw(ctx, w, h) {
            // Warm wooden tavern dining floor
            ctx.fillStyle = '#241811';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h - 98;

            api.drawAvatar(ctx, cx, h - 54, 1.55, Math.abs(tilt) > 0.45 ? 'squint' : 'patrol');

            // Tilting black oval serving tray + sizzling pub burgers + sodas
            ctx.save();
            ctx.translate(cx, cy - 34);
            ctx.rotate(tilt);
            ctx.fillStyle = '#18181b';
            ctx.fillRect(-78, -6, 156, 12);

            // Burger plate left
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-62, -12, 46, 6);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(-56, -28, 34, 16);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-58, -20, 38, 6);

            // Tall frothy glass right
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(28, -42, 22, 36);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(28, -46, 22, 8);
            ctx.restore();

            drawGoalBadge(ctx, w, api.isDocket ? `DELIVER ${hold.toFixed(1)}/${winSec.toFixed(1)}s` : 'DON’T SPILL TABLE 12!', '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       5. DIET SODA POUR
       ---------------------------------------------------------------------- */
    {
      id: 'p15-soda-pour',
      title: 'DIET SODA POUR',
      desc: 'Hold the fountain tap to pour an ice-cold Diet Cola right up to the crisp green rim line—don’t overflow!',
      command: 'POUR TO LINE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'HOLD SPACE / SCREEN TO POUR • RELEASE INSIDE GREEN BAND',
      create(api) {
        let pouring = false;
        let fill = 0;
        let foam = 0;
        let doneT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (doneT > 0) {
              doneT -= dt;
              if (doneT <= 0) {
                fill = 0; foam = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            const down = inp.action || inp.pointerDown;
            if (down) {
              pouring = true;
              fill += 0.62 * api.speed * dt;
              foam = Math.min(0.14, foam + 0.25 * dt);
              if (fill + foam > 1.03) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            } else if (pouring) {
              pouring = false;
              const total = fill + foam * 0.5;
              if (total >= 0.72 && total <= 0.96) {
                doneT = 0.7;
                api.addScore(190);
                api.sfx('win');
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
            const cupTop = 104;
            const cupH = h - 182;

            // Soda fountain nozzle
            ctx.fillStyle = '#64748b';
            ctx.fillRect(cx - 18, 72, 36, 26);
            if (pouring) {
              ctx.fillStyle = '#451a03';
              ctx.fillRect(cx - 5, 98, 10, cupH);
            }

            // Clear Fountain Cup
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fillRect(cx - 48, cupTop, 96, cupH);

            // Rising Dark Cola + Fizz Foam
            const liquidH = clamp(fill, 0, 1) * cupH;
            const foamH = clamp(foam, 0, 0.2) * cupH;
            ctx.fillStyle = '#3b1706';
            ctx.fillRect(cx - 44, cupTop + cupH - liquidH, 88, liquidH);
            ctx.fillStyle = '#e7d5c0';
            ctx.fillRect(cx - 44, cupTop + cupH - liquidH - foamH, 88, foamH);

            // Green target fill band near rim!
            ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
            ctx.fillRect(cx - 52, cupTop + cupH * 0.04, 104, cupH * 0.24);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(cx - 52, cupTop + cupH * 0.04, 104, cupH * 0.24);

            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 48, cupTop, 96, cupH);

            drawGoalBadge(ctx, w, doneT > 0 ? 'CRISPY POUR!!' : 'STOP IN GREEN RIM!', '#4ade80');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       6. GOLDEN FRY DROP
       ---------------------------------------------------------------------- */
    {
      id: 'p15-fry-basket',
      title: 'GOLDEN FRY DROP',
      desc: 'Watch the bubbling fryer vat and yank the wire basket out the moment the fries turn golden brown!',
      command: 'PULL FRIES!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP WHEN FRIES TURN GOLDEN YELLOW',
      create(api) {
        let cook = 0; // 0..1 (0.62..0.88 = golden crispy)
        let pulledT = 0;
        let dead = false;

        return {
          update(dt, inp) {
            if (dead) return;
            if (pulledT > 0) {
              pulledT -= dt;
              if (pulledT <= 0) {
                cook = 0;
                if (api.isDocket) api.win();
              }
              return;
            }

            cook += (0.46 * api.speed) * dt;
            if (cook >= 1.02) {
              dead = true;
              api.shake();
              api.sfx('fail');
              api.lose();
              return;
            }

            if (inp.actionJustPressed || inp.pointerJustDown) {
              if (cook >= 0.62 && cook <= 0.88) {
                pulledT = 0.72;
                api.addScore(190);
                api.sfx('win');
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1f1612';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const vatY = h * 0.56;

            // Steel Deep Fryer Vat
            ctx.fillStyle = '#475569';
            ctx.fillRect(cx - 88, vatY, 176, 86);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(cx - 78, vatY + 8, 156, 68);

            // Wire Basket (lifts up on pull!)
            const by = pulledT > 0 ? vatY - 68 : vatY + 6;
            const fryCol = cook < 0.62 ? '#fef9c3' : (cook <= 0.88 ? '#facc15' : '#451a03');
            for (let i = -3; i <= 3; i++) {
              ctx.fillStyle = fryCol;
              ctx.fillRect(cx + i * 16 - 5, by - 8, 10, 46);
            }
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 64, by, 128, 48);

            // Cook Progress Bar
            const bx = w * 0.14;
            const bw = w * 0.72;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, 90, bw, 20);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(bx + bw * 0.62, 92, bw * 0.26, 16);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx + bw * 0.88, 92, bw * 0.12, 16);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + clamp(cook, 0, 1) * bw - 3, 86, 6, 28);

            drawGoalBadge(ctx, w, pulledT > 0 ? 'CRISPY GOLDEN!!' : (cook >= 0.62 ? 'GOLDEN — PULL NOW!' : 'COOKING... WAIT!'), cook >= 0.62 && cook <= 0.88 ? '#facc15' : '#94a3b8');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       7. DRIVE-THRU HANDOFF
       ---------------------------------------------------------------------- */
    {
      id: 'p15-drive-thru',
      title: 'DRIVE-THRU HANDOFF',
      desc: 'Check the car’s order ticket and press the matching combo key before the drive-thru line backs up!',
      command: 'SERVE ORDER!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'A = BURGER • SPACE = TACO • D = COFFEE (OR TAP BAG)',
      create(api) {
        const items = [
          { name: 'BURGER', col: '#f97316', key: '[A]' },
          { name: 'TACO', col: '#facc15', key: '[SPACE]' },
          { name: 'COFFEE', col: '#38bdf8', key: '[D]' }
        ];
        const goal = api.mode === 'turbo' ? 3 : 2;
        let order = Math.floor(api.rng() * 3);
        let served = 0;
        let timer = 2.5;
        let dead = false;

        function nextCar() {
          order = Math.floor(api.rng() * 3);
          timer = Math.max(1.15, (2.5 - served * 0.14) / api.speed);
        }

        return {
          update(dt, inp) {
            if (dead) return;
            if (!api.isDocket) {
              timer -= dt;
              if (timer <= 0) { dead = true; api.sfx('fail'); api.lose(); return; }
            }

            let pick = -1;
            if (inp.pointerJustDown) pick = clamp(Math.floor(inp.pointerX * 3), 0, 2);
            else if (inp.leftJustPressed) pick = 0;
            else if (inp.actionJustPressed) pick = 1;
            else if (inp.rightJustPressed) pick = 2;

            if (pick >= 0) {
              if (pick === order) {
                served++;
                api.addScore(115);
                api.sfx('score');
                if (api.isDocket && served >= goal) api.win();
                else nextCar();
              } else {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#141923';
            ctx.fillRect(0, 0, w, h);

            // Customer Car at Window + Order Speech Bubble
            const want = items[order];
            ctx.fillStyle = '#334155';
            ctx.fillRect(w * 0.14, 92, w * 0.72, 84);
            ctx.strokeStyle = want.col;
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.14, 92, w * 0.72, 84);
            drawCenterText(ctx, 'DRIVE-THRU TICKET:', w / 2, 114, 'bold 9px "Silkscreen", monospace', '#94a3b8');
            drawCenterText(ctx, want.name, w / 2, 154, 'bold 38px "Jersey 10", monospace', want.col);

            // 3 Paper Bags on Counter
            const bw = (w - 44) / 3;
            items.forEach((it, i) => {
              const bx = 12 + i * (bw + 10);
              const by = h - 134;
              ctx.fillStyle = it.col;
              ctx.fillRect(bx, by, bw, 62);
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 62);
              drawCenterText(ctx, it.name, bx + bw / 2, by + 28, 'bold 18px "Jersey 10", monospace', '#0f172a');
              drawCenterText(ctx, it.key, bx + bw / 2, by + 50, 'bold 9px "Silkscreen", monospace', '#0f172a');
            });

            drawGoalBadge(ctx, w, api.isDocket ? `CARS ${served}/${goal}` : 'HAND OUT RIGHT BAG!', '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       8. FLAT-TOP FLIP
       ---------------------------------------------------------------------- */
    {
      id: 'p15-burger-flip',
      title: 'FLAT-TOP FLIP',
      desc: 'Flip both sizzling smash-burgers right as their bottom sear bars hit brown—never serve raw or burnt!',
      command: 'FLIP PATTIES!',
      mobileControl: 'tap-zones',
      controlsHint: 'PRESS [A] FOR LEFT PATTY • [D] FOR RIGHT PATTY WHEN READY',
      create(api) {
        const patties = [
          { cook: 0.15, rate: 0.44 * api.speed, flipped: false },
          { cook: 0.0, rate: 0.36 * api.speed, flipped: false }
        ];
        let doneCount = 0;
        let dead = false;

        function resetGrill() {
          patties[0] = { cook: 0.1, rate: 0.48 * api.speed, flipped: false };
          patties[1] = { cook: 0.0, rate: 0.38 * api.speed, flipped: false };
          doneCount = 0;
        }

        return {
          update(dt, inp) {
            if (dead) return;
            patties.forEach((p) => {
              if (!p.flipped) p.cook += p.rate * dt;
              if (!p.flipped && p.cook >= 1.04) {
                dead = true; api.shake(); api.sfx('fail'); api.lose();
              }
            });
            if (dead) return;

            let pick = -1;
            if (inp.leftJustPressed) pick = 0;
            else if (inp.rightJustPressed) pick = 1;

            if (pick >= 0) {
              const p = patties[pick];
              if (!p.flipped && p.cook >= 0.58 && p.cook <= 0.94) {
                p.flipped = true;
                doneCount++;
                api.addScore(110);
                api.sfx('score');
                if (doneCount >= 2) {
                  api.sfx('win');
                  if (api.isDocket) api.win();
                  else setTimeout(resetGrill, 450);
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
            // Sizzling Stainless Flat-Top Grill
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(16, 86, w - 32, h - 160);

            const xs = [w * 0.31, w * 0.69];
            const keys = ['[A]', '[D]'];
            const cy = h * 0.5;

            patties.forEach((p, i) => {
              const px = xs[i];
              const ready = !p.flipped && p.cook >= 0.58 && p.cook <= 0.94;
              const col = p.flipped ? '#78350f' : (p.cook < 0.58 ? '#f87171' : (p.cook <= 0.94 ? '#92400e' : '#18181b'));
              ctx.fillStyle = col;
              ctx.beginPath(); ctx.arc(px, cy, 42, 0, Math.PI * 2); ctx.fill();
              if (p.flipped) {
                // Melted cheddar cheese slice on top!
                ctx.fillStyle = '#facc15';
                ctx.fillRect(px - 24, cy - 24, 48, 48);
                drawCenterText(ctx, 'DONE', px, cy + 5, 'bold 11px "Silkscreen", monospace', '#0f172a');
              } else if (ready) {
                ctx.strokeStyle = '#4ade80';
                ctx.lineWidth = 4;
                ctx.stroke();
                drawCenterText(ctx, 'FLIP!', px, cy + 6, 'bold 14px "Silkscreen", monospace', '#4ade80');
              }

              // Individual sear bar underneath
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(px - 44, cy + 56, 88, 12);
              ctx.fillStyle = '#4ade80';
              ctx.fillRect(px - 44 + 88 * 0.58, cy + 56, 88 * 0.36, 12);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(px - 44 + clamp(p.cook, 0, 1) * 88 - 2, cy + 54, 4, 16);

              drawCenterText(ctx, keys[i], px, cy + 86, 'bold 11px "Silkscreen", monospace', '#fef08a');
            });

            drawGoalBadge(ctx, w, `FLIPPED ${doneCount}/2`, '#f97316');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       9. SPICY PIE TOPPER
       ---------------------------------------------------------------------- */
    {
      id: 'p15-pepper-top',
      title: 'SPICY PIE TOPPER',
      desc: 'Drop fiery jalapeños & pepperoni onto the spinning pizza—hit empty cheesy slices without double-stacking!',
      command: 'TOP THE PIE!',
      mobileControl: 'tap-anywhere',
      controlsHint: 'SPACE / TAP TO DROP TOPPING ON EMPTY SLICES',
      create(api) {
        const goal = api.mode === 'turbo' ? 4 : 3;
        let angle = 0;
        const placedAngles = [];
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
            angle = norm(angle + (2.15 * api.speed) * dt);

            if (inp.actionJustPressed || inp.pointerJustDown) {
              const dropAng = norm(-angle + Math.PI * 0.5); // bottom landing spot relative to spinning pie
              const hitOld = placedAngles.some((a) => dist(a, dropAng) < 0.42);
              if (hitOld) {
                dead = true;
                api.shake();
                api.sfx('fail');
                api.lose();
              } else {
                placedAngles.push(dropAng);
                api.addScore(100);
                api.sfx('score');
                if (api.isDocket && placedAngles.length >= goal) api.win();
                if (!api.isDocket && placedAngles.length >= 9) placedAngles.length = 0;
              }
            }
          },
          draw(ctx, w, h) {
            ctx.fillStyle = '#1c120d';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h * 0.48;
            const r = 68;

            // Spinning Parmesan Stuffed-Crust Pizza!
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            ctx.fillStyle = '#d97706'; // Crust
            ctx.beginPath(); ctx.arc(0, 0, r + 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#dc2626'; // Sauce
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047'; // Cheese
            ctx.beginPath(); ctx.arc(0, 0, r - 5, 0, Math.PI * 2); ctx.fill();

            // Placed Pepperoni & Jalapeños
            placedAngles.forEach((a, idx) => {
              const px = Math.cos(a) * (r * 0.58);
              const py = Math.sin(a) * (r * 0.58);
              ctx.fillStyle = idx % 2 === 0 ? '#b91c1c' : '#15803d';
              ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
              if (idx % 2 === 1) {
                ctx.fillStyle = '#fef08a';
                ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
              }
            });
            ctx.restore();

            // Ready-to-drop topping below bottom rim
            ctx.fillStyle = '#16a34a';
            ctx.beginPath(); ctx.arc(cx, cy + r + 38, 12, 0, Math.PI * 2); ctx.fill();
            drawCenterText(ctx, '▲', cx, cy + r + 24, 'bold 14px monospace', '#4ade80');

            drawGoalBadge(ctx, w, api.isDocket ? `TOPPINGS ${placedAngles.length}/${goal}` : 'DON’T OVERLAP TOPPINGS!', '#fbbf24');
          }
        };
      }
    },

    /* ----------------------------------------------------------------------
       10. BARBACK ICE RUN
       ---------------------------------------------------------------------- */
    {
      id: 'p15-barback-ice',
      title: 'BARBACK ICE RUN',
      desc: 'Weave through packed Friday-night harbor tavern aisles carrying a full ice bucket to the bar!',
      command: 'RESTOCK ICE!',
      mobileControl: 'tap-zones',
      controlsHint: 'A/D OR TAP LEFT/RIGHT TO DODGE CROWDED TABLES',
      create(api) {
        const goal = api.mode === 'turbo' ? 3 : 2;
        let lane = 1;
        let obstacles = [];
        let spawnT = 0.25;
        let cleared = 0;
        let dead = false;

        return {
          update(dt, inp, w, h) {
            if (dead) return;
            if (inp.leftJustPressed) { lane = Math.max(0, lane - 1); api.sfx('blip'); }
            if (inp.rightJustPressed) { lane = Math.min(2, lane + 1); api.sfx('blip'); }

            spawnT -= dt;
            if (spawnT <= 0) {
              spawnT = 0.68 / api.speed;
              const open = Math.floor(api.rng() * 3);
              for (let l = 0; l < 3; l++) {
                if (l !== open) obstacles.push({ lane: l, y: 54, counted: l === (open + 1) % 3 });
              }
            }

            const py = h - 86;
            for (let i = obstacles.length - 1; i >= 0; i--) {
              const o = obstacles[i];
              o.y += 235 * api.speed * dt;
              if (o.lane === lane && Math.abs(o.y - py) < 24) {
                dead = true;
                api.shake();
                api.sfx('slam');
                api.lose();
                return;
              }
              if (o.counted && o.y > py + 24) {
                o.counted = false;
                cleared++;
                api.addScore(95);
                api.sfx('score');
                if (api.isDocket && cleared >= goal) api.win();
              }
              if (o.y > h) obstacles.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            // Wooden deck tavern floorboards
            ctx.fillStyle = '#3b2416';
            ctx.fillRect(0, 0, w, h);

            const lw = w / 3;
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
              ctx.strokeRect(i * lw, 0, lw, h);
            }

            // Round Pub Tables blocking lanes
            obstacles.forEach((o) => {
              const cx = o.lane * lw + lw / 2;
              ctx.fillStyle = '#78350f';
              ctx.beginPath(); ctx.arc(cx, o.y, 24, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
              drawCenterText(ctx, 'TBL', cx, o.y + 4, 'bold 9px "Silkscreen", monospace', '#fef08a');
            });

            // Barback Avatar carrying blue Ice Bucket
            const px = lane * lw + lw / 2;
            const py = h - 86;
            api.drawAvatar(ctx, px, py + 12, 1.45, 'patrol');
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(px - 14, py - 24, 28, 16);
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(px - 10, py - 28, 20, 6);

            drawGoalBadge(ctx, w, api.isDocket ? `AISLES ${cleared}/${goal}` : 'DODGE PUB TABLES!', '#38bdf8');
          }
        };
      }
    }
  ];

  window.DeweyArcade.registerPack({
    id: 'pack-15',
    num: 'P15',
    name: 'Fast-Food & Kitchen Rush',
    accent: '#fbbf24',
    games: GAMES
  });
})();
