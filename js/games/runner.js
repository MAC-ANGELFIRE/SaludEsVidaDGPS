/* ==========================================================================
   PROMOCIÓN TEAM — 3er tiempo: "Carrera final"
   ¡Sé parte del equipo de ganadores!
   Desafío de MÁXIMA DIFICULTAD: ¡SOLO 1 VIDA!
   Las verduras te hacen INVISIBLE por 2 segundos para atravesar obstáculos.
   Las frutas raras te hacen GIGANTE (Modo Mario Bros) para arrasar obstáculos.
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC = window.BFC || {};
  BFC.games = BFC.games || {};
  const U = BFC.util;

  BFC.games.runner = function (canvas, opts) {
    opts = opts || {};
    // Duración de base: 120s (2 minutos). Si no pierde la única vida, sigue sin parar.
    const baseDuration = (opts.duration || BFC.CONFIG.rounds.runner.duration) / 1000;
    const onHud = opts.onHud || function () {};
    const onEnd = opts.onEnd || function () {};
    const kit = opts.kit || BFC.CONFIG.kits[0];

    let ctx, W, H, k = 1, groundY = 0;
    let raf = 0, running = false, last = 0, elapsed = 0, hudAcc = 0;
    // REGLA CRÍTICA: SOLO 1 VIDA PARA EL TERCER JUEGO (MÁXIMO DESAFÍO)
    let score = 0, lives = 1, collected = 0, distance = 0, smashed = 0;
    let speed = 380, baseSpeed = 380;

    // Personaje con CHALECO SOLO VERDE y la camiseta de su club
    let player = {
      x: 0,
      y: 0,
      vy: 0,
      baseW: 34,
      baseH: 50,
      w: 34,
      h: 50,
      scale: 1.0,
      targetScale: 1.0,
      onGround: true,
      invuln: 0,
      run: 0
    };

    // MODO GIGANTE (Mario Bros) — FRUTAS RARAS (escasas)
    let giantTimer = 0;
    const GIANT_DURATION = 4.0; // 4 segundos de poder gigante cuando se encuentra una fruta rara

    // MODO INVISIBLE (2 segundos) — VERDURAS (zanahoria / brócoli)
    let invisTimer = 0;
    const INVIS_DURATION = 2.0; // 2 segundos de intangibilidad para atravesar obstáculos

    let obstacles = [], pickups = [], pops = [], sparks = [];
    let sinceSpawn = 0, nextGap = 340, shake = 0, flash = 0, ending = 0;

    function resize() {
      const fit = U.fit(canvas);
      ctx = fit.ctx; W = fit.W; H = fit.H;
      k = Math.max(0.5, Math.min(1.6, H / 620));
      groundY = H * 0.80;
      player.baseW = 34 * k;
      player.baseH = 50 * k;
      player.w = player.baseW * player.scale;
      player.h = player.baseH * player.scale;
      player.x = W * 0.18;
      // Velocidad base más desafiante para que el juego tenga ritmo
      baseSpeed = 380 * k;
      if (player.onGround) player.y = groundY - player.h;
      speed = Math.max(speed, baseSpeed);
    }

    function jump() {
      if (player.onGround && running && ending <= 0) {
        const jumpForce = giantTimer > 0 ? -990 * k : -950 * k;
        player.vy = jumpForce;
        player.onGround = false;
        BFC.audio.jump();
      }
    }

    function spawnObstacle() {
      const types = [
        { id: 'sofa', w: 66, h: 42 },
        { id: 'cig',  w: 28, h: 46 },
        { id: 'soda', w: 30, h: 48 }
      ];
      const t = U.pick(types);
      const ox = W + 40 * k;
      const ow = t.w * k;
      const oh = t.h * k;

      obstacles.push({
        id: t.id,
        x: ox,
        y: groundY - oh,
        w: ow,
        h: oh
      });

      // Al saltar obstáculos hay verduras o agua en el aire
      if (Math.random() < 0.80) {
        spawnArcPickups(ox, ow);
      }
    }

    // Genera pickups en arco de salto: principalmente verduras y agua (las frutas gigantes son raras)
    function spawnArcPickups(obstacleX, obstacleW) {
      const numItems = U.randInt(2, 3);
      const arcWidth = obstacleW * 2.4;
      const startX = obstacleX - obstacleW * 0.4;

      for (let i = 0; i < numItems; i++) {
        const t = (i + 1) / (numItems + 1);
        const px = startX + t * arcWidth;
        const arcY = Math.sin(t * Math.PI) * (110 * k) + 55 * k;

        // Distribución: mayormente verduras (invisibilidad 2s) y agua; frutas raras (< 15%)
        let itemType = 'water';
        const roll = Math.random();
        if (roll < 0.50) {
          itemType = Math.random() < 0.5 ? 'carrot' : 'broccoli'; // Verduras -> Invisible 2s
        } else if (roll < 0.85) {
          itemType = 'water'; // Agua pura
        } else {
          itemType = Math.random() < 0.5 ? 'apple' : 'orange'; // Frutas raras -> Gigante
        }

        pickups.push({
          id: itemType,
          x: px,
          y: groundY - arcY,
          r: 14 * k,
          phase: U.rand(0, 6)
        });
      }
    }

    function spawnStandalonePickup() {
      // Distribución en tierra o aire
      let id = 'water';
      const roll = Math.random();
      if (roll < 0.55) {
        id = Math.random() < 0.5 ? 'carrot' : 'broccoli'; // Verduras
      } else if (roll < 0.85) {
        id = 'water'; // Agua
      } else {
        id = U.pick(['apple', 'banana', 'strawberry', 'orange']); // Frutas raras
      }

      const heights = [35 * k, 85 * k, 130 * k];
      const hy = U.pick(heights);

      pickups.push({
        id: id,
        x: W + 30 * k,
        y: groundY - hy,
        r: 14 * k,
        phase: U.rand(0, 6)
      });
    }

    function burst(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        sparks.push({
          x: x, y: y,
          vx: U.rand(-140, 80) * k,
          vy: U.rand(-220, 60) * k,
          life: U.rand(.3, .65), max: .65,
          r: U.rand(2.5, 5) * k,
          color: color
        });
      }
    }

    function update(dt) {
      if (ending > 0) {
        ending -= dt;
        moveWorld(dt * 0.4);
        if (ending <= 0) finish();
        return;
      }

      elapsed += dt;

      // PROGRESIÓN DE DIFICULTAD: Acelera progresivamente para exigir reflejos
      const progress = U.clamp(elapsed / baseDuration, 0, 1.8);
      speed = (baseSpeed + Math.min(progress, 1.6) * 440 * k);
      moveWorld(dt);
      distance += speed * dt;
      score += speed * dt * 0.024;

      player.run += dt * (speed / (52 * k));

      // Control del MODO GIGANTE (Mario Bros) — Frutas
      if (giantTimer > 0) {
        giantTimer -= dt;
        player.targetScale = 1.65;
        if (giantTimer <= 0) {
          giantTimer = 0;
          player.targetScale = 1.0;
        }
      } else {
        player.targetScale = 1.0;
      }

      // Control del MODO INVISIBLE (2 segundos) — Verduras
      if (invisTimer > 0) {
        invisTimer -= dt;
        if (invisTimer <= 0) invisTimer = 0;
      }

      // Interpolación suave del tamaño
      player.scale += (player.targetScale - player.scale) * Math.min(1, dt * 7.5);
      player.w = player.baseW * player.scale;
      player.h = player.baseH * player.scale;

      // Física del salto
      if (!player.onGround) {
        player.vy += 2700 * k * dt;
        player.y += player.vy * dt;
        if (player.y >= groundY - player.h) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.onGround = true;
        }
      } else {
        player.y = groundY - player.h;
      }

      if (player.invuln > 0) player.invuln -= dt;
      shake = Math.max(0, shake - 40 * dt);
      flash = Math.max(0, flash - dt * 2.5);

      // Hitbox del jugador
      const pb = {
        x: player.x + 4 * k,
        y: player.y + 4 * k,
        w: player.w - 8 * k,
        h: player.h - 6 * k
      };

      // COLISIONES CON OBSTÁCULOS
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        if (o.x + o.w < -60) { obstacles.splice(i, 1); continue; }

        const hit = (pb.x < o.x + o.w && pb.x + pb.w > o.x &&
                     pb.y < o.y + o.h && pb.y + pb.h > o.y);

        if (hit) {
          if (giantTimer > 0) {
            // ¡ATROPELLA EL OBSTÁCULO COMO MARIO BROS!
            obstacles.splice(i, 1);
            smashed++;
            score += 60;
            shake = 16 * k;
            BFC.audio.smash();
            burst(o.x + o.w / 2, o.y + o.h / 2, '#fbbf24', 16);
            burst(o.x + o.w / 2, o.y + o.h / 2, '#ef4444', 12);
            pops.push({
              x: o.x + o.w / 2,
              y: o.y - 12 * k,
              text: '¡ATROPELLADO! +60 💥',
              life: 1.0, max: 1.0,
              color: '#fef08a'
            });
            if (navigator.vibrate) navigator.vibrate([40, 60]);
            continue;
          } else if (invisTimer > 0) {
            // ¡EL JUGADOR ATRAVIESA EL OBSTÁCULO INVISIBLE / INTANGIBLE POR COMER VERDURAS!
            // No pierde su única vida
            burst(player.x + player.w / 2, player.y + player.h / 2, '#34d399', 4);
            pops.push({
              x: player.x + player.w / 2,
              y: player.y - 14 * k,
              text: '¡FANTASMA! 👻',
              life: 0.6, max: 0.6,
              color: '#6ee7b7'
            });
            continue;
          } else if (player.invuln <= 0) {
            // ¡SOLO UNA VIDA! UN SOLO CHOQUE TERMINA EL JUEGO
            lives = 0;
            obstacles.splice(i, 1);
            shake = 18 * k;
            flash = 0.6;
            BFC.audio.bad();
            if (navigator.vibrate) navigator.vibrate([60, 100]);
            burst(player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 18);
            pops.push({
              x: player.x + player.w / 2,
              y: player.y - 14 * k,
              text: '¡FIN DEL PARTIDO! ❌',
              life: 1.2, max: 1.2,
              color: '#f87171'
            });
            ending = 0.65;
          }
        }
      }

      // COLISIONES CON PICKUPS
      for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i];
        if (p.x < -40) { pickups.splice(i, 1); continue; }

        const cx = player.x + player.w / 2;
        const cy = player.y + player.h / 2;
        const dx = p.x - cx;
        const dy = p.y - cy;
        const reach = p.r + player.w * 0.70;

        if (dx * dx + dy * dy < reach * reach) {
          pickups.splice(i, 1);
          collected++;

          const isVeg = (p.id === 'carrot' || p.id === 'broccoli');
          const isFruit = ['apple', 'banana', 'strawberry', 'orange'].includes(p.id);

          if (isVeg) {
            // VERDURAS: ACTIVAN MODO INVISIBLE POR 2 SEGUNDOS
            invisTimer = INVIS_DURATION;
            score += 30;
            if (BFC.audio.invis) BFC.audio.invis(); else BFC.audio.good();
            burst(p.x, p.y, '#34d399', 12);
            pops.push({
              x: p.x,
              y: p.y - 16 * k,
              text: '¡INVISIBLE (2s)! 👻',
              life: 1.0, max: 1.0,
              color: '#a7f3d0'
            });
          } else if (isFruit) {
            // FRUTAS RARAS: MODO GIGANTE MARIO BROS (Crece y atropella)
            giantTimer = GIANT_DURATION;
            score += 45;
            BFC.audio.powerup();
            burst(p.x, p.y, '#f59e0b', 14);
            burst(p.x, p.y, '#10b981', 14);
            pops.push({
              x: p.x,
              y: p.y - 16 * k,
              text: '¡GIGANTE MARIO BROS! 🌟',
              life: 1.1, max: 1.1,
              color: '#fef08a'
            });
          } else if (p.id === 'water') {
            score += 20;
            BFC.audio.good();
            burst(p.x, p.y, '#38bdf8', 10);
            pops.push({ x: p.x, y: p.y - 12 * k, text: '+20 💧', life: .7, max: .7, color: '#7dd3fc' });
          }
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt - speed * dt * 0.5;
        s.y += s.vy * dt;
        s.vy += 680 * k * dt;
        s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }

      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.x -= speed * dt * 0.8;
        p.y -= 50 * k * dt;
        p.life -= dt;
        if (p.life <= 0) pops.splice(i, 1);
      }

      hudAcc += dt;
      if (hudAcc > 0.09) {
        hudAcc = 0;
        const timeLeft = Math.max(0, baseDuration - elapsed);
        onHud({
          score: Math.round(score),
          lives: Math.max(0, lives), // 1 vida
          timeLeft: timeLeft,
          timeTotal: baseDuration,
          overtime: elapsed > baseDuration
        });
      }
    }

    function moveWorld(dt) {
      const dx = speed * dt;
      obstacles.forEach(o => { o.x -= dx; });
      pickups.forEach(p => { p.x -= dx; });
      sinceSpawn += dx;

      // Brecha más exigente para aumentar la dificultad
      if (sinceSpawn >= nextGap) {
        sinceSpawn = 0;
        nextGap = U.rand(260, 400) * k + speed * 0.35;
        if (Math.random() < 0.78) {
          spawnObstacle();
        } else {
          spawnStandalonePickup();
        }
      }
    }

    /* ------------------------------ Dibujo -------------------------------- */

    function drawSky() {
      const g = ctx.createLinearGradient(0, 0, 0, groundY);
      g.addColorStop(0, '#06172a');
      g.addColorStop(.55, '#0c2e4e');
      g.addColorStop(1, '#154162');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, groundY);

      // Luna
      ctx.fillStyle = 'rgba(230,245,255,.90)';
      U.circle(ctx, W * 0.82, H * 0.14, 22 * k);
      ctx.fill();
      ctx.fillStyle = 'rgba(230,245,255,.12)';
      U.circle(ctx, W * 0.82, H * 0.14, 46 * k);
      ctx.fill();

      // Silueta lejana
      const off = (distance * 0.12) % (W + 200);
      ctx.fillStyle = 'rgba(10,28,46,.92)';
      for (let i = -1; i < 14; i++) {
        const bx = i * 85 * k - off;
        const bh = (46 + ((i * 53) % 72)) * k;
        ctx.fillRect(bx, groundY - bh, 68 * k, bh);
        ctx.fillStyle = 'rgba(255,214,120,.40)';
        for (let w = 0; w < 3; w++) {
          ctx.fillRect(bx + 10 * k + w * 18 * k, groundY - bh + 14 * k, 8 * k, 8 * k);
        }
        ctx.fillStyle = 'rgba(10,28,46,.92)';
      }
    }

    function drawGround() {
      const g = ctx.createLinearGradient(0, groundY, 0, H);
      g.addColorStop(0, '#0f794c');
      g.addColorStop(1, '#052a1a');
      ctx.fillStyle = g;
      ctx.fillRect(0, groundY, W, H - groundY);

      ctx.fillStyle = '#2ee39a';
      ctx.fillRect(0, groundY - 3, W, 3);

      const off = (distance * 0.85) % (60 * k);
      ctx.strokeStyle = 'rgba(255,255,255,.14)';
      ctx.lineWidth = 2;
      for (let x = -off; x < W; x += 60 * k) {
        ctx.beginPath();
        ctx.moveTo(x, groundY + 6);
        ctx.lineTo(x - 12 * k, H);
        ctx.stroke();
      }
    }

    /* PERSONAJE: Con camiseta del club elegido y CHALECO SOLO VERDE (sin blanco) */
    function drawPlayer() {
      const px = player.x;
      const py = player.y;
      const w = player.w, h = player.h;
      const isGiant = giantTimer > 0;
      const isInvis = invisTimer > 0;
      const blink = player.invuln > 0 && Math.floor(player.invuln * 12) % 2 === 0;

      if (blink) return;

      ctx.save();

      // EFECTO INVISIBLE (VERDURAS): Semitransparente con aura espectral verde
      if (isInvis) {
        ctx.globalAlpha = 0.42;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 18;
      }

      // Aura brillante en MODO GIGANTE (Frutas)
      if (isGiant) {
        const pulse = Math.sin(U.now() / 90) * 8 * k;
        const auraGrad = ctx.createRadialGradient(px + w / 2, py + h / 2, w * 0.3, px + w / 2, py + h / 2, w * 0.95 + pulse);
        auraGrad.addColorStop(0, 'rgba(52, 211, 153, .45)');
        auraGrad.addColorStop(0.7, 'rgba(251, 191, 36, .35)');
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        U.circle(ctx, px + w / 2, py + h / 2, w * 0.95 + pulse);
        ctx.fill();

        // Barra de tiempo gigante
        const barW = Math.max(40 * k, w * 0.9);
        const barH = 5 * k;
        const barX = px + w / 2 - barW / 2;
        const barY = py - 14 * k;
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        U.rr(ctx, barX - 1, barY - 1, barW + 2, barH + 2, 2 * k); ctx.fill();
        const pct = U.clamp(giantTimer / GIANT_DURATION, 0, 1);
        ctx.fillStyle = pct < 0.3 ? '#ef4444' : '#10b981';
        U.rr(ctx, barX, barY, barW * pct, barH, 2 * k); ctx.fill();
        U.txt(ctx, '¡GIGANTE!', px + w / 2, barY - 7 * k, 10 * k, '#fef08a', 'center', 900);
      } else if (isInvis) {
        // Indicador de invisibilidad sobre el personaje
        U.txt(ctx, '¡INVISIBLE! 👻', px + w / 2, py - 14 * k, 10 * k, '#6ee7b7', 'center', 900);
      }

      // Sombra
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(px + w / 2, groundY + 2, w * 0.55, 6 * k * player.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Piernas en movimiento
      const swing = player.onGround ? Math.sin(player.run) * 0.95 : 0.6;
      ctx.strokeStyle = '#12283d';
      ctx.lineWidth = Math.max(4, 6 * k * player.scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + w * 0.38, py + h * 0.66);
      ctx.lineTo(px + w * 0.38 + Math.sin(swing) * w * 0.42, py + h);
      ctx.moveTo(px + w * 0.62, py + h * 0.66);
      ctx.lineTo(px + w * 0.62 - Math.sin(swing) * w * 0.42, py + h);
      ctx.stroke();

      // Zapatillas
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, px + w * 0.38 + Math.sin(swing) * w * 0.42 - 4 * k, py + h - 5 * k, 10 * k * player.scale, 5 * k * player.scale, 2 * k);
      ctx.fill();
      U.rr(ctx, px + w * 0.62 - Math.sin(swing) * w * 0.42 - 4 * k, py + h - 5 * k, 10 * k * player.scale, 5 * k * player.scale, 2 * k);
      ctx.fill();

      // SHORTS DEL CLUB SELECCIONADO (Olimpia negro, Cerro azul, etc.)
      ctx.fillStyle = (kit && kit.shorts) ? kit.shorts : '#0f263e';
      U.rr(ctx, px + w * 0.22, py + h * 0.55, w * 0.56, h * 0.16, 4 * k * player.scale);
      ctx.fill();

      // CAMISETA DEL CLUB SELECCIONADO (Debajo del chaleco verde y visible en cuello y costados)
      const tx = px + w * 0.16, ty = py + h * 0.26, tw = w * 0.68, th = h * 0.33;
      if (kit && kit.pattern === 'horizontal') {
        // OLIMPIA: Camiseta blanca con la icónica franja negra horizontal realista
        ctx.fillStyle = '#ffffff';
        U.rr(ctx, tx, ty, tw, th, 6 * k * player.scale); ctx.fill();
        ctx.fillStyle = '#111111';
        ctx.fillRect(tx, ty + th * 0.34, tw, th * 0.32);
      } else if (kit && kit.pattern === 'vertical') {
        // CERRO PORTEÑO / ALBIRROJA: Rayas verticales
        ctx.fillStyle = kit.c1;
        U.rr(ctx, tx, ty, tw, th, 6 * k * player.scale); ctx.fill();
        ctx.fillStyle = kit.c2;
        ctx.fillRect(tx + tw * 0.25, ty, tw * 0.25, th);
        ctx.fillRect(tx + tw * 0.75, ty, tw * 0.25, th);
      } else {
        ctx.fillStyle = kit ? kit.c1 : '#ffffff';
        U.rr(ctx, tx, ty, tw, th, 6 * k * player.scale); ctx.fill();
      }

      // CHALECO SOLO VERDE (sin nada blanco) DE PROMOCIÓN DE LA SALUD
      const gv = ctx.createLinearGradient(0, py + h * 0.28, 0, py + h * 0.56);
      gv.addColorStop(0, '#10b981');
      gv.addColorStop(1, '#059654');
      ctx.fillStyle = gv;
      // Chaleco pechera pura verde sin franjas blancas
      U.rr(ctx, px + w * 0.18, py + h * 0.28, w * 0.64, h * 0.28, 5 * k * player.scale);
      ctx.fill();

      // Cuello V del chaleco mostrando la camiseta del club
      ctx.fillStyle = kit ? kit.c1 : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px + w * 0.44, py + h * 0.28);
      ctx.lineTo(px + w * 0.50, py + h * 0.35);
      ctx.lineTo(px + w * 0.56, py + h * 0.28);
      ctx.closePath();
      ctx.fill();

      // Brazos en balanceo con piel y mangas del kit
      ctx.strokeStyle = kit ? kit.c1 : '#ffffff';
      ctx.lineWidth = Math.max(3.5, 5 * k * player.scale);
      ctx.beginPath();
      ctx.moveTo(px + w * 0.22, py + h * 0.34);
      ctx.lineTo(px + w * 0.14, py + h * 0.40);
      ctx.moveTo(px + w * 0.78, py + h * 0.34);
      ctx.lineTo(px + w * 0.86, py + h * 0.40);
      ctx.stroke();

      ctx.strokeStyle = '#f3c9a3';
      ctx.beginPath();
      ctx.moveTo(px + w * 0.14, py + h * 0.40);
      ctx.lineTo(px + w * 0.04 - Math.sin(swing) * w * 0.35, py + h * 0.54);
      ctx.moveTo(px + w * 0.86, py + h * 0.40);
      ctx.lineTo(px + w * 0.96 + Math.sin(swing) * w * 0.35, py + h * 0.54);
      ctx.stroke();

      // Cabeza
      ctx.fillStyle = '#f3c9a3';
      U.circle(ctx, px + w * 0.5, py + h * 0.18, w * 0.26);
      ctx.fill();

      // Gorra VERDE deportiva
      ctx.fillStyle = '#059654';
      ctx.beginPath();
      ctx.arc(px + w * 0.5, py + h * 0.14, w * 0.27, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(px + w * 0.4, py + h * 0.12, w * 0.45, 4 * k * player.scale);

      // Rostro
      ctx.fillStyle = '#0f172a';
      U.circle(ctx, px + w * 0.58, py + h * 0.18, 1.5 * k * player.scale); ctx.fill();
      ctx.beginPath();
      ctx.arc(px + w * 0.58, py + h * 0.22, 2.5 * k * player.scale, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      ctx.restore();
    }

    function drawObstacle(o) {
      ctx.save();
      if (o.id === 'sofa') {
        ctx.fillStyle = '#8a5a3b';
        U.rr(ctx, o.x, o.y + o.h * 0.18, o.w, o.h * 0.62, 8 * k); ctx.fill();
        ctx.fillStyle = '#a9714b';
        U.rr(ctx, o.x + 4 * k, o.y, o.w - 8 * k, o.h * 0.36, 7 * k); ctx.fill();
        ctx.fillStyle = '#5c3a24';
        ctx.fillRect(o.x + 6 * k, o.y + o.h * 0.78, 8 * k, o.h * 0.22);
        ctx.fillRect(o.x + o.w - 14 * k, o.y + o.h * 0.78, 8 * k, o.h * 0.22);
      } else if (o.id === 'cig') {
        ctx.fillStyle = '#e8e2d8';
        U.rr(ctx, o.x, o.y + o.h * 0.10, o.w, o.h * 0.88, 4 * k); ctx.fill();
        ctx.fillStyle = '#c98b3a';
        U.rr(ctx, o.x, o.y + o.h * 0.78, o.w, o.h * 0.20, 4 * k); ctx.fill();
        ctx.fillStyle = 'rgba(200,210,220,.45)';
        U.circle(ctx, o.x + o.w * 0.5, o.y - 6 * k, 6 * k); ctx.fill();
        U.circle(ctx, o.x + o.w * 0.7, o.y - 18 * k, 4 * k); ctx.fill();
      } else {
        ctx.fillStyle = '#d81f30';
        U.rr(ctx, o.x, o.y, o.w, o.h, 5 * k); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.fillRect(o.x, o.y + o.h * 0.35, o.w, o.h * 0.2);
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ctx.fillRect(o.x + o.w * 0.15, o.y, o.w * 0.12, o.h);
      }
      ctx.restore();
    }

    /* DIBUJO DE PICKUPS (VERDURAS INVISIBLES, AGUA, FRUTAS GIGANTES RARAS) */
    function drawPickup(p) {
      const bob = Math.sin(U.now() / 250 + p.phase) * 3.5 * k;
      ctx.save();
      ctx.translate(p.x, p.y + bob);

      ctx.shadowColor = (p.id === 'carrot' || p.id === 'broccoli') ? 'rgba(52, 211, 153, .8)' : 'rgba(56, 189, 248, .7)';
      ctx.shadowBlur = 12;

      const r = p.r;

      if (p.id === 'carrot') {
        // Zanahoria (Invisibilidad)
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(-r * 0.1, -r * 0.85, r * 0.2, r * 0.35);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, -r * 0.5);
        ctx.lineTo(r * 0.38, -r * 0.5);
        ctx.lineTo(0, r * 0.85);
        ctx.closePath();
        ctx.fill();
      } else if (p.id === 'broccoli') {
        // Brócoli (Invisibilidad)
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(-r * 0.15, -r * 0.1, r * 0.3, r * 0.8);
        ctx.fillStyle = '#15803d';
        U.circle(ctx, -r * 0.3, -r * 0.3, r * 0.35); ctx.fill();
        U.circle(ctx, r * 0.3, -r * 0.3, r * 0.35); ctx.fill();
        U.circle(ctx, 0, -r * 0.45, r * 0.35); ctx.fill();
      } else if (p.id === 'apple') {
        // Manzana (Rara - Gigante)
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(r * 0.2, -r * 0.7, r * 0.25, r * 0.12, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        U.circle(ctx, 0, 0, r * 0.78); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        U.circle(ctx, -r * 0.25, -r * 0.25, r * 0.18); ctx.fill();
      } else if (p.id === 'orange') {
        // Naranja (Rara - Gigante)
        ctx.fillStyle = '#fb923c';
        U.circle(ctx, 0, 0, r * 0.75); ctx.fill();
        ctx.fillStyle = '#15803d';
        U.circle(ctx, 0, -r * 0.7, r * 0.15); ctx.fill();
      } else if (p.id === 'banana') {
        // Banana (Rara)
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, -r * 0.3);
        ctx.quadraticCurveTo(0, r * 0.8, r * 0.7, 0);
        ctx.quadraticCurveTo(0, r * 0.3, -r * 0.5, -r * 0.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.id === 'strawberry') {
        // Frutilla (Rara)
        ctx.fillStyle = '#15803d';
        ctx.fillRect(-r * 0.2, -r * 0.7, r * 0.4, r * 0.2);
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r * 0.4);
        ctx.lineTo(r * 0.5, -r * 0.4);
        ctx.lineTo(0, r * 0.8);
        ctx.closePath();
        ctx.fill();
      } else {
        // Botella de agua
        ctx.fillStyle = '#0284c7';
        U.rr(ctx, -r * 0.45, -r * 0.8, r * 0.9, r * 1.6, r * 0.25); ctx.fill();
        ctx.fillStyle = '#ffffff';
        U.rr(ctx, -r * 0.45, -r * 0.2, r * 0.9, r * 0.5, 2 * k); ctx.fill();
      }

      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shake > .2) ctx.translate(U.rand(-shake, shake), U.rand(-shake, shake));
      drawSky();
      drawGround();

      obstacles.forEach(drawObstacle);
      pickups.forEach(drawPickup);
      drawPlayer();

      sparks.forEach(s => {
        ctx.globalAlpha = Math.max(0, s.life / s.max);
        ctx.fillStyle = s.color;
        U.circle(ctx, s.x, s.y, s.r); ctx.fill();
      });
      ctx.globalAlpha = 1;

      pops.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        U.txt(ctx, p.text, p.x, p.y, 18 * k, p.color || '#8af5c0', 'center', 900);
      });
      ctx.globalAlpha = 1;

      if (elapsed > baseDuration) {
        const overSec = Math.floor(elapsed - baseDuration);
        U.txt(ctx, '⭐ TIEMPO EXTRA +' + overSec + 's (MODO INVICTO) ⭐', W / 2, 48 * k, 13 * k, '#fbbf24', 'center', 800);
      }

      if (flash > 0) {
        ctx.fillStyle = 'rgba(255,60,80,' + (flash * .32) + ')';
        ctx.fillRect(0, 0, W, H);
      }

      if (elapsed < 3.2) {
        ctx.globalAlpha = Math.min(1, 3.2 - elapsed);
        U.txt(ctx, '¡SOLO 1 VIDA! Comé verduras para hacerte invisible (2s)', W / 2, H * 0.18, 15 * k, 'rgba(255,255,255,.95)', 'center', 800);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      update(dt);
      draw();
    }

    function finish() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      BFC.audio.whistle();
      onEnd({
        score: Math.round(score),
        lives: Math.max(0, lives),
        collected: collected,
        smashed: smashed,
        distance: Math.round(distance / (10 * k)),
        time: elapsed
      });
    }

    function tap(e) {
      if (e && e.cancelable) e.preventDefault();
      jump();
    }

    function key(e) {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
        e.preventDefault();
        jump();
      }
    }

    function onResize() { if (running) resize(); }

    return {
      start() {
        resize();
        player.y = groundY - player.h;
        player.scale = 1.0;
        player.targetScale = 1.0;
        giantTimer = 0;
        invisTimer = 0;
        lives = 1; // 1 SOLA VIDA
        obstacles.length = 0;
        pickups.length = 0;
        sinceSpawn = 0;
        nextGap = 360 * k;
        onHud({ score: 0, lives: 1, timeLeft: baseDuration, timeTotal: baseDuration });
        canvas.addEventListener('pointerdown', tap);
        window.addEventListener('keydown', key);
        window.addEventListener('resize', onResize);
        running = true;
        last = 0;
        raf = requestAnimationFrame(loop);
      },
      stop() {
        running = false;
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', tap);
        window.removeEventListener('keydown', key);
        window.removeEventListener('resize', onResize);
      }
    };
  };
})();