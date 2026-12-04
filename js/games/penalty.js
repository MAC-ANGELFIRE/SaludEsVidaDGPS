/* ==========================================================================
   PROMOCIÓN TEAM — 2do tiempo: "Penales de la salud"
   ¡Sé parte del equipo de ganadores!
   Cinco penales: apuntá al ángulo, superá la estirada del arquero y anotá.
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC = window.BFC || {};
  BFC.games = BFC.games || {};
  const U = BFC.util;

  BFC.games.penalty = function (canvas, opts) {
    opts = opts || {};
    // Cinco penales requeridos
    const totalShots = opts.shots || 5;
    const onHud = opts.onHud || function () {};
    const onEnd = opts.onEnd || function () {};
    const kit = opts.kit || BFC.CONFIG.kits[0];
    const tips = (opts.tips || BFC.CONFIG.tips).slice();

    let ctx, W, H, k = 1;
    let raf = 0, running = false, last = 0;
    let goal = { x: 0, y: 0, w: 0, h: 0, depth: 0 };
    let phase = 'aim'; // 'aim', 'fly', 'result'

    // Mira bidimensional (horizontal y altura realista)
    let aimX = 0.5, aimXDir = 1, aimXSpeed = 0.70;
    let aimY = 0.5, aimYDir = 1, aimYSpeed = 0.55;

    // Arquero dinámico con física de atajada y estirada
    let keeperX = 0.5, keeperY = 0.9, keeperTX = 0.5, keeperTY = 0.9;
    let keeperDiveAngle = 0, keeperDiveProgress = 0;
    let keeperBounce = 0;

    // Disparo
    let shotX = 0.5, shotY = 0.5, flyT = 0, resultT = 0;
    let shotOutcome = ''; // 'goal', 'corner', 'save', 'post'
    let score = 0, shotsLeft = totalShots, goals = 0, corners = 0;
    let shotHistory = []; // registro de los 5 penales: 'goal', 'save', 'post'
    let netBulge = { x: 0, y: 0, power: 0 };
    let tipIndex = 0, toastT = 0, toastTxt = '', toastColor = '#fff';
    let shake = 0, sparks = [];

    function resize() {
      const fit = U.fit(canvas);
      ctx = fit.ctx; W = fit.W; H = fit.H;
      k = Math.max(0.52, Math.min(1.6, H / 620));
      const gw = Math.min(W * 0.86, H * 1.05);
      const gh = gw * 0.44;
      goal = {
        x: (W - gw) / 2,
        y: Math.max(26 * k, H * 0.16),
        w: gw,
        h: gh,
        depth: 45 * k
      };
    }

    function resetAim() {
      phase = 'aim';
      aimX = 0.5;
      aimXDir = Math.random() < 0.5 ? 1 : -1;
      aimXSpeed = 0.65 + goals * 0.05;
      aimY = 0.55;
      aimYDir = Math.random() < 0.5 ? 1 : -1;
      aimYSpeed = 0.50 + goals * 0.04;

      keeperX = 0.5;
      keeperY = 0.92;
      keeperTX = 0.5;
      keeperTY = 0.92;
      keeperDiveAngle = 0;
      keeperDiveProgress = 0;

      flyT = 0;
      resultT = 0;
      shotOutcome = '';
      netBulge.power = 0;
    }

    function shoot() {
      if (phase !== 'aim') return;
      phase = 'fly';
      shotX = aimX;
      shotY = aimY;
      flyT = 0;
      BFC.audio.kick();

      // Inteligencia artificial realista del arquero
      // El arquero lee la intención según su reflejo
      const readChance = 0.45 + (goals * 0.06);
      const guessCorrect = Math.random() < readChance;

      if (guessCorrect) {
        // Se tira hacia la zona del disparo
        keeperTX = U.clamp(shotX + U.rand(-0.16, 0.16), 0.10, 0.90);
        keeperTY = U.clamp(shotY + U.rand(-0.15, 0.15), 0.20, 0.95);
      } else {
        // Se juega al otro lado o queda a contrapierna
        const wrongSide = shotX > 0.5 ? U.rand(0.12, 0.42) : U.rand(0.58, 0.88);
        keeperTX = wrongSide;
        keeperTY = U.rand(0.3, 0.85);
      }
    }

    function resolveShot() {
      // Detección de impacto en postes o travesaño
      const nearLeftPost = Math.abs(shotX - 0.02) < 0.035;
      const nearRightPost = Math.abs(shotX - 0.98) < 0.035;
      const nearBar = Math.abs(shotY - 0.03) < 0.04;

      if ((nearLeftPost || nearRightPost || nearBar) && Math.random() < 0.40) {
        // Pegó en el palo
        shotOutcome = 'post';
        shotHistory.push('post');
        BFC.audio.post();
        toast('¡AL PALO! 💥', '#ffd166');
        shake = 12 * k;
        burstSparks(goal.x + goal.w * shotX, goal.y + goal.h * shotY, '#fff', 14);
      } else {
        // Distancia entre guantes del arquero y pelota
        const distKeeper = Math.hypot((shotX - keeperTX) * 1.1, (shotY - keeperTY) * 0.85);
        const saved = distKeeper < 0.16;

        if (saved) {
          shotOutcome = 'save';
          shotHistory.push('save');
          BFC.audio.save();
          toast('¡ATAJADA DEL ARQUERO! 🧤', '#ff8b98');
          shake = 6 * k;
          burstSparks(goal.x + goal.w * keeperTX, goal.y + goal.h * keeperTY, '#ff9f43', 10);
        } else {
          // ¡GOL!
          goals++;
          const isCorner = (shotX < 0.20 || shotX > 0.80) && (shotY < 0.35 || shotY > 0.75);
          if (isCorner) {
            corners++;
            score += 100;
            shotOutcome = 'corner';
            shotHistory.push('goal');
            toast('¡¡¡GOOOLAZO AL ÁNGULO!!! 🎯', '#8af5c0');
          } else {
            score += 70;
            shotOutcome = 'goal';
            shotHistory.push('goal');
            toast('¡¡¡GOOOL!!! ⚽', '#8af5c0');
          }
          BFC.audio.goal();
          BFC.audio.cheer();
          shake = 10 * k;

          // Efecto físico en la red
          netBulge = {
            x: shotX,
            y: shotY,
            power: 24 * k
          };
          burstSparks(goal.x + goal.w * shotX, goal.y + goal.h * shotY, '#2ee39a', 16);
          if (navigator.vibrate) navigator.vibrate([35, 50, 80]);
        }
      }

      shotsLeft--;
      phase = 'result';
      resultT = 1.35;
      onHud({ score: score, lives: shotsLeft, timeLeft: null });
    }

    function burstSparks(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        sparks.push({
          x: x, y: y,
          vx: U.rand(-160, 160) * k,
          vy: U.rand(-180, 80) * k,
          life: U.rand(0.35, 0.7),
          max: 0.7,
          r: U.rand(2, 4.5) * k,
          color: color
        });
      }
    }

    function toast(text, color) {
      toastTxt = text;
      toastColor = color;
      toastT = 1.15;
    }

    function update(dt) {
      keeperBounce = Math.sin(U.now() / 150) * 3 * k;

      if (phase === 'aim') {
        // Oscilación horizontal de la mira
        aimX += aimXDir * aimXSpeed * dt;
        if (aimX > 0.94) { aimX = 0.94; aimXDir = -1; }
        if (aimX < 0.06) { aimX = 0.06; aimXDir = 1; }

        // Oscilación vertical suave de la mira (alturas variadas: rasante, media y ángulos)
        aimY += aimYDir * aimYSpeed * dt;
        if (aimY > 0.90) { aimY = 0.90; aimYDir = -1; }
        if (aimY < 0.10) { aimY = 0.10; aimYDir = 1; }

        // El arquero se balancea y anticipa levemente en el centro
        const t = U.now() / 1000;
        keeperX = U.lerp(keeperX, 0.5 + Math.sin(t * 2.2) * 0.12, dt * 4);
        keeperY = 0.92;
        keeperDiveAngle = (keeperX - 0.5) * 0.15;
      } else if (phase === 'fly') {
        flyT += dt;
        const t = U.clamp(flyT / 0.44, 0, 1);

        // Estirada dinámica del arquero
        keeperDiveProgress = t;
        keeperX += (keeperTX - keeperX) * Math.min(1, dt * 9.5);
        keeperY += (keeperTY - keeperY) * Math.min(1, dt * 8.5);

        // Ángulo de inclinación en el aire al volar
        const lateralDir = (keeperTX - 0.5);
        keeperDiveAngle = lateralDir * 1.1 * t;

        if (t >= 1) resolveShot();
      } else if (phase === 'result') {
        resultT -= dt;
        // Arquero cayendo al césped tras volar
        keeperX += (keeperTX - keeperX) * Math.min(1, dt * 4);
        if (netBulge.power > 0) netBulge.power = Math.max(0, netBulge.power - dt * 35 * k);

        if (resultT <= 0) {
          if (shotsLeft > 0) {
            tipIndex = (tipIndex + 1) % tips.length;
            resetAim();
            onHud({ score: score, lives: shotsLeft, timeLeft: null });
          } else {
            finish();
          }
        }
      }

      // Partículas
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 500 * k * dt;
        s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }

      if (toastT > 0) toastT -= dt;
      shake = Math.max(0, shake - 30 * dt);
    }

    /* ------------------------------ Dibujo -------------------------------- */

    function drawStadium() {
      // Cielo nocturno con reflectores
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#06162a');
      g.addColorStop(.40, '#0a233e');
      g.addColorStop(1, '#020b14');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Luces del estadio (haces cónicos de iluminación hacia el arco)
      ctx.save();
      const floodLights = [W * 0.12, W * 0.88];
      floodLights.forEach((fx) => {
        const bg = ctx.createRadialGradient(fx, H * 0.08, 10, fx, H * 0.08, H * 0.9);
        bg.addColorStop(0, 'rgba(190, 230, 255, .25)');
        bg.addColorStop(0.5, 'rgba(120, 190, 255, .08)');
        bg.addColorStop(1, 'transparent');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(fx, H * 0.08);
        ctx.lineTo(W / 2 - goal.w * 0.6, H * 0.7);
        ctx.lineTo(W / 2 + goal.w * 0.6, H * 0.7);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // Tribuna con hinchada
      ctx.fillStyle = '#081a2e';
      ctx.fillRect(0, H * 0.18, W, H * 0.22);
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      for (let i = 0; i < 40; i++) {
        const tx = (W / 40) * i + 4;
        const ty = H * 0.20 + ((i * 29) % 45);
        ctx.fillRect(tx, ty, 5, 3.5);
      }

      // Césped en perspectiva con franjas cortadas
      const grassY = H * 0.40;
      const gg = ctx.createLinearGradient(0, grassY, 0, H);
      gg.addColorStop(0, '#0e5f3c');
      gg.addColorStop(0.6, '#0f794c');
      gg.addColorStop(1, '#063f27');
      ctx.fillStyle = gg;
      ctx.fillRect(0, grassY, W, H - grassY);

      // Franjas de corte de césped
      ctx.fillStyle = 'rgba(255,255,255,.035)';
      for (let i = 0; i < 8; i++) {
        const y1 = grassY + ((H - grassY) / 8) * i;
        const h1 = (H - grassY) / 8;
        if (i % 2 === 0) ctx.fillRect(0, y1, W, h1);
      }

      // Líneas de la cancha (área grande y punto penal)
      ctx.strokeStyle = 'rgba(255,255,255,.32)';
      ctx.lineWidth = Math.max(2, 3.5 * k);
      ctx.beginPath();
      // Línea de meta
      ctx.moveTo(0, goal.y + goal.h + 6 * k);
      ctx.lineTo(W, goal.y + goal.h + 6 * k);
      ctx.stroke();

      // Área chica
      const boxW = goal.w * 1.35;
      const boxH = (H - (goal.y + goal.h)) * 0.45;
      const boxX = (W - boxW) / 2;
      ctx.strokeStyle = 'rgba(255,255,255,.24)';
      ctx.strokeRect(boxX, goal.y + goal.h + 6 * k, boxW, boxH);

      // Punto del penal
      const spotY = H - 90 * k;
      ctx.fillStyle = '#ffffff';
      U.circle(ctx, W / 2, spotY, 5 * k);
      ctx.fill();

      // Semióvalo del área
      ctx.beginPath();
      ctx.arc(W / 2, spotY, 48 * k, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();

      // Cartel publicitario perimetral de Promoción Team
      const boardY = H * 0.38;
      ctx.fillStyle = '#061726';
      ctx.fillRect(0, boardY, W, 20 * k);
      ctx.strokeStyle = '#2ee39a';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, boardY, W, 20 * k);

      ctx.fillStyle = '#a6f4d0';
      ctx.font = '700 ' + Math.round(11 * k) + 'px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PROMOCIÓN TEAM  ★  MINISTERIO DE SALUD PÚBLICA  ★  ¡SÉ PARTE DEL EQUIPO DE GANADORES!', W / 2, boardY + 10 * k);
    }

    function drawGoal() {
      const { x, y, w, h, depth } = goal;

      // Sombra y profundidad de la red hacia atrás
      ctx.save();
      const backX = x + depth * 0.4;
      const backY = y - depth * 0.35;
      const backW = w - depth * 0.8;
      const backH = h;

      // Fondo oscuro dentro del arco
      const shadowGrad = ctx.createLinearGradient(0, y, 0, y + h);
      shadowGrad.addColorStop(0, 'rgba(0,0,0,.60)');
      shadowGrad.addColorStop(1, 'rgba(0,0,0,.15)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();

      // Malla de la red 3D con deformación física de gol
      ctx.strokeStyle = 'rgba(220, 240, 255, .32)';
      ctx.lineWidth = 1.2;
      const cols = 18, rows = 8;
      const bulgeX = goal.x + goal.w * netBulge.x;
      const bulgeY = goal.y + goal.h * netBulge.y;
      const bPow = netBulge.power;

      // Líneas verticales de la red
      for (let i = 0; i <= cols; i++) {
        const px = x + (w / cols) * i;
        ctx.beginPath();
        for (let j = 0; j <= rows; j++) {
          let py = y + (h / rows) * j;
          let curX = px;
          let curY = py;

          if (bPow > 0) {
            const d = Math.hypot(curX - bulgeX, curY - bulgeY);
            if (d < 70 * k) {
              const f = (1 - d / (70 * k)) * bPow;
              curY -= f * 0.4;
            }
          }

          if (j === 0) ctx.moveTo(curX, curY);
          else ctx.lineTo(curX, curY);
        }
        ctx.stroke();
      }

      // Líneas horizontales de la red
      for (let j = 1; j <= rows; j++) {
        const py = y + (h / rows) * j;
        ctx.beginPath();
        for (let i = 0; i <= cols; i++) {
          let px = x + (w / cols) * i;
          let curX = px;
          let curY = py;

          if (bPow > 0) {
            const d = Math.hypot(curX - bulgeX, curY - bulgeY);
            if (d < 70 * k) {
              const f = (1 - d / (70 * k)) * bPow;
              curY -= f * 0.35;
            }
          }

          if (i === 0) ctx.moveTo(curX, curY);
          else ctx.lineTo(curX, curY);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Postes y travesaño metálicos con relieve y brillo
      const postThickness = Math.max(6, 9 * k);

      // Travesaño superior
      const barGrad = ctx.createLinearGradient(0, y - postThickness / 2, 0, y + postThickness / 2);
      barGrad.addColorStop(0, '#f8fafc');
      barGrad.addColorStop(0.4, '#ffffff');
      barGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = barGrad;
      U.rr(ctx, x - postThickness / 2, y - postThickness / 2, w + postThickness, postThickness, postThickness * 0.3);
      ctx.fill();

      // Poste izquierdo
      const postLeftGrad = ctx.createLinearGradient(x - postThickness / 2, 0, x + postThickness / 2, 0);
      postLeftGrad.addColorStop(0, '#f8fafc');
      postLeftGrad.addColorStop(0.4, '#ffffff');
      postLeftGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = postLeftGrad;
      U.rr(ctx, x - postThickness / 2, y, postThickness, h + 4 * k, postThickness * 0.2);
      ctx.fill();

      // Poste derecho
      const postRightGrad = ctx.createLinearGradient(x + w - postThickness / 2, 0, x + w + postThickness / 2, 0);
      postRightGrad.addColorStop(0, '#64748b');
      postRightGrad.addColorStop(0.6, '#ffffff');
      postRightGrad.addColorStop(1, '#f8fafc');
      ctx.fillStyle = postRightGrad;
      U.rr(ctx, x + w - postThickness / 2, y, postThickness, h + 4 * k, postThickness * 0.2);
      ctx.fill();
    }

    /* ARQUERO REALISTA (postura, buzo, guantes y animación de volada) */
    function drawKeeper() {
      const kw = goal.w * 0.14;
      const kh = goal.h * 0.70;
      const cx = goal.x + goal.w * keeperX;
      const cy = goal.y + goal.h * keeperY;

      ctx.save();
      ctx.translate(cx, cy + (phase === 'aim' ? keeperBounce : 0));
      ctx.rotate(keeperDiveAngle);

      // Sombra en el pasto cuando no está volando muy alto
      if (keeperY > 0.6) {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath();
        ctx.ellipse(0, 8 * k, kw * 0.7, 7 * k, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Piernas del arquero
      ctx.fillStyle = '#0f2742'; // Pantalón
      U.rr(ctx, -kw * 0.38, -kh * 0.40, kw * 0.32, kh * 0.42, 4 * k); ctx.fill();
      U.rr(ctx, kw * 0.06, -kh * 0.40, kw * 0.32, kh * 0.42, 4 * k); ctx.fill();

      // Medias y botines
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, -kw * 0.38, -kh * 0.12, kw * 0.30, kh * 0.14, 3 * k); ctx.fill();
      U.rr(ctx, kw * 0.08, -kh * 0.12, kw * 0.30, kh * 0.14, 3 * k); ctx.fill();

      // Torso / Buzo de arquero (amarillo flúor / negro profesional)
      const jerseyGrad = ctx.createLinearGradient(-kw * 0.5, 0, kw * 0.5, 0);
      jerseyGrad.addColorStop(0, '#facc15');
      jerseyGrad.addColorStop(0.5, '#fef08a');
      jerseyGrad.addColorStop(1, '#eab308');
      ctx.fillStyle = jerseyGrad;
      U.rr(ctx, -kw * 0.52, -kh * 0.88, kw * 1.04, kh * 0.52, 7 * k); ctx.fill();

      // Detalles negros del buzo
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-kw * 0.52, -kh * 0.65, kw * 1.04, 6 * k);
      ctx.fillRect(-kw * 0.12, -kh * 0.88, kw * 0.24, kh * 0.52);

      // Brazos y GUANTES GRANDES DE ARQUERO
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(6, kw * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (phase === 'fly' || phase === 'result') {
        // Brazos estirados hacia la pelota durante la volada
        ctx.moveTo(-kw * 0.45, -kh * 0.80);
        ctx.lineTo(-kw * 1.15, -kh * 0.95);
        ctx.moveTo(kw * 0.45, -kh * 0.80);
        ctx.lineTo(kw * 1.15, -kh * 0.95);
        ctx.stroke();

        // Guantes acolchados
        ctx.fillStyle = '#f97316';
        U.circle(ctx, -kw * 1.18, -kh * 0.96, kw * 0.22); ctx.fill();
        U.circle(ctx, kw * 1.18, -kh * 0.96, kw * 0.22); ctx.fill();
        ctx.fillStyle = '#ffffff';
        U.circle(ctx, -kw * 1.18, -kh * 0.96, kw * 0.12); ctx.fill();
        U.circle(ctx, kw * 1.18, -kh * 0.96, kw * 0.12); ctx.fill();
      } else {
        // Postura de espera atenta
        ctx.moveTo(-kw * 0.45, -kh * 0.78);
        ctx.lineTo(-kw * 0.95, -kh * 0.50);
        ctx.moveTo(kw * 0.45, -kh * 0.78);
        ctx.lineTo(kw * 0.95, -kh * 0.50);
        ctx.stroke();

        // Guantes
        ctx.fillStyle = '#f97316';
        U.circle(ctx, -kw * 0.98, -kh * 0.50, kw * 0.20); ctx.fill();
        U.circle(ctx, kw * 0.98, -kh * 0.50, kw * 0.20); ctx.fill();
      }

      // Cabeza
      ctx.fillStyle = '#f3c9a3';
      U.circle(ctx, 0, -kh * 0.98, kw * 0.28);
      ctx.fill();

      // Pelo
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(0, -kh * 1.02, kw * 0.28, Math.PI, 0);
      ctx.fill();

      ctx.restore();
    }

    /* PELOTA DE FÚTBOL CON TEXTURA 3D REALISTA */
    function drawBall3D(x, y, r, spin, shadowY) {
      ctx.save();
      // Sombra en el césped separada de la pelota cuando vuela
      if (shadowY) {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath();
        ctx.ellipse(x, shadowY, r * 1.1, r * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(x, y);
      ctx.rotate(spin || 0);

      // Esfera con degradado radial realista
      const g = ctx.createRadialGradient(-r * .32, -r * .35, r * .08, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.75, '#e2e8f0');
      g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g;
      U.circle(ctx, 0, 0, r);
      ctx.fill();

      // Pentágonos negros de la pelota de fútbol tradicional
      ctx.fillStyle = '#0f172a';
      U.circle(ctx, 0, 0, r * 0.30);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 / 5) * i;
        U.circle(ctx, Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.16);
        ctx.fill();
      }

      // Brillo especular
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    /* MIRA / DIANA DE PRECISIÓN */
    function drawAimTarget() {
      const tx = goal.x + goal.w * aimX;
      const ty = goal.y + goal.h * aimY;

      ctx.save();
      // Líneas guía sutiles
      ctx.setLineDash([5 * k, 5 * k]);
      ctx.strokeStyle = 'rgba(46, 227, 154, .45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(tx, goal.y);
      ctx.lineTo(tx, goal.y + goal.h);
      ctx.moveTo(goal.x, ty);
      ctx.lineTo(goal.x + goal.w, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      // Diana de puntería con pulsación
      const pulse = Math.sin(U.now() / 140) * 2 * k;
      ctx.strokeStyle = '#2ee39a';
      ctx.lineWidth = 3;
      U.circle(ctx, tx, ty, 15 * k + pulse);
      ctx.stroke();

      ctx.fillStyle = 'rgba(46, 227, 154, .30)';
      U.circle(ctx, tx, ty, 8 * k);
      ctx.fill();

      // Punto central
      ctx.fillStyle = '#ffffff';
      U.circle(ctx, tx, ty, 3 * k);
      ctx.fill();

      // Indicador de ángulo si está en zona de golazo
      const isCorner = (aimX < 0.20 || aimX > 0.80) && (aimY < 0.35 || aimY > 0.75);
      if (isCorner) {
        U.txt(ctx, '¡ÁNGULO! +100 PTS', tx, ty - 22 * k, 12 * k, '#8af5c0', 'center', 900);
      }

      ctx.restore();
    }

    /* PATEADOR EN PRIMER PLANO (CON CHALECO VERDE) */
    function drawShooterForeground() {
      const px = W / 2 - 45 * k;
      const py = H + 10 * k;

      ctx.save();
      // Pierna de apoyo y de tiro con medias del club seleccionado
      ctx.strokeStyle = (kit && kit.shorts) ? kit.shorts : '#1e293b';
      ctx.lineWidth = Math.max(6, 9 * k);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 22 * k, H - 75 * k);
      ctx.stroke();

      // Botín deportivo
      ctx.fillStyle = '#ef4444';
      U.rr(ctx, px + 18 * k, H - 85 * k, 24 * k, 12 * k, 4 * k);
      ctx.fill();

      // Camiseta del club visible
      ctx.fillStyle = kit ? kit.c1 : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px - 70 * k, py);
      ctx.lineTo(px - 22 * k, py - 65 * k);
      ctx.lineTo(px + 14 * k, py);
      ctx.closePath();
      ctx.fill();

      // CHALECO SOLO VERDE (sin blanco) del pateador de Promoción Team
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(px - 60 * k, py);
      ctx.lineTo(px - 20 * k, py - 58 * k);
      ctx.lineTo(px + 10 * k, py);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    /* MARCADOR DE LOS 5 PENALES */
    function drawPenaltyScoreboard() {
      const startX = W / 2 - ((totalShots - 1) * 26 * k) / 2;
      const y = H - 36 * k;

      ctx.save();
      for (let i = 0; i < totalShots; i++) {
        const x = startX + i * 26 * k;
        const result = shotHistory[i];

        if (result === 'goal') {
          ctx.fillStyle = '#22c55e';
          U.circle(ctx, x, y, 9 * k);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 ' + Math.round(11 * k) + 'px "Segoe UI", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⚽', x, y);
        } else if (result === 'save' || result === 'post') {
          ctx.fillStyle = '#ef4444';
          U.circle(ctx, x, y, 9 * k);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 ' + Math.round(11 * k) + 'px "Segoe UI", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('✕', x, y);
        } else {
          // Pendiente
          ctx.strokeStyle = 'rgba(255,255,255,.4)';
          ctx.lineWidth = 2;
          U.circle(ctx, x, y, 8 * k);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.1)';
          ctx.fill();
        }
      }

      // Mensaje de pie o tip
      const tip = tips[tipIndex % tips.length];
      if (tip && phase === 'aim') {
        ctx.globalAlpha = .85;
        U.wrapText(ctx, tip.icon + '  ' + tip.text, W / 2, H - 12 * k, W - 30, 14 * k, Math.max(10, 11 * k), '#cce3f7', 600);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shake > 0.2) ctx.translate(U.rand(-shake, shake), U.rand(-shake, shake));

      drawStadium();
      drawGoal();
      drawKeeper();

      // Fase de apuntar
      if (phase === 'aim') {
        drawAimTarget();
        drawShooterForeground();
        // Pelota en el punto penal lista para ser pateada
        drawBall3D(W / 2, H - 90 * k, 17 * k, 0, H - 85 * k);

        ctx.globalAlpha = .75 + Math.sin(U.now() / 220) * .25;
        U.txt(ctx, '¡TOCÁ PARA REMATAR AL ÁNGULO!', W / 2, H - 130 * k, Math.max(12, 13 * k), '#d9ecff', 'center', 900);
        ctx.globalAlpha = 1;
      }

      // Fase de vuelo de la pelota con física 3D
      if (phase === 'fly' || phase === 'result') {
        const t = U.clamp(flyT / 0.44, 0, 1);
        const e = 1 - Math.pow(1 - t, 3); // deceleración natural

        const startX = W / 2, startY = H - 90 * k;
        let targetX = goal.x + goal.w * shotX;
        let targetY = goal.y + goal.h * shotY;

        // Si pega en el palo o rebota en el arquero
        if (phase === 'result' && (shotOutcome === 'save' || shotOutcome === 'post')) {
          targetX += (shotOutcome === 'post' ? -35 * k : 25 * k);
          targetY += 30 * k;
        }

        const ballX = U.lerp(startX, targetX, e);
        const elevationArc = Math.sin(Math.PI * e) * H * 0.12;
        const ballY = U.lerp(startY, targetY, e) - elevationArc;
        const ballR = U.lerp(17 * k, 8.5 * k, e);
        const shadowY = U.lerp(startY + 5 * k, goal.y + goal.h + 5 * k, e);

        drawBall3D(ballX, ballY, ballR, e * 14, shadowY);
      }

      // Partículas
      sparks.forEach((s) => {
        ctx.globalAlpha = Math.max(0, s.life / s.max);
        ctx.fillStyle = s.color;
        U.circle(ctx, s.x, s.y, s.r);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Toast / Anuncio de gol o atajada
      if (toastT > 0) {
        const a = U.clamp(toastT / 1.15, 0, 1);
        ctx.globalAlpha = Math.min(1, a * 2);
        ctx.save();
        ctx.translate(W / 2, goal.y + goal.h * 0.45);
        const sc = 1 + (1 - a) * 0.35;
        ctx.scale(sc, sc);
        ctx.font = '900 ' + Math.round(40 * k) + 'px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 7 * k;
        ctx.strokeStyle = 'rgba(2, 9, 18, .92)';
        ctx.strokeText(toastTxt, 0, 0);
        ctx.fillStyle = toastColor;
        ctx.fillText(toastTxt, 0, 0);
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      drawPenaltyScoreboard();
      ctx.restore();
      void kit;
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
      onEnd({ score: score, goals: goals, corners: corners, shots: totalShots });
    }

    function tap(e) {
      if (e && e.cancelable) e.preventDefault();
      if (phase === 'aim') shoot();
    }

    function key(e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); }
    }

    function onResize() { if (running) resize(); }

    return {
      start() {
        resize();
        resetAim();
        shotsLeft = totalShots;
        shotHistory = [];
        onHud({ score: 0, lives: shotsLeft, timeLeft: null });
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