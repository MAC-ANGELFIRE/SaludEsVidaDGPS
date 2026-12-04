/* ==========================================================================
   PROMOCIÓN TEAM — 1er tiempo: "Canasta saludable"
   ¡Sé parte del equipo de ganadores!
   Atrapá agua, frutas, verduras y hábitos saludables; esquivá ultraprocesados.
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC = window.BFC || {};
  BFC.games = BFC.games || {};
  const U = BFC.util;

  const KINDS = [
    // --- Materiales de Vida Saludable (Promoción de la Salud) ---
    { id: 'agua',      healthy: true,  pts: 12, label: 'Agua' },
    { id: 'manzana',   healthy: true,  pts: 10, label: 'Manzana' },
    { id: 'banana',    healthy: true,  pts: 10, label: 'Banana' },
    { id: 'zanahoria', healthy: true,  pts: 11, label: 'Zanahoria' },
    { id: 'brocoli',   healthy: true,  pts: 14, label: 'Brócoli' },
    { id: 'naranja',   healthy: true,  pts: 12, label: 'Naranja' },
    { id: 'frutilla',  healthy: true,  pts: 13, label: 'Frutilla' },
    { id: 'sandia',    healthy: true,  pts: 14, label: 'Sandía' },
    { id: 'aguacate',  healthy: true,  pts: 15, label: 'Palta/Aguacate' },
    { id: 'tomate',    healthy: true,  pts: 11, label: 'Tomate' },
    { id: 'ensalada',  healthy: true,  pts: 16, label: 'Ensalada Fresca' },
    { id: 'ejercicio', healthy: true,  pts: 18, label: 'Actividad Física' },
    { id: 'escudo',    healthy: true,  pts: 20, label: 'Prevención y Salud' },

    // --- Elementos no saludables / obstáculos a esquivar ---
    { id: 'gaseosa',   healthy: false, pts: 0,  label: 'Gaseosa azucarada' },
    { id: 'snack',     healthy: false, pts: 0,  label: 'Snack ultraprocesado' },
    { id: 'cigarro',   healthy: false, pts: 0,  label: 'Cigarrillo/Tabaco' },
    { id: 'caramelo',  healthy: false, pts: 0,  label: 'Golosina con azúcar' },
    { id: 'alcohol',   healthy: false, pts: 0,  label: 'Alcohol' }
  ];

  const HEALTHY = KINDS.filter(k => k.healthy);
  const JUNK = KINDS.filter(k => !k.healthy);

  /* ----------------------------- Dibujos ---------------------------------- */

  const PAINT = {
    agua(ctx, r) {
      ctx.fillStyle = '#bfe9ff';
      U.rr(ctx, -r * .16, -r * .92, r * .32, r * .34, r * .08); ctx.fill();
      ctx.fillStyle = '#0b6fb8';
      U.rr(ctx, -r * .21, -r * 1.02, r * .42, r * .16, r * .06); ctx.fill();
      ctx.fillStyle = '#2f9fe0';
      U.rr(ctx, -r * .38, -r * .62, r * .76, r * 1.42, r * .22); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      U.rr(ctx, -r * .30, -r * .55, r * .16, r * 1.2, r * .08); ctx.fill();
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, -r * .38, -r * .12, r * .76, r * .52, r * .06); ctx.fill();
      ctx.fillStyle = '#1f86c9';
      U.rr(ctx, -r * .26, r * .02, r * .52, r * .10, r * .05); ctx.fill();
      ctx.fillStyle = '#7fd8ff';
      U.rr(ctx, -r * .18, r * .18, r * .36, r * .08, r * .04); ctx.fill();
    },

    manzana(ctx, r) {
      ctx.strokeStyle = '#7a4a25';
      ctx.lineWidth = Math.max(2, r * .12);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * .55);
      ctx.quadraticCurveTo(r * .08, -r * .95, r * .22, -r * 1.02);
      ctx.stroke();
      ctx.fillStyle = '#3fa34d';
      ctx.beginPath();
      ctx.ellipse(r * .38, -r * .88, r * .30, r * .14, -0.5, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * 1.05);
      g.addColorStop(0, '#ff6b6b');
      g.addColorStop(1, '#c81e2d');
      ctx.fillStyle = g;
      U.circle(ctx, 0, r * .08, r * .82);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath();
      ctx.ellipse(-r * .3, -r * .32, r * .18, r * .28, -0.5, 0, Math.PI * 2);
      ctx.fill();
    },

    banana(ctx, r) {
      ctx.fillStyle = '#f7c948';
      ctx.beginPath();
      ctx.moveTo(-r * .82, -r * .34);
      ctx.quadraticCurveTo(-r * .05, r * .88, r * .84, -r * .06);
      ctx.quadraticCurveTo(r * .1, r * .36, -r * .6, -r * .58);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c99a1c';
      ctx.lineWidth = Math.max(1.5, r * .07);
      ctx.stroke();
      ctx.fillStyle = '#8a6a12';
      ctx.beginPath();
      ctx.arc(-r * .76, -r * .46, r * .1, 0, Math.PI * 2);
      ctx.fill();
    },

    zanahoria(ctx, r) {
      ctx.fillStyle = '#4caf50';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * r * .22, -r * .78, r * .14, r * .30, i * .5, 0, Math.PI * 2);
        ctx.fill();
      }
      const g = ctx.createLinearGradient(0, -r * .5, 0, r);
      g.addColorStop(0, '#ff9f43');
      g.addColorStop(1, '#e8621a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-r * .38, -r * .55);
      ctx.quadraticCurveTo(0, -r * .68, r * .38, -r * .55);
      ctx.lineTo(r * .06, r * .95);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,60,10,.45)';
      ctx.lineWidth = Math.max(1, r * .05);
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * .2 + i * r * .06, -r * .38 + i * r * .3);
        ctx.lineTo(r * .16 - i * r * .02, -r * .42 + i * r * .3);
        ctx.stroke();
      }
    },

    brocoli(ctx, r) {
      ctx.fillStyle = '#7cb342';
      U.rr(ctx, -r * .16, -r * .1, r * .32, r * .95, r * .1);
      ctx.fill();
      const blobs = [[-r * .42, -r * .38], [r * .02, -r * .58], [r * .44, -r * .34], [-r * .1, -r * .16], [r * .22, -r * .12]];
      ctx.fillStyle = '#2e7d32';
      blobs.forEach(([x, y]) => {
        U.circle(ctx, x, y, r * .34);
        ctx.fill();
      });
      ctx.fillStyle = 'rgba(140,220,120,.55)';
      blobs.forEach(([x, y]) => {
        U.circle(ctx, x - r * .07, y - r * .1, r * .16);
        ctx.fill();
      });
    },

    naranja(ctx, r) {
      // Naranja con vitamina C
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.ellipse(r * .18, -r * .82, r * .22, r * .10, 0.4, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(-r * .25, -r * .25, r * .1, 0, 0, r * .85);
      g.addColorStop(0, '#ffb347');
      g.addColorStop(1, '#ff7800');
      ctx.fillStyle = g;
      U.circle(ctx, 0, 0, r * .82);
      ctx.fill();
      // Detalles de textura cítrica
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath();
      ctx.ellipse(-r * .28, -r * .3, r * .18, r * .24, -0.4, 0, Math.PI * 2);
      ctx.fill();
    },

    frutilla(ctx, r) {
      // Frutilla antioxidante
      ctx.fillStyle = '#388e3c';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * r * .25, -r * .7, r * .15, r * .25, i * .4, 0, Math.PI * 2);
        ctx.fill();
      }
      const g = ctx.createRadialGradient(-r * .2, -r * .2, r * .1, 0, 0, r * .9);
      g.addColorStop(0, '#ff4d6d');
      g.addColorStop(1, '#c9184a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-r * .55, -r * .45);
      ctx.quadraticCurveTo(0, -r * .6, r * .55, -r * .45);
      ctx.quadraticCurveTo(r * .6, r * .2, 0, r * .85);
      ctx.quadraticCurveTo(-r * .6, r * .2, -r * .55, -r * .45);
      ctx.closePath();
      ctx.fill();
      // Semillitas
      ctx.fillStyle = '#fff3b0';
      const seeds = [[0, -r*.1], [-r*.2, -r*.2], [r*.2, -r*.2], [-r*.25, r*.15], [r*.25, r*.15], [0, r*.35]];
      seeds.forEach(([sx, sy]) => {
        U.circle(ctx, sx, sy, r * .05);
        ctx.fill();
      });
    },

    sandia(ctx, r) {
      // Rodaja de sandía hidratante
      ctx.fillStyle = '#2d6a4f';
      ctx.beginPath();
      ctx.arc(0, -r * .1, r * .85, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#95d5b2';
      ctx.beginPath();
      ctx.arc(0, -r * .1, r * .78, 0.17 * Math.PI, 0.83 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(0, -r * .1, r * .70, 0.19 * Math.PI, 0.81 * Math.PI);
      ctx.closePath();
      ctx.fill();
      // Pepitas negras
      ctx.fillStyle = '#1b1b1b';
      const pep = [[-r*.3, r*.25], [0, r*.35], [r*.3, r*.25], [-r*.15, r*.15], [r*.15, r*.15]];
      pep.forEach(([px, py]) => {
        U.circle(ctx, px, py, r * .05);
        ctx.fill();
      });
    },

    aguacate(ctx, r) {
      // Palta / aguacate
      ctx.fillStyle = '#283618';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * .65, r * .85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a7c957';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * .55, r * .75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e9edc9';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * .42, r * .60, 0, 0, Math.PI * 2);
      ctx.fill();
      // Carozo marrón
      ctx.fillStyle = '#6f4e37';
      U.circle(ctx, 0, r * .15, r * .32);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      U.circle(ctx, -r * .08, r * .08, r * .09);
      ctx.fill();
    },

    tomate(ctx, r) {
      // Tomate fresco
      ctx.fillStyle = '#2d6a4f';
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI * 2 / 4) * i;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * .2, -r * .7 + Math.sin(a) * r * .12, r * .15, r * .08, a, 0, Math.PI * 2);
        ctx.fill();
      }
      const g = ctx.createRadialGradient(-r * .25, -r * .25, r * .1, 0, 0, r * .85);
      g.addColorStop(0, '#ff4d4d');
      g.addColorStop(1, '#cc0000');
      ctx.fillStyle = g;
      U.circle(ctx, 0, 0, r * .82);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath();
      ctx.ellipse(-r * .25, -r * .3, r * .18, r * .22, -0.4, 0, Math.PI * 2);
      ctx.fill();
    },

    ensalada(ctx, r) {
      // Bowl de ensalada
      // Bowl
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(0, r * .05, r * .75, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      U.rr(ctx, -r * .78, r * .02, r * 1.56, r * .14, r * .06); ctx.fill();
      // Hojas verdes
      ctx.fillStyle = '#22c55e';
      U.circle(ctx, -r * .35, -r * .12, r * .30); ctx.fill();
      U.circle(ctx, r * .35, -r * .12, r * .30); ctx.fill();
      ctx.fillStyle = '#16a34a';
      U.circle(ctx, 0, -r * .25, r * .34); ctx.fill();
      // Rodajitas de tomate / zanahoria
      ctx.fillStyle = '#ef4444';
      U.circle(ctx, -r * .15, -r * .15, r * .14); ctx.fill();
      U.circle(ctx, r * .20, -r * .08, r * .12); ctx.fill();
      ctx.fillStyle = '#f97316';
      U.circle(ctx, 0, -r * .05, r * .11); ctx.fill();
    },

    ejercicio(ctx, r) {
      // Mancuerna de actividad física
      ctx.fillStyle = '#94a3b8';
      U.rr(ctx, -r * .7, -r * .12, r * 1.4, r * .24, r * .06); ctx.fill();
      ctx.fillStyle = '#2563eb';
      U.rr(ctx, -r * .85, -r * .55, r * .32, r * 1.1, r * .1); ctx.fill();
      U.rr(ctx, r * .53, -r * .55, r * .32, r * 1.1, r * .1); ctx.fill();
      ctx.fillStyle = '#60a5fa';
      U.rr(ctx, -r * .8, -r * .45, r * .12, r * .9, r * .04); ctx.fill();
      U.rr(ctx, r * .58, -r * .45, r * .12, r * .9, r * .04); ctx.fill();
    },

    escudo(ctx, r) {
      // Escudo de Promoción y Salud
      const g = ctx.createLinearGradient(0, -r * .8, 0, r * .8);
      g.addColorStop(0, '#22c55e');
      g.addColorStop(1, '#059669');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -r * .8);
      ctx.lineTo(r * .7, -r * .4);
      ctx.lineTo(r * .6, r * .3);
      ctx.lineTo(0, r * .85);
      ctx.lineTo(-r * .6, r * .3);
      ctx.lineTo(-r * .7, -r * .4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, r * .1);
      ctx.stroke();
      // Cruz de salud blanca
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-r * .12, -r * .45, r * .24, r * .65);
      ctx.fillRect(-r * .35, -r * .24, r * .70, r * .24);
    },

    gaseosa(ctx, r) {
      ctx.fillStyle = '#b8c2cc';
      U.rr(ctx, -r * .34, -r * .92, r * .68, r * .18, r * .07); ctx.fill();
      const g = ctx.createLinearGradient(-r * .34, 0, r * .34, 0);
      g.addColorStop(0, '#d81f30');
      g.addColorStop(.5, '#ff4d5e');
      g.addColorStop(1, '#a80f1e');
      ctx.fillStyle = g;
      U.rr(ctx, -r * .34, -r * .80, r * .68, r * 1.62, r * .14); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.fillRect(-r * .34, -r * .18, r * .68, r * .44);
      ctx.fillStyle = '#d81f30';
      ctx.fillRect(-r * .22, -r * .06, r * .44, r * .09);
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(-r * .24, -r * .74, r * .1, r * 1.5);
    },

    snack(ctx, r) {
      ctx.fillStyle = '#f2b632';
      ctx.beginPath();
      ctx.moveTo(-r * .52, -r * .8);
      ctx.lineTo(r * .52, -r * .8);
      ctx.lineTo(r * .44, r * .82);
      ctx.lineTo(-r * .44, r * .82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e09b1a';
      ctx.fillRect(-r * .52, -r * .98, r * 1.04, r * .2);
      ctx.fillStyle = '#8a5a00';
      U.circle(ctx, 0, r * .12, r * .22);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(-r * .22, -r * .2, r * .12, r * .34, .4, 0, Math.PI * 2);
      ctx.fill();
    },

    cigarro(ctx, r) {
      ctx.fillStyle = '#e8e2d8';
      U.rr(ctx, -r * .62, -r * .22, r * 1.24, r * .34, r * .06);
      ctx.fill();
      ctx.fillStyle = '#c98b3a';
      U.rr(ctx, -r * .62, -r * .22, r * .22, r * .34, r * .06);
      ctx.fill();
      ctx.fillStyle = '#8c8c8c';
      U.rr(ctx, r * .5, -r * .2, r * .14, r * .3, r * .04);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,200,210,.55)';
      U.circle(ctx, r * .74, -r * .48, r * .14); ctx.fill();
      U.circle(ctx, r * .9, -r * .74, r * .1); ctx.fill();
    },

    caramelo(ctx, r) {
      ctx.fillStyle = '#e04fa8';
      ctx.beginPath();
      ctx.moveTo(-r * .9, -r * .42);
      ctx.lineTo(-r * .32, -r * .1);
      ctx.lineTo(-r * .32, r * .16);
      ctx.lineTo(-r * .9, r * .48);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * .9, -r * .42);
      ctx.lineTo(r * .32, -r * .1);
      ctx.lineTo(r * .32, r * .16);
      ctx.lineTo(r * .9, r * .48);
      ctx.closePath();
      ctx.fill();
      const g = ctx.createRadialGradient(-r * .15, -r * .2, r * .05, 0, 0, r * .5);
      g.addColorStop(0, '#ff9ad5');
      g.addColorStop(1, '#c2187e');
      ctx.fillStyle = g;
      U.circle(ctx, 0, 0, r * .42);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.beginPath();
      ctx.ellipse(-r * .14, -r * .14, r * .1, r * .16, -.4, 0, Math.PI * 2);
      ctx.fill();
    },

    alcohol(ctx, r) {
      // Botella de alcohol a evitar
      ctx.fillStyle = '#64748b';
      U.rr(ctx, -r * .16, -r * .95, r * .32, r * .3, r * .06); ctx.fill();
      ctx.fillStyle = '#991b1b';
      U.rr(ctx, -r * .36, -r * .65, r * .72, r * 1.5, r * .16); ctx.fill();
      // Etiqueta tachada
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, -r * .30, -r * .2, r * .60, r * .6, r * .06); ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(2, r * .1);
      ctx.beginPath();
      ctx.moveTo(-r * .22, -r * .12);
      ctx.lineTo(r * .22, r * .32);
      ctx.moveTo(r * .22, -r * .12);
      ctx.lineTo(-r * .22, r * .32);
      ctx.stroke();
    }
  };

  /* ------------------------------- Juego ---------------------------------- */

  BFC.games.catch = function (canvas, opts) {
    opts = opts || {};
    // Duración de base: 120s (2 minutos). El juego no termina si el usuario no pierde las 3 vidas.
    const baseDuration = (opts.duration || BFC.CONFIG.rounds.catch.duration) / 1000;
    const onHud = opts.onHud || function () {};
    const onEnd = opts.onEnd || function () {};
    const kit = opts.kit || BFC.CONFIG.kits[0];

    let ctx, W, H, k = 1;
    const field = { x: 0, w: 0 };
    let raf = 0, running = false, last = 0, elapsed = 0, hudAcc = 0;
    let items = [], pops = [], sparks = [];
    // Barra más fina (no tan ancha, solo un poco más fina, no muy fina)
    let basket = { x: 0, tx: 0, w: 140, h: 20, y: 0 };
    let score = 0, lives = 3, combo = 0, bestCombo = 0, caught = 0, junk = 0;
    let spawnAcc = 0, shake = 0, flash = 0, ending = 0;

    function resize() {
      const fit = U.fit(canvas);
      ctx = fit.ctx; W = fit.W; H = fit.H;
      const fieldW = Math.min(W, H * 1.08);
      field.x = (W - fieldW) / 2;
      field.w = fieldW;
      k = Math.max(0.6, Math.min(1.85, fieldW / 430));

      // Barra reducida respecto al original (antes 0.34, ahora 0.22): más fina y precisa
      basket.w = U.clamp(fieldW * 0.22, 75, 160);
      basket.h = 20 * k;
      basket.y = H - 68 * k;
      basket.x = U.clamp(basket.x || W / 2, field.x + basket.w / 2, field.x + fieldW - basket.w / 2);
      basket.tx = basket.x;
    }

    function spawn() {
      const r = U.rand(16, 21) * k;
      // 70% alimentos saludables, 30% ultraprocesados/dañinos
      const healthy = Math.random() < 0.70;
      const kind = healthy ? U.pick(HEALTHY) : U.pick(JUNK);
      const progress = U.clamp(elapsed / baseDuration, 0, 1.5);

      items.push({
        x: U.rand(field.x + r + 8, field.x + field.w - r - 8),
        y: -r - 10,
        r: r,
        vy: (140 + U.rand(0, 70) + Math.min(progress, 2.0) * 120) * k,
        rot: U.rand(-0.4, 0.4),
        vr: U.rand(-1.2, 1.2),
        kind: kind
      });
    }

    function burst(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        sparks.push({
          x: x, y: y,
          vx: U.rand(-140, 140) * k,
          vy: U.rand(-220, 40) * k,
          life: U.rand(0.3, 0.7),
          max: 0.7,
          r: U.rand(2, 5) * k,
          color: color
        });
      }
    }

    function popup(x, y, text, color) {
      pops.push({ x: x, y: y, text: text, color: color, life: 0.9, max: 0.9 });
    }

    function update(dt) {
      if (ending > 0) {
        ending -= dt;
        if (ending <= 0) finish();
        return;
      }

      elapsed += dt;

      basket.x += (basket.tx - basket.x) * Math.min(1, dt * 16);

      spawnAcc += dt;
      const progress = U.clamp(elapsed / baseDuration, 0, 1.5);
      const interval = U.lerp(0.52, 0.28, Math.min(progress, 1.0));
      if (spawnAcc >= interval) {
        spawnAcc = 0;
        spawn();
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * dt;
        it.rot += it.vr * dt;

        const bx = basket.x - basket.w / 2;
        const hitX = it.x > bx - it.r * 0.55 && it.x < bx + basket.w + it.r * 0.55;
        const hitY = it.y + it.r * 0.7 > basket.y && it.y - it.r * 0.7 < basket.y + basket.h + 6;

        if (hitX && hitY) {
          items.splice(i, 1);
          if (it.kind.healthy) {
            combo++;
            bestCombo = Math.max(bestCombo, combo);
            caught++;
            const mult = 1 + Math.min(2.5, Math.floor(combo / 5) * 0.5);
            const gain = Math.round(it.kind.pts * mult);
            score += gain;
            popup(it.x, basket.y - 18, '+' + gain, '#8af5c0');
            burst(it.x, basket.y - 6, '#2ee39a', 8);
            if (combo > 0 && combo % 5 === 0) BFC.audio.great(); else BFC.audio.good();
          } else {
            combo = 0;
            lives--;
            junk++;
            score = Math.max(0, score - 20);
            popup(it.x, basket.y - 18, '¡Uy! -1 Vida', '#ff7d8c');
            burst(it.x, basket.y - 6, '#ff5a6e', 12);
            shake = 12 * k;
            flash = 0.45;
            BFC.audio.bad();
            if (navigator.vibrate) navigator.vibrate(50);
          }
          continue;
        }

        if (it.y - it.r > H + 20) {
          items.splice(i, 1);
          if (it.kind.healthy) combo = 0;
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 620 * k * dt;
        s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }

      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.y -= 60 * k * dt;
        p.life -= dt;
        if (p.life <= 0) pops.splice(i, 1);
      }

      shake = Math.max(0, shake - 40 * dt);
      flash = Math.max(0, flash - dt * 2.2);

      // CONDICIÓN CLAVE: El juego continúa sin parar hasta perder 3 vidas.
      // Supera los 2 minutos sin detenerse si el usuario no pierde!
      if (lives <= 0 && ending <= 0) {
        ending = 0.75;
      }

      hudAcc += dt;
      if (hudAcc > 0.08) {
        hudAcc = 0;
        const timeLeft = Math.max(0, baseDuration - elapsed);
        onHud({
          score: score,
          lives: Math.max(0, lives),
          timeLeft: timeLeft,
          timeTotal: baseDuration,
          overtime: elapsed > baseDuration,
          combo: combo
        });
      }
    }

    function drawBackground() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#092138');
      g.addColorStop(.60, '#06192d');
      g.addColorStop(1, '#030f1c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Luces del estadio
      ctx.save();
      ctx.globalAlpha = .12;
      for (let i = 0; i < 3; i++) {
        const lx = W * (0.2 + i * 0.3);
        const rg = ctx.createRadialGradient(lx, -40, 10, lx, -40, H * 0.85);
        rg.addColorStop(0, '#bfe6ff');
        rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();

      // Cancha central
      if (field.w > 0) {
        ctx.fillStyle = 'rgba(255,255,255,.025)';
        ctx.fillRect(field.x, 0, field.w, H);
        ctx.strokeStyle = 'rgba(255,255,255,.11)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(field.x, 0); ctx.lineTo(field.x, H);
        ctx.moveTo(field.x + field.w, 0); ctx.lineTo(field.x + field.w, H);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.06)';
        ctx.setLineDash([10, 16]);
        ctx.beginPath();
        ctx.moveTo(field.x + field.w / 2, 0);
        ctx.lineTo(field.x + field.w / 2, H);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Césped
      const grassY = H * 0.82;
      ctx.fillStyle = '#0f7149';
      ctx.fillRect(0, grassY, W, H - grassY);
      ctx.fillStyle = 'rgba(255,255,255,.04)';
      for (let i = 0; i < 10; i++) {
        if (i % 2 === 0) ctx.fillRect((W / 10) * i, grassY, W / 10, H - grassY);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.20)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, grassY);
      ctx.lineTo(W, grassY);
      ctx.stroke();
    }

    function drawBoards() {
      if (field.x < 70) return;
      const msgs = [
        'PROMOCIÓN TEAM',
        '¡SÉ PARTE DEL EQUIPO DE GANADORES!',
        'MINISTERIO DE SALUD PÚBLICA Y BIENESTAR SOCIAL',
        'PROMOCIÓN DE LA SALUD',
        'TOMÁ AGUA',
        '5 PORCIONES DE FRUTAS Y VERDURAS',
        'ACTIVIDAD FÍSICA DIARIA'
      ];
      const txt = msgs.join('   •   ');
      ctx.save();
      ctx.globalAlpha = .16;
      ctx.fillStyle = '#2ee39a';
      ctx.font = '800 ' + Math.round(12 * k) + 'px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.save();
      ctx.translate(field.x * 0.5, H * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(txt, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(W - field.x * 0.5, H * 0.5);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(txt, 0, 0);
      ctx.restore();
      ctx.restore();
    }

    /* PERSONAJE CON CHALECO VERDE sosteniendo la canasta */
    function drawCharacterWithVest() {
      const cx = basket.x;
      const baseY = H - 8 * k;
      const moveDiff = basket.tx - basket.x;
      const walk = Math.sin(elapsed * 12) * Math.min(1, Math.abs(moveDiff) * 0.08);

      ctx.save();
      // Sombra del personaje
      ctx.fillStyle = 'rgba(0,0,0,.36)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 2 * k, 18 * k, 6 * k, 0, 0, Math.PI * 2);
      ctx.fill();

      // Piernas con animación de paso
      ctx.strokeStyle = '#12283d';
      ctx.lineWidth = Math.max(3, 4.5 * k);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 5 * k, baseY - 20 * k);
      ctx.lineTo(cx - 7 * k + walk * 8 * k, baseY);
      ctx.moveTo(cx + 5 * k, baseY - 20 * k);
      ctx.lineTo(cx + 7 * k - walk * 8 * k, baseY);
      ctx.stroke();

      // Zapatillas deportivas
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, cx - 11 * k + walk * 8 * k, baseY - 5 * k, 9 * k, 5 * k, 2 * k); ctx.fill();
      U.rr(ctx, cx + 3 * k - walk * 8 * k, baseY - 5 * k, 9 * k, 5 * k, 2 * k); ctx.fill();

      // Shorts del club seleccionado
      ctx.fillStyle = (kit && kit.shorts) ? kit.shorts : '#0a233b';
      U.rr(ctx, cx - 10 * k, baseY - 25 * k, 20 * k, 10 * k, 3 * k); ctx.fill();

      // Remera del club seleccionado (Olimpia, Cerro Porteño, Albirroja, etc.)
      const rx = cx - 11 * k, ry = baseY - 44 * k, rw = 22 * k, rh = 20 * k;
      if (kit && kit.pattern === 'horizontal') {
        // OLIMPIA: Blanca con la gloriosa franja negra en el pecho
        ctx.fillStyle = '#ffffff';
        U.rr(ctx, rx, ry, rw, rh, 5 * k); ctx.fill();
        ctx.fillStyle = '#111111';
        ctx.fillRect(rx, ry + rh * 0.35, rw, rh * 0.32);
      } else if (kit && kit.pattern === 'vertical') {
        // CERRO PORTEÑO / ALBIRROJA: Rayas verticales
        ctx.fillStyle = kit.c1;
        U.rr(ctx, rx, ry, rw, rh, 5 * k); ctx.fill();
        ctx.fillStyle = kit.c2;
        ctx.fillRect(rx + rw * 0.25, ry, rw * 0.25, rh);
        ctx.fillRect(rx + rw * 0.75, ry, rw * 0.25, rh);
      } else {
        ctx.fillStyle = kit ? kit.c1 : '#ffffff';
        U.rr(ctx, rx, ry, rw, rh, 5 * k); ctx.fill();
      }

      // CHALECO SOLO VERDE (sin blanco) DE PROMOCIÓN DE LA SALUD
      const gv = ctx.createLinearGradient(0, baseY - 44 * k, 0, baseY - 24 * k);
      gv.addColorStop(0, '#10b981');
      gv.addColorStop(1, '#047857');
      ctx.fillStyle = gv;
      // Chaleco pechera pura verde
      U.rr(ctx, cx - 12 * k, baseY - 43 * k, 24 * k, 19 * k, 4 * k); ctx.fill();

      // Cuello del chaleco verde mostrando la camiseta del club
      ctx.fillStyle = kit ? kit.c1 : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx - 4 * k, baseY - 43 * k);
      ctx.lineTo(cx, baseY - 38 * k);
      ctx.lineTo(cx + 4 * k, baseY - 43 * k);
      ctx.closePath();
      ctx.fill();

      // Insignia médica / de salud discreta en verde más oscuro
      ctx.fillStyle = '#065f38';
      U.circle(ctx, cx - 6 * k, baseY - 35 * k, 2.5 * k); ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.fillRect(cx - 7 * k, baseY - 35.7 * k, 2 * k, 1.4 * k);
      ctx.fillRect(cx - 6.7 * k, baseY - 36.5 * k, 1.4 * k, 3 * k);

      // Brazos levantados sosteniendo la canasta
      ctx.strokeStyle = '#f3c9a3';
      ctx.lineWidth = Math.max(3, 4 * k);
      ctx.beginPath();
      ctx.moveTo(cx - 10 * k, baseY - 40 * k);
      ctx.lineTo(basket.x - basket.w * 0.35, basket.y + basket.h + 2 * k);
      ctx.moveTo(cx + 10 * k, baseY - 40 * k);
      ctx.lineTo(basket.x + basket.w * 0.35, basket.y + basket.h + 2 * k);
      ctx.stroke();

      // Cabeza
      ctx.fillStyle = '#f3c9a3';
      U.circle(ctx, cx, baseY - 51 * k, 8 * k); ctx.fill();

      // Gorra deportiva VERDE institucional
      ctx.fillStyle = '#0b9756';
      ctx.beginPath();
      ctx.arc(cx, baseY - 53 * k, 8 * k, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(cx - 3 * k, baseY - 54 * k, 12 * k, 3 * k);

      // Rostro
      ctx.fillStyle = '#102030';
      U.circle(ctx, cx + 2 * k, baseY - 51 * k, 1.2 * k); ctx.fill();
      U.circle(ctx, cx + 5 * k, baseY - 51 * k, 1.2 * k); ctx.fill();
      ctx.strokeStyle = '#102030';
      ctx.lineWidth = 1.2 * k;
      ctx.beginPath();
      ctx.arc(cx + 3.5 * k, baseY - 49 * k, 2.2 * k, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      ctx.restore();
    }

    function drawBasket() {
      // Primero dibujamos el personaje con chaleco verde que sostiene la barra
      drawCharacterWithVest();

      const bx = basket.x - basket.w / 2;
      const by = basket.y;

      ctx.save();
      // Sombra
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      U.rr(ctx, bx + 4, by + 6, basket.w, basket.h, 8 * k);
      ctx.fill();

      // Cuerpo de la canasta (más fina y estilizada)
      const g = ctx.createLinearGradient(0, by, 0, by + basket.h);
      g.addColorStop(0, '#10b981');
      g.addColorStop(1, '#047857');
      ctx.fillStyle = g;
      U.rr(ctx, bx, by, basket.w, basket.h, 7 * k);
      ctx.fill();

      // Borde superior brillante
      ctx.fillStyle = '#ffffff';
      U.rr(ctx, bx - 2, by - 3, basket.w + 4, 6 * k, 3 * k);
      ctx.fill();

      // Franja dorada de ganador
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx, by + basket.h * 0.45, basket.w, 4 * k);

      // Franjas de red
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 6; i++) {
        const x = bx + (basket.w / 6) * i;
        ctx.beginPath();
        ctx.moveTo(x, by + 4);
        ctx.lineTo(x, by + basket.h);
        ctx.stroke();
      }

      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shake > 0.2) {
        ctx.translate(U.rand(-shake, shake), U.rand(-shake, shake));
      }
      drawBackground();
      drawBoards();

      items.forEach((it) => {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        ctx.shadowColor = 'rgba(0,0,0,.45)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        if (PAINT[it.kind.id]) {
          PAINT[it.kind.id](ctx, it.r);
        } else {
          PAINT.agua(ctx, it.r);
        }
        ctx.restore();
      });

      sparks.forEach((s) => {
        ctx.globalAlpha = Math.max(0, s.life / s.max);
        ctx.fillStyle = s.color;
        U.circle(ctx, s.x, s.y, s.r);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      drawBasket();

      pops.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        U.txt(ctx, p.text, p.x, p.y, 20 * k, p.color, 'center', 900);
      });
      ctx.globalAlpha = 1;

      if (combo >= 3) {
        const mult = 1 + Math.min(2.5, Math.floor(combo / 5) * 0.5);
        U.txt(ctx, '¡COMBO x' + mult.toFixed(1) + '!', W / 2, 26 * k, 15 * k, '#8af5c0', 'center', 800);
      }

      if (elapsed > baseDuration) {
        const overSec = Math.floor(elapsed - baseDuration);
        U.txt(ctx, '⭐ TIEMPO EXTRA +' + overSec + 's (MODO INVICTO) ⭐', W / 2, 48 * k, 13 * k, '#fbbf24', 'center', 800);
      }

      if (flash > 0) {
        ctx.fillStyle = 'rgba(255,60,80,' + (flash * 0.35) + ')';
        ctx.fillRect(0, 0, W, H);
      }

      if (elapsed < 3.2) {
        ctx.globalAlpha = Math.min(1, 3.2 - elapsed);
        U.txt(ctx, '¡Atrapá salud, esquivá lo dañino!', W / 2, H * 0.16, 17 * k, 'rgba(255,255,255,.9)', 'center', 700);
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
      onEnd({ score: score, lives: Math.max(0, lives), caught: caught, junk: junk, bestCombo: bestCombo, time: elapsed });
    }

    function pointer(e) {
      const rect = canvas.getBoundingClientRect();
      basket.tx = U.clamp(e.clientX - rect.left, field.x + basket.w / 2, field.x + field.w - basket.w / 2);
      if (e.cancelable) e.preventDefault();
    }

    function key(e) {
      if (e.key === 'ArrowLeft') basket.tx = U.clamp(basket.tx - 46, field.x + basket.w / 2, field.x + field.w - basket.w / 2);
      if (e.key === 'ArrowRight') basket.tx = U.clamp(basket.tx + 46, field.x + basket.w / 2, field.x + field.w - basket.w / 2);
    }

    function onResize() { if (running) resize(); }

    return {
      start() {
        resize();
        basket.x = W / 2;
        basket.tx = W / 2;
        onHud({ score: 0, lives: 3, timeLeft: baseDuration, timeTotal: baseDuration });
        canvas.addEventListener('pointerdown', pointer);
        canvas.addEventListener('pointermove', pointer);
        window.addEventListener('keydown', key);
        window.addEventListener('resize', onResize);
        running = true;
        last = 0;
        raf = requestAnimationFrame(loop);
      },
      stop() {
        running = false;
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', pointer);
        canvas.removeEventListener('pointermove', pointer);
        window.removeEventListener('keydown', key);
        window.removeEventListener('resize', onResize);
      }
    };
  };
})();