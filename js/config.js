/* ==========================================================================
   PROMOCIÓN TEAM — Configuración central
   ¡Sé parte del equipo de ganadores!
   ::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::
   ========================================================================== */

window.BFC = window.BFC || {};

BFC.CONFIG = {

  game: {
    name: 'PROMOCIÓN TEAM',
    tagline: '¡Sé parte del equipo de ganadores!'
  },

  /* ---------- Datos institucionales ---------- */
  org: {
    country: 'República del Paraguay',
    ministry: 'Ministerio de Salud Pública y Bienestar Social',
    direction: 'Dirección General de Promoción de la Salud'
  },

  credit: {
    label: 'POWERED BY',
    brand: 'ANGELFIRE',
    author: 'Angel D. Benitez P',
    copyright: '::: TODOS LOS DERECHOS RESERVADOS, POWERED BY ANGELFIRE >Angel D. Benitez P, :::'
  },

  /* ---------- Modo exposición / kiosco ---------- */
  kiosk: {
    autoResetFromResult: 35000,   // ms sin interacción en el resultado -> inicio
    autoResetFromSetup: 45000,    // ms sin interacción en la ficha -> inicio
    autoResetFromRanking: 60000,  // ms sin interacción en el ranking -> inicio
    soundDefault: true
  },

  /* ---------- Duración de cada tiempo (2 minutos base, continúa si no pierde) ---------- */
  rounds: {
    catch:   { duration: 120000 }, // 2 minutos base, sin límite si no pierde 3 vidas
    penalty: { shots: 5 },          // 5 penales
    runner:  { duration: 120000 }  // 2 minutos base, sin límite si no pierde 3 vidas
  },

  /* ---------- Rangos según puntaje total ---------- */
  ranks: [
    { min: 3000, name: 'Campeón Invicto', emoji: '🏆', note: '¡Nivel crack absoluto! Líder del Promoción Team.' },
    { min: 2200, name: 'Ídolo del Equipo', emoji: '⭐', note: '¡Gran rendimiento físico y hábitos saludables!' },
    { min: 1400, name: 'Capitán Saludable', emoji: '💪', note: 'Constancia, agilidad y juego limpio.' },
    { min: 700,  name: 'Titular de Primera', emoji: '👟', note: 'Buen ritmo. ¡Cada día más fuerte!' },
    { min: 0,    name: 'Promesa del Team', emoji: '🧢', note: 'Todo campeón empieza con el primer paso.' }
  ],

  /* ---------- Mensajes de promoción de la salud ---------- */
  tips: [
    { icon: '💧', text: 'Tomá al menos 8 vasos de agua por día, incluso si no tenés sed.' },
    { icon: '🥬', text: 'Comé frutas y verduras de estación todos los días: al menos 5 porciones.' },
    { icon: '🏃', text: 'Movete al menos 30 minutos diarios. Caminar o correr ya cuenta.' },
    { icon: '🧂', text: 'Disminuí la sal y las bebidas azucaradas: protegé tu presión arterial.' },
    { icon: '🚭', text: 'Evitá el tabaco y el humo de segunda mano: respirá aire puro.' },
    { icon: '😴', text: 'Dormí entre 7 y 8 horas. El descanso es parte del entrenamiento.' },
    { icon: '🧼', text: 'Lavate las manos con agua y jabón antes de comer y tras usar el baño.' },
    { icon: '❤️', text: 'Controlá tu presión y glucosa al menos una vez al año.' },
    { icon: '💉', text: 'Vacunate: protegés tu salud y la de toda tu comunidad.' },
    { icon: '🧠', text: 'Cuidá tu bienestar emocional. Jugar en equipo y pedir ayuda suma salud.' },
    { icon: '🦟', text: 'Eliminá criaderos de mosquitos: sin agua estancada no hay dengue.' },
    { icon: '🚗', text: 'Usá casco en moto y cinturón en auto: la seguridad salva vidas.' },
    { icon: '🥗', text: 'Menos ultraprocesados y más alimentos frescos: tu equipo rinde al 100%.' },
    { icon: '☀️', text: 'Protegete del sol intenso entre las 10 y las 16 horas con agua y sombra.' }
  ],

  /* ---------- Nombres al azar ---------- */
  randomNames: [
    'Pynandi', 'Mitaí', 'Sapukái', 'Pombero', 'Karumbé', 'Ñandutí', 'Guaú',
    'Lucho', 'Pipe', 'Toto', 'Beto', 'Tati', 'Chino', 'Flaco', 'Negro',
    'Kure', 'Pipo', 'Nena', 'Coco', 'Tiky', 'Rulo', 'Zurdo', 'Pulga', 'Campeón'
  ],

  /* ---------- Camisetas Oficiales (Olimpia, Cerro Porteño, Albirroja, etc.) ---------- */
  kits: [
    {
      id: 'olimpia',
      name: 'Club Olimpia (Paraguay)',
      shortName: 'Olimpia',
      c1: '#ffffff',
      c2: '#111111',
      pattern: 'horizontal', // La gloriosa franja negra sobre fondo blanco
      shorts: '#111111',
      socks: '#ffffff',
      desc: 'Blanca con la clásica franja negra'
    },
    {
      id: 'cerro',
      name: 'Cerro Porteño (El Ciclón)',
      shortName: 'Cerro Porteño',
      c1: '#0038a8',
      c2: '#c8102e',
      pattern: 'vertical', // Azulgrana a rayas verticales
      shorts: '#002166',
      socks: '#0038a8',
      desc: 'Azulgrana a bastones verticales'
    },
    {
      id: 'albirroja',
      name: 'Selección Paraguaya (Albirroja)',
      shortName: 'Albirroja',
      c1: '#d91e36',
      c2: '#ffffff',
      pattern: 'vertical', // Franjas rojas y blancas
      shorts: '#0038a8',
      socks: '#ffffff',
      desc: 'Albirroja con pantalón azul'
    },
    {
      id: 'guarani',
      name: 'Club Guaraní (El Legendario)',
      shortName: 'Guaraní',
      c1: '#f5c518',
      c2: '#111111',
      pattern: 'vertical',
      shorts: '#111111',
      socks: '#f5c518',
      desc: 'Aurinegro a bastones amarillo y negro'
    },
    {
      id: 'libertad',
      name: 'Club Libertad (Gumarelo)',
      shortName: 'Libertad',
      c1: '#111111',
      c2: '#ffffff',
      pattern: 'vertical',
      shorts: '#111111',
      socks: '#ffffff',
      desc: 'Blanco y negro a bastones'
    },
    {
      id: 'celeste',
      name: 'Alternativa Celeste',
      shortName: 'Celeste',
      c1: '#2f8fe0',
      c2: '#ffffff',
      pattern: 'solid',
      shorts: '#0a233e',
      socks: '#2f8fe0',
      desc: 'Celeste pura con detalles blancos'
    }
  ]
};
