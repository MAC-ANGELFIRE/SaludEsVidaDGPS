/* ==========================================================================
   PROMOCIÓN TEAM — Persistencia local (ranking del stand y preferencias)
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

(function () {
  const BFC = window.BFC = window.BFC || {};

  const RANK_KEY = 'bfc.ranking.v1';
  const SET_KEY = 'bfc.settings.v1';
  const MAX_ROWS = 30;
  const memory = {};

  function readRaw(key) {
    try {
      const v = window.localStorage.getItem(key);
      return v === null ? memory[key] || null : v;
    } catch (e) {
      return memory[key] || null;
    }
  }

  function writeRaw(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(key, value);
    } catch (e) { /* modo privado o file:// restringido */ }
  }

  function readJSON(key, fallback) {
    const raw = readRaw(key);
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  BFC.store = {
    /** Ranking: [{ name, score, kit, ts }] ordenado de mayor a menor. */
    getRanking() {
      const list = readJSON(RANK_KEY, []);
      return Array.isArray(list) ? list : [];
    },

    addScore(name, score, kit) {
      const list = this.getRanking();
      const entry = { name: name, score: Math.round(score), kit: kit, ts: Date.now() };
      list.push(entry);
      list.sort((a, b) => b.score - a.score || a.ts - b.ts);
      writeRaw(RANK_KEY, JSON.stringify(list.slice(0, MAX_ROWS)));
      return entry;
    },

    clearRanking() {
      writeRaw(RANK_KEY, JSON.stringify([]));
    },

    top(n) {
      return this.getRanking().slice(0, n || 5);
    },

    positionOf(entry) {
      const list = this.getRanking();
      const i = list.findIndex((r) => r.ts === entry.ts && r.name === entry.name);
      return i < 0 ? null : i + 1;
    },

    /* ---------- Preferencias ---------- */
    getSettings() {
      const s = readJSON(SET_KEY, {});
      return {
        muted: typeof s.muted === 'boolean' ? s.muted : !BFC.CONFIG.kiosk.soundDefault
      };
    },

    saveSettings(patch) {
      const s = Object.assign(this.getSettings(), patch || {});
      writeRaw(SET_KEY, JSON.stringify(s));
      return s;
    }
  };
})();
