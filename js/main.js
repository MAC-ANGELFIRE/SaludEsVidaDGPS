/* ==========================================================================
   PROMOCIÓN TEAM — Flujo del juego (pantallas, tiempos, ranking, modo kiosco)
   ¡Sé parte del equipo de ganadores!
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC;
  const U = BFC.util;
  const C = BFC.CONFIG;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const el = {
    screens: $$('.screen'),
    overlay: $('#overlay'),
    ovKicker: $('#ov-kicker'),
    ovTitle: $('#ov-title'),
    ovDesc: $('#ov-desc'),
    ovTip: $('#ov-tip'),
    ovBtn: $('#ov-btn'),
    ovCount: $('#ov-count'),

    hudRound: $('#hud-round'),
    hudTitle: $('#hud-title'),
    hudTimer: $('#hud-timer'),
    hudScore: $('#hud-score'),
    hudLives: $('#hud-lives'),

    canvas: $('#canvas'),

    inputName: $('#input-name'),
    kits: $('#kits'),
    ticker: $('#ticker'),
    attractTop: $('#attract-top'),

    resEmoji: $('#res-emoji'),
    resRank: $('#res-rank'),
    resScore: $('#res-score'),
    resPlayer: $('#res-player'),
    resBreakdown: $('#res-breakdown'),
    resTip: $('#res-tip'),
    resTop: $('#res-top'),
    autoNote: $('#auto-note'),

    rankingList: $('#ranking-list'),

    btnSound: $('#btn-sound'),
    btnFull: $('#btn-full')
  };

  const ROUNDS = [
    {
      key: 'catch',
      unit: 'heart',
      tag: '1er tiempo',
      title: 'Canasta saludable',
      desc: 'Mové la canasta con el <b>personaje del chaleco verde</b>. Atrapá agua, frutas, verduras y actividad física; esquivá ultraprocesados.',
      tip: '💡 2 minutos base: si no perdés tus 3 vidas podés seguir jugando sin parar y acumular récords.'
    },
    {
      key: 'penalty',
      unit: 'ball',
      tag: '2do tiempo',
      title: 'Penales de la salud',
      desc: '<b>Cinco penales realistas</b>. Apuntá con la mira bidimensional a los ángulos superiores y superá la volada del arquero.',
      tip: '💡 Los golazos al ángulo valen 100 puntos y desatan la ovación.'
    },
    {
      key: 'runner',
      unit: 'heart',
      tag: '3er tiempo',
      title: 'Carrera final',
      desc: '¡Desafío extremo: <b>solo 1 vida</b>! Saltá con la camiseta de tu club y el <b>chaleco solo verde</b>. Las <b>verduras te hacen invisible por 2 segundos</b> para atravesar obstáculos, y las frutas te hacen gigante.',
      tip: '💡 Máxima atención: ¡un solo choque y se termina! Atrapá zanahorias y brócoli para hacerte invisible 2 segundos.'
    }
  ];

  const state = { name: '', kit: 0, scores: { catch: 0, penalty: 0, runner: 0 }, round: 0, entry: null };
  let current = 'attract';
  let activeGame = null;
  let idleMs = 0;
  let idleTimer = null;
  let cdTimer = null;
  let ovTimer = null;
  let resultTimer = null;
  let wakeLock = null;

  /* ------------------------------ Pantallas ------------------------------- */

  function show(id) {
    el.screens.forEach(s => s.classList.toggle('is-active', s.id === 'screen-' + id));
    current = id;
    if (id === 'attract') {
      renderTop(el.attractTop, 4);
      armIdle(0);
    } else if (id === 'setup') {
      armIdle(C.kiosk.autoResetFromSetup);
    } else if (id === 'result') {
      armIdle(C.kiosk.autoResetFromResult);
    } else if (id === 'ranking') {
      armIdle(C.kiosk.autoResetFromRanking);
    } else {
      armIdle(0);
    }
  }

  function goAttract() {
    clearTimers();
    stopGame();
    hideOverlay();
    state.scores = { catch: 0, penalty: 0, runner: 0 };
    state.entry = null;
    el.autoNote.textContent = '';
    show('attract');
  }

  function clearTimers() {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
    if (ovTimer) { clearTimeout(ovTimer); ovTimer = null; }
    if (resultTimer) { clearInterval(resultTimer); resultTimer = null; }
  }

  function armIdle(ms) {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    idleMs = ms || 0;
    if (!idleMs) return;
    idleTimer = setTimeout(() => {
      if (current !== 'attract') goAttract();
    }, idleMs);
  }

  /* -------------------------------- Overlay ------------------------------- */

  function showOverlay(o) {
    el.ovKicker.textContent = o.kicker || '';
    el.ovTitle.innerHTML = o.title || '';
    el.ovDesc.innerHTML = o.desc || '';
    el.ovTip.textContent = o.tip || '';
    el.ovTip.style.display = o.tip ? '' : 'none';
    el.ovBtn.textContent = o.btn || 'CONTINUAR';
    el.ovBtn.onclick = o.onBtn || hideOverlay;
    el.ovCount.classList.remove('is-on');
    el.ovCount.textContent = '';
    el.overlay.classList.remove('is-hidden');
    if (o.tip) {
      el.ovTip.classList.add('is-empty');
      void el.ovTip.offsetWidth;
      el.ovTip.classList.remove('is-empty');
    }
  }

  function hideOverlay() {
    el.overlay.classList.add('is-hidden');
    el.ovCount.classList.remove('is-on');
  }

  function countdown(done) {
    const steps = ['3', '2', '1', '¡YA!'];
    let i = 0;
    el.ovBtn.onclick = null;
    el.ovCount.textContent = steps[0];
    el.ovCount.classList.add('is-on');
    BFC.audio.tick();
    cdTimer = setInterval(() => {
      i++;
      if (i >= steps.length) {
        clearInterval(cdTimer);
        cdTimer = null;
        hideOverlay();
        done();
        return;
      }
      el.ovCount.textContent = steps[i];
      el.ovCount.classList.remove('is-on');
      void el.ovCount.offsetWidth;
      el.ovCount.classList.add('is-on');
      if (i === 3) BFC.audio.whistle(); else BFC.audio.tick();
    }, 620);
  }

  /* --------------------------------- HUD ---------------------------------- */

  function renderLives(n, unit) {
    const full = unit === 'ball' ? '⚽' : '❤️';
    const empty = unit === 'ball' ? '◌' : '🖤';
    const isRunner = ROUNDS[state.round] && ROUNDS[state.round].key === 'runner';
    const total = unit === 'ball' ? 5 : (isRunner ? 1 : 3);
    let out = '';
    for (let i = 0; i < total; i++) out += i < n ? full : empty;
    el.hudLives.textContent = out;
  }

  function updateHud(h) {
    if (typeof h.score === 'number') el.hudScore.textContent = U.fmt(h.score);
    if (typeof h.lives === 'number') renderLives(h.lives, ROUNDS[state.round].unit);
    if (h.timeLeft == null || !h.timeTotal) {
      el.hudTimer.style.width = '0%';
      el.hudTimer.classList.remove('is-low');
      el.hudTimer.classList.remove('is-overtime');
      el.hudTimer.closest('.hud-timer').classList.add('is-off');
    } else {
      if (h.overtime) {
        el.hudTimer.style.width = '100%';
        el.hudTimer.classList.remove('is-low');
        el.hudTimer.classList.add('is-overtime');
      } else {
        const pct = Math.max(0, Math.min(100, (h.timeLeft / h.timeTotal) * 100));
        el.hudTimer.style.width = pct + '%';
        el.hudTimer.classList.toggle('is-low', pct < 26);
        el.hudTimer.classList.remove('is-overtime');
      }
      el.hudTimer.closest('.hud-timer').classList.remove('is-off');
    }
  }

  function resetHud(round) {
    el.hudRound.textContent = round.tag;
    el.hudTitle.textContent = round.title;
    el.hudScore.textContent = '0';
    const initialLives = round.unit === 'ball' ? 5 : (round.key === 'runner' ? 1 : 3);
    renderLives(initialLives, round.unit);
    el.hudTimer.style.width = '100%';
    el.hudTimer.classList.remove('is-low');
    el.hudTimer.classList.remove('is-overtime');
  }

  /* ------------------------------- Partida -------------------------------- */

  function startSession() {
    state.scores = { catch: 0, penalty: 0, runner: 0 };
    state.entry = null;
    state.round = 0;
    beginRound(0);
  }

  function beginRound(i) {
    clearTimers();
    stopGame();
    state.round = i;
    const round = ROUNDS[i];
    resetHud(round);
    show('play');
    showOverlay({
      kicker: round.tag + ' · ' + (i + 1) + ' de 3',
      title: round.title,
      desc: round.desc,
      tip: round.tip,
      btn: 'TOCÁ PARA EMPEZAR',
      onBtn: () => {
        el.ovBtn.onclick = null;
        countdown(() => launch(i));
      }
    });
  }

  function launch(i) {
    const round = ROUNDS[i];
    const kit = C.kits[state.kit];
    const gameCfg = {
      kit: kit,
      tips: C.tips,
      duration: C.rounds[round.key] ? C.rounds[round.key].duration : undefined,
      shots: C.rounds[round.key] ? C.rounds[round.key].shots : undefined,
      onHud: updateHud,
      onEnd: (res) => roundEnd(i, res)
    };
    stopGame();
    activeGame = BFC.games[round.key](el.canvas, gameCfg);
    activeGame.start();
    BFC.audio.blip();
  }

  function stopGame() {
    if (activeGame) {
      try { activeGame.stop(); } catch (e) { /* noop */ }
      activeGame = null;
    }
  }

  function roundEnd(i, res) {
    stopGame();
    const round = ROUNDS[i];
    const pts = Math.round(res.score || 0);
    state.scores[round.key] = pts;
    const isLast = i === ROUNDS.length - 1;
    const total = totalScore();

    showOverlay({
      kicker: 'Fin del ' + round.tag,
      title: '+' + U.fmt(pts) + ' pts',
      desc: isLast
        ? 'Último tiempo cerrado. Total del partido: <b>' + U.fmt(total) + ' puntos</b>.'
        : 'Buen tiempo. Llevás <b>' + U.fmt(total) + ' puntos</b> en el partido.',
      tip: pickTip(i),
      btn: isLast ? 'VER RESULTADO' : 'SEGUIR JUGANDO',
      onBtn: () => {
        if (isLast) showResult();
        else beginRound(i + 1);
      }
    });

    ovTimer = setTimeout(() => {
      if (isLast) showResult();
      else beginRound(i + 1);
    }, 9000);
  }

  function pickTip(seed) {
    const t = C.tips[(seed * 3 + 1) % C.tips.length];
    return t.icon + ' ' + t.text;
  }

  function totalScore() {
    return state.scores.catch + state.scores.penalty + state.scores.runner;
  }

  function rankFor(total) {
    for (let i = 0; i < C.ranks.length; i++) {
      if (total >= C.ranks[i].min) return C.ranks[i];
    }
    return C.ranks[C.ranks.length - 1];
  }

  function showResult() {
    clearTimers();
    stopGame();
    hideOverlay();

    const total = totalScore();
    const rank = rankFor(total);

    el.resEmoji.textContent = rank.emoji;
    el.resRank.textContent = rank.name;
    el.resScore.textContent = U.fmt(total);
    el.resPlayer.textContent = (state.name || 'Jugador') + ' · ' + C.kits[state.kit].name + ' · ' + rank.note;

    el.resBreakdown.innerHTML = [
      { k: 'catch', label: 'Canasta' },
      { k: 'penalty', label: 'Penales' },
      { k: 'runner', label: 'Carrera' }
    ].map(r => '<div class="bd-item"><b>' + U.fmt(state.scores[r.k]) + '</b><span>' + r.label + '</span></div>').join('');

    const tipRes = C.tips[total % C.tips.length];
    el.resTip.textContent = tipRes.text;

    state.entry = BFC.store.addScore(state.name || 'Jugador', total, state.kit);
    renderTop(el.resTop, 5, state.entry.ts);

    if (total >= 1050) BFC.audio.win(); else BFC.audio.whistle();

    show('result');
    startResultCountdown(C.kiosk.autoResetFromResult);
  }

  function startResultCountdown(ms) {
    if (resultTimer) clearInterval(resultTimer);
    let left = Math.round(ms / 1000);
    el.autoNote.textContent = 'El stand vuelve al inicio en ' + left + ' s';
    resultTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(resultTimer);
        resultTimer = null;
        el.autoNote.textContent = '';
        if (current === 'result') goAttract();
        return;
      }
      el.autoNote.textContent = 'El stand vuelve al inicio en ' + left + ' s';
    }, 1000);
  }

  /* ------------------------------- Ranking -------------------------------- */

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderTop(container, n, highlightTs) {
    if (!container) return;
    const list = BFC.store.top(n);
    if (!list.length) {
      container.innerHTML = '<div class="top-empty">Todavía nadie jugó. ¡Estrená el ranking!</div>';
      return;
    }
    container.innerHTML = list.map((r, i) => (
      '<div class="top-row' + (highlightTs && r.ts === highlightTs ? ' is-you' : '') + '">' +
      '<span class="top-pos">' + (i + 1) + '</span>' +
      '<span class="top-name">' + esc(r.name) + '</span>' +
      '<span class="top-pts">' + U.fmt(r.score) + '</span>' +
      '</div>'
    )).join('');
  }

  function renderFullRanking() {
    const list = BFC.store.getRanking();
    if (!list.length) {
      el.rankingList.innerHTML = '<div class="top-empty">El ranking está vacío. ¡Jugá el primer partido!</div>';
      return;
    }
    el.rankingList.innerHTML = list.slice(0, 12).map((r, i) => {
      const kit = C.kits[r.kit] || C.kits[0];
      const hora = new Date(r.ts).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' });
      return '<div class="rank-row' + (state.entry && r.ts === state.entry.ts ? ' is-you' : '') + '">' +
        '<span class="pos">' + (i + 1) + '</span>' +
        '<span class="nm"><i style="background:' + kit.c1 + '"></i><span>' + esc(r.name) + '</span></span>' +
        '<span class="pt">' + U.fmt(r.score) + '<span class="dt">' + hora + '</span></span>' +
        '</div>';
    }).join('');
  }

  /* -------------------------------- Setup --------------------------------- */

  function renderKits() {
    el.kits.innerHTML = C.kits.map((kit, i) => {
      let previewStyle = '';
      if (kit.pattern === 'horizontal') {
        // Olimpia: blanca con la gloriosa franja negra
        previewStyle = 'background: #ffffff; background-image: linear-gradient(180deg, #ffffff 0 32%, #111111 32% 66%, #ffffff 66% 100%); border: 1px solid rgba(0,0,0,.35);';
      } else if (kit.pattern === 'vertical') {
        // Cerro Porteño o Albirroja: bastones verticales
        previewStyle = 'background: repeating-linear-gradient(90deg, ' + kit.c1 + ' 0 11px, ' + kit.c2 + ' 11px 22px);';
      } else {
        previewStyle = 'background: ' + kit.c1 + ';';
      }

      return (
        '<button class="kit-card' + (i === state.kit ? ' is-active' : '') + '" data-kit="' + i + '" ' +
        'aria-label="Camiseta ' + kit.name + '">' +
        '<div class="kit-preview" style="' + previewStyle + '">' +
        (kit.id === 'olimpia' ? '<span class="kit-badge-star">★</span>' : '') +
        '</div>' +
        '<span class="kit-card-name">' + esc(kit.shortName) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderTicker() {
    const items = C.tips.map(t => '<span>' + t.icon + ' <b>' + esc(t.text) + '</b></span>').join('');
    el.ticker.innerHTML = items + items;
  }

  function randomName() {
    return U.pick(C.randomNames);
  }

  /* ------------------------------ Interacción ------------------------------ */

  function bind() {
    $('#btn-play').addEventListener('click', () => {
      BFC.audio.unlock();
      BFC.audio.blip();
      el.inputName.value = el.inputName.value || '';
      show('setup');
      setTimeout(() => { try { el.inputName.focus(); } catch (e) {} }, 250);
    });

    $('#btn-dice').addEventListener('click', () => {
      el.inputName.value = randomName();
      BFC.audio.blip();
    });

    el.kits.addEventListener('click', (e) => {
      const b = e.target.closest('.kit-card') || e.target.closest('.kit');
      if (!b) return;
      state.kit = parseInt(b.dataset.kit, 10) || 0;
      $$('.kit-card, .kit', el.kits).forEach(k => k.classList.toggle('is-active', k === b));
      BFC.audio.blip();
    });

    $('#btn-kickoff').addEventListener('click', kickoff);
    el.inputName.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); kickoff(); }
    });

    $('#btn-back-attract').addEventListener('click', goAttract);

    $('#btn-again').addEventListener('click', () => { BFC.audio.blip(); startSession(); });
    $('#btn-ranking').addEventListener('click', () => { renderFullRanking(); show('ranking'); });
    $('#btn-close-ranking').addEventListener('click', () => {
      if (state.entry) show('result'); else show('attract');
    });
    $('#btn-clear-ranking').addEventListener('click', () => {
      if (window.confirm('¿Borrar todo el ranking del stand?')) {
        BFC.store.clearRanking();
        renderFullRanking();
        renderTop(el.attractTop, 4);
      }
    });

    el.btnSound.addEventListener('click', () => {
      const muted = !BFC.audio.isMuted();
      BFC.audio.setMuted(muted);
      el.btnSound.textContent = muted ? '🔇' : '🔊';
      BFC.store.saveSettings({ muted: muted });
      if (!muted) BFC.audio.blip();
    });

    el.btnFull.addEventListener('click', toggleFullscreen);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') goAttract();
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    });

    document.addEventListener('pointerdown', () => {
      BFC.audio.unlock();
      requestWakeLock();
      if (idleMs) armIdle(idleMs);
    }, { capture: true });

    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function kickoff() {
    const raw = (el.inputName.value || '').trim();
    state.name = (raw || randomName()).slice(0, 12);
    el.inputName.value = state.name;
    BFC.audio.unlock();
    BFC.audio.whistle();
    startSession();
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        if (p && p.catch) p.catch(() => {});
      } else {
        document.exitFullscreen();
      }
    } catch (e) { /* no soportado */ }
  }

  async function requestWakeLock() {
    if (wakeLock || !('wakeLock' in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) { wakeLock = null; }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') requestWakeLock();
  });

  /* --------------------------------- Init --------------------------------- */

  function init() {
    const settings = BFC.store.getSettings();
    BFC.audio.setMuted(settings.muted);
    el.btnSound.textContent = settings.muted ? '🔇' : '🔊';

    renderKits();
    renderTicker();
    renderTop(el.attractTop, 4);
    bind();
    show('attract');
    debugRoute();
  }

  /* ------------ Modo demo / QA: ?screen=play|result|setup|ranking --------- */

  function debugRoute() {
    let name = '';
    try {
      name = new URLSearchParams(window.location.search).get('screen') || '';
    } catch (e) { return; }
    if (!name) return;

    const params = new URLSearchParams(window.location.search);

    if (params.get('measure')) {
      setTimeout(() => {
        const r = (sel) => {
          const e = document.querySelector(sel);
          if (!e) return null;
          const b = e.getBoundingClientRect();
          return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
        };
        const out = {
          vw: window.innerWidth,
          vh: window.innerHeight,
          dpr: window.devicePixelRatio,
          app: r('.app'),
          screens: r('.screens'),
          screen: r('.screen.is-active'),
          grid: r('.attract-grid'),
          side: r('.attract-side'),
          stage: r('.stage'),
          canvas: r('#canvas'),
          canvasAttr: [el.canvas.width, el.canvas.height],
          hud: r('.hud')
        };
        const pre = document.createElement('pre');
        pre.id = 'qa-out';
        pre.textContent = JSON.stringify(out);
        pre.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;font-size:9px;color:#0f0;background:#000;padding:4px;max-width:100%';
        document.body.appendChild(pre);
        document.title = 'QA ' + JSON.stringify(out);
      }, 900);
    }

    // Congela el tiempo tras N cuadros (solo para capturas de QA).
    const frames = parseInt(params.get('frames') || '0', 10);
    if (frames > 0) {
      const rafOrig = window.requestAnimationFrame.bind(window);
      let count = 0;
      let base = null;
      window.requestAnimationFrame = function (cb) {
        return rafOrig(function (ts) {
          if (base === null) base = ts;
          count++;
          const capped = Math.min(ts, base + frames * 16.7);
          cb(capped - base);
        });
      };
    }

    state.name = 'Pynandi';
    state.kit = 2;
    state.scores = { catch: 420, penalty: 180, runner: 310 };

    setTimeout(() => {
      if (name === 'setup') {
        renderKits();
        el.inputName.value = 'Pynandi';
        show('setup');
      } else if (name === 'play') {
        const round = parseInt(params.get('round') || '0', 10);
        if (params.get('auto')) {
          state.round = round;
          resetHud(ROUNDS[round]);
          show('play');
          setTimeout(() => launch(round), 60);
        } else {
          beginRound(round);
        }
      } else if (name === 'result') {
        showResult();
      } else if (name === 'ranking') {
        BFC.store.addScore('Pynandi', 910, 2);
        BFC.store.addScore('Mitaí', 780, 0);
        BFC.store.addScore('Karumbé', 655, 1);
        BFC.store.addScore('Toto', 540, 3);
        BFC.store.addScore('Ñandutí', 385, 4);
        renderFullRanking();
        show('ranking');
      }
    }, 120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  BFC.app = { goAttract, startSession, show, state };
})();
