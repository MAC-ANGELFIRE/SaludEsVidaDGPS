/* ==========================================================================
   PROMOCIÓN TEAM — Sonido sintetizado (sin archivos externos)
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC = window.BFC || {};

  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.08), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function slide(f1, f2, dur, type, vol) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f1, t0);
    osc.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  BFC.audio = {
    unlock() { try { ensure(); } catch (e) { /* silencio */ } },
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },

    blip() { tone(720, 0.05, 'square', 0.03); },
    good() {
      tone(880, 0.09, 'triangle', 0.07);
      tone(1320, 0.10, 'triangle', 0.05, 0.05);
    },
    great() {
      tone(784, 0.08, 'triangle', 0.07);
      tone(1046, 0.08, 'triangle', 0.07, 0.07);
      tone(1568, 0.12, 'triangle', 0.06, 0.14);
    },
    bad() {
      slide(220, 90, 0.22, 'sawtooth', 0.06);
    },
    jump() { slide(420, 780, 0.12, 'sine', 0.05); },
    kick() { slide(180, 60, 0.09, 'square', 0.09); },
    goal() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.13, 'triangle', 0.07, i * 0.075));
    },
    save() {
      tone(300, 0.12, 'square', 0.05);
      tone(200, 0.18, 'square', 0.05, 0.09);
    },
    whistle() {
      slide(1800, 2200, 0.18, 'triangle', 0.05);
      slide(2200, 1700, 0.22, 'triangle', 0.04);
    },
    tick() { tone(1200, 0.04, 'square', 0.025); },
    win() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.075, i * 0.1));
    },
    powerup() {
      // Efecto Mario Bros al comer frutas y crecer
      const notes = [330, 392, 659, 523, 587, 784, 988, 1318];
      notes.forEach((f, i) => tone(f, 0.09, 'sine', 0.07, i * 0.05));
    },
    invis() {
      // Efecto sigilo / intangibilidad al comer verduras (2 segundos)
      slide(380, 840, 0.18, 'sine', 0.08);
      slide(840, 1150, 0.14, 'triangle', 0.06);
    },
    smash() {
      // Efecto de aplastar obstáculo en modo gigante
      slide(140, 45, 0.22, 'sawtooth', 0.12);
      slide(260, 60, 0.18, 'square', 0.08);
    },
    post() {
      // Pelota pegando en el poste o travesaño (metal)
      tone(1020, 0.14, 'triangle', 0.1);
      tone(480, 0.26, 'sine', 0.09);
    },
    cheer() {
      // Ovación de gol realista
      [440, 554, 659, 880].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.06));
    }
  };
})();
