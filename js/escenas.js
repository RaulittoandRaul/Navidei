/* Misión Papá Noel (versión 3) — las escenas: qué se ve, dónde está la cámara
   y qué gesto hace cada personaje. Ahora la historia va en tres vídeos:
     v1  el rapto y la llamada de los Reyes        (QR 1)
     v2  la estrella, la montaña y el resto de la carta (QR 5)
     v3  el Grinch, la confesión y el final        (QR 7, después de los nudos)
   más el mensaje del QR bonus. Los tiempos se cuelgan de las frases
   (js/audio-datos.js), que conservan el nombre que tenían en la versión 2. */
(function () {
  const E = window.ESCENAS = window.ESCENAS || {};
  const { lerp, clamp, suave } = window.MOTOR;
  const MIS = window.MISION || {};
  const pulso = (t, a, b, sube = .4, baja = .4) => Math.min(suave((t - a) / sube), 1 - suave((t - b) / baja));
  const rotular = (ctx, texto, on) => { if (ctx.rotulo.textContent !== texto) ctx.rotulo.textContent = texto; ctx.rotulo.style.opacity = on.toFixed(2); };
  const op = (el, v) => { if (el) el.setAttribute('opacity', clamp(v).toFixed(2)); };
  const reyes = (g, m, b) => [['gaspar', ...g], ['baltasar', ...b], ['melchor', ...m]];

  /* ================= Vídeo 1: la carta a medias, el rapto y los Reyes ================= */
  const PN1 = [500, 1070, 1];
  E.v1 = {
    sets: {
      taller: { deco: 'taller', pj: [['papanoel', ...PN1]] },
      oriente: { deco: 'oriente', pj: reyes([248, 1040, .8], [500, 1058, .88], [752, 1040, .8]) }
    },
    camaras: { ventana: [246, 390, 2.0], carta: [480, 1080, 1.6], grupo: [500, 760, 1.16] },
    planos: [
      { en: 0, set: 'taller', cam: [500, 625, 1], a: [500, 740, 1.3], dur: 8 },
      { en: 'e1b', set: 'taller', cam: 'papanoel', trans: 'suave', tdur: 1.6 },
      { en: 'e1b', cuando: 'fin', d: .3, set: 'taller', cam: [500, 700, 1.3] },
      { en: 'e1d', d: -.7, set: 'taller', cam: 'ventana', trans: 'suave', tdur: .9 },
      { en: 'e1e', set: 'taller', cam: 'papanoel' },
      { en: 'e1e', cuando: 'fin', d: .05, set: 'taller', cam: [420, 640, 1.1] },
      { en: 'e1f', d: -.4, set: 'taller', cam: 'carta', trans: 'suave', tdur: 1.4 },
      { en: 'e1g', d: -1.0, set: 'oriente', cam: [500, 600, 1.0], a: 'grupo', dur: 3.2 },
      { en: 'e1g', d: 2.6, set: 'oriente', cam: 'melchor', trans: 'suave', tdur: 1.0 },
      { en: 'e1h', set: 'oriente', cam: 'gaspar' },
      { en: 'e1i', set: 'oriente', cam: 'baltasar' },
      { en: 'e1j', set: 'oriente', cam: 'grupo' },
      { en: 'e1j', d: 2.2, set: 'oriente', cam: 'gaspar', trans: 'suave', tdur: .8 },
      { en: 'e1k', set: 'oriente', cam: 'melchor' },
      { en: 'e1l', set: 'oriente', cam: 'baltasar', trans: 'suave', tdur: .9 },
      { en: 'e1m', set: 'oriente', cam: 'grupo', trans: 'suave', tdur: .8 }
    ],
    gestos: {
      e1a: [{ pj: 'papanoel', g: 'escribe', mira: [0, .7], desde: .4 }],
      e1b: [{ pj: 'papanoel', g: 'escribe', mira: [0, .7], hasta: .25 }, { pj: 'papanoel', g: 'explica', mira: [0, .1], sonrisa: .5, desde: .25, hasta: .8 }, { pj: 'papanoel', g: 'escribe', mira: [0, .7], desde: .8 }],
      e1c: [{ pj: 'papanoel', g: 'miedo', mira: [-1, -.3], cejas: 1.2, parpado: .1 }],
      e1d: [{ pj: 'papanoel', g: 'miedo', mira: [-1, -.4], cejas: 1.3, parpado: .05 }],
      e1e: [{ pj: 'papanoel', g: 'arriba', mira: [-1, -.5], cejas: 1.4, parpado: .05 }],
      e1g: [{ pj: 'melchor', g: 'saludo', sonrisa: .6, hasta: .55 }, { pj: 'melchor', g: 'pecho', desde: .6 }, { pj: 'gaspar', g: 'abre', sonrisa: .5, hasta: .5 }, { pj: 'baltasar', g: 'abre', sonrisa: .5, hasta: .5 }],
      e1h: [{ pj: 'gaspar', g: 'pecho', sonrisa: .6 }],
      e1i: [{ pj: 'baltasar', g: 'pecho', hasta: .3 }, { pj: 'baltasar', g: 'abre', desde: .42, cejas: .8 }],
      e1j: [{ pj: 'gaspar', g: 'explica', hasta: .66 }, { pj: 'gaspar', g: 'arriba', desde: .7, cejas: 1 }],
      e1k: [{ pj: 'melchor', g: 'explica', hasta: .55 }, { pj: 'melchor', g: 'pecho', sonrisa: .5, desde: .7 }],
      e1l: [{ pj: 'baltasar', g: 'explicaI', sonrisa: .4, hasta: .55 }, { pj: 'baltasar', g: 'abre', sonrisa: .5, desde: .6 }],
      e1m: [{ pj: 'gaspar', g: 'senala', hasta: .55 }, { pj: 'gaspar', g: 'arriba', feliz: 1, sonrisa: .8, desde: .62 }, { pj: 'melchor', g: 'abre', sonrisa: .6, desde: .62 }, { pj: 'baltasar', g: 'abre', sonrisa: .6, desde: .66 }]
    },
    temblor(t, T) {
      const golpe = T('e1e').t1 + .05, apagon = T('e1b').t1 + .35;
      return Math.max(1 - clamp((t - golpe) / .6), 0) * (t >= golpe ? 1 : 0) + (t >= apagon && t < apagon + .35 ? .35 : 0);
    },
    negro(t, T) {
      const a = T('e1f').t1 + .1, b = T('e1g').t0 - .9;
      return Math.min(suave((t - a) / .5), 1 - suave((t - b) / .8));
    },
    pintar(t, ctx) {
      const { T, pjDe, $ } = ctx;
      const chispa = T('e1b').t1 - .15, apagon = T('e1b').t1 + .35;
      let osc = 0;
      if (t >= chispa && t < apagon) osc = .15 + .45 * Math.abs(Math.sin(t * 37) * Math.sin(t * 13));
      else if (t >= apagon) osc = .74;
      const taller = ctx.sets.taller.g;
      op(taller.querySelector('#taller-oscuro'), osc);
      taller.classList.toggle('apagado', t >= apagon || (t >= chispa && Math.sin(t * 41) > .2));
      // la sombra en la ventana
      const s0 = T('e1d').t0 - .8, s1 = T('e1e').t1 + .45;
      op(taller.querySelector('#taller-sombra'), pulso(t, s0, s1, .8, .25));
      // se llevan a Papá Noel
      const p = pjDe.taller.papanoel, golpe = T('e1e').t1 + .05, [x0, y0, e0] = PN1;
      if (t < golpe) { const tiembla = t > T('e1c').t0 ? Math.sin(t * 30) * 1.2 : 0; p.mostrar(true); p.colocar(x0, y0, e0, tiembla ? ` rotate(${tiembla.toFixed(2)})` : ''); }
      else {
        const k = clamp((t - golpe) / .35);
        if (k < 1) { p.mostrar(true); p.colocar(lerp(x0, 170, k * k), lerp(y0, 700, k), e0 * (1 - .55 * k), ` rotate(${(-50 * k).toFixed(1)})`); }
        else p.mostrar(false);
      }
      rotular(ctx, t < T('e1f').t1 ? 'Polo Norte · Hace unos días' : 'Mientras tanto, en Oriente…',
        t < T('e1f').t1 ? pulso(t, .6, T('e1a').t0 + 2.6, .6, .6) : pulso(t, T('e1f').t1 + .5, T('e1g').t0 + 1.2, .5, .7));
    }
  };

  /* ================= Vídeo 2: la estrella, la montaña perdida y el resto de la carta ================= */
  const lineasCarta = [
    ['…algo muy especial.', 0], ['Me ha dicho que me llegaría', 2.0], ['cuando menos me lo esperase.', 3.2],
    ['Así que, pase lo que pase,', 5.6], ['no dejes de buscarme.', 7.8], ['Un abrazo enorme,', 9.8],
    ['Papá Noel', 11.1, 1], ['P. D.: si estás leyendo esto, es que', 12.8], ['el plan del secuestrador no le', 15.5], ['está saliendo tan bien como cree.', 16.6]
  ];
  E.v2 = {
    sets: {
      colinas: { deco: 'colinas', pj: reyes([242, 1062, .8], [500, 1078, .86], [758, 1062, .8]) },
      montana: { deco: 'montana', pj: reyes([205, 1062, .78], [448, 1078, .84], [688, 1062, .78]) }
    },
    camaras: { estrella: [660, 300, 1.7], papel: [830, 700, 2.6], cabana: [575, 290, 2.6], grupo: [460, 800, 1.3] },
    sinSub: ['e5c'],
    encima: `<g id="e5-carta" opacity="0" transform="translate(500 600) rotate(-2)">
      <rect x="-700" y="-800" width="1400" height="1600" fill="#050814" opacity=".78"/>
      <path d="M-400 -360 l40 14 l36 -12 l44 16 l30 -14 l48 12 l40 -16 l36 14 l44 -12 l30 14 l46 -16 l40 12 l38 -14 l48 16 L400 -360 L400 404 L-400 404 Z" fill="#fffaf0" stroke="#c8b89a" stroke-width="4"/>
      <path d="M-400 404 L400 404" stroke="#e8dcc0" stroke-width="10"/>
      <g font-family="Caveat, 'Segoe Script', cursive" font-weight="700" fill="#3a2a5a">
        ${lineasCarta.map(([txt, , firma], i) => `<text class="e5-linea" x="${firma ? 80 : -360}" y="${-292 + i * 74}" font-size="${firma ? 76 : 62}" fill="${firma ? '#b0182a' : '#3a2a5a'}" opacity="0">${txt}</text>`).join('')}
      </g></g>`,
    planos: [
      { en: 0, set: 'colinas', cam: 'estrella', a: 'todo', dur: 7 },
      { en: 'e4b', set: 'colinas', cam: 'melchor', trans: 'suave', tdur: 1 },
      { en: 'e4b', d: 4.5, set: 'colinas', cam: 'estrella', trans: 'suave', tdur: 1.1 },
      { en: 'e5a', d: -.75, set: 'montana', cam: [500, 625, 1], a: 'papel', dur: 5.2 },
      { en: 'e5b', set: 'montana', cam: 'gaspar', trans: 'suave', tdur: .8 },
      { en: 'e5c', d: -.3, set: 'montana', cam: [560, 430, 1.5], trans: 'suave', tdur: .8 },
      { en: 'e5d', set: 'montana', cam: 'melchor' },
      { en: 'e5e', set: 'montana', cam: 'baltasar' },
      { en: 'e5e', d: 1.6, set: 'montana', cam: 'cabana', trans: 'suave', tdur: 1.3 },
      { en: 'e5f', set: 'montana', cam: 'gaspar' },
      { en: 'e5g', set: 'montana', cam: 'melchor' },
      { en: 'e5g', d: 2.3, set: 'montana', cam: 'grupo', trans: 'suave', tdur: 1.1 }
    ],
    gestos: {
      e4a: [{ pj: 'melchor', g: 'default', mira: [.5, -1] }, { pj: 'gaspar', g: 'default', mira: [.7, -1] }, { pj: 'baltasar', g: 'default', mira: [-.2, -1] }],
      e4b: [{ pj: 'melchor', g: 'explica', hasta: .58 }, { pj: 'melchor', g: 'senala', mira: [.6, -1], sonrisa: .5, desde: .62, mantiene: 1 },
        { pj: 'gaspar', g: 'default', mira: [.7, -1], desde: .62, mantiene: 1 }, { pj: 'baltasar', g: 'default', mira: [-.2, -1], desde: .62, mantiene: 1 }],
      e5a: [{ pj: 'gaspar', g: 'default', mira: [1, -.3] }, { pj: 'melchor', g: 'default', mira: [1, -.3] }, { pj: 'baltasar', g: 'default', mira: [1, -.4] }],
      e5b: [{ pj: 'gaspar', g: 'senala', mira: [1, -.5], hasta: .5 }, { pj: 'gaspar', g: 'arriba', cejas: 1, sonrisa: .7, desde: .55 }],
      e5d: [{ pj: 'melchor', g: 'abre', cejas: 1.1, mira: [0, 0] }],
      e5e: [{ pj: 'baltasar', g: 'senalaI', mira: [-.6, -1], hasta: .8 }],
      e5f: [{ pj: 'gaspar', g: 'jarras', cejas: .9, inclina: 5 }],
      e5g: [{ pj: 'melchor', g: 'explica', sonrisa: .4, hasta: .45 }, { pj: 'melchor', g: 'abre', mira: [0, 0], sonrisa: .7, desde: .5, mantiene: 2 }]
    },
    negro(t, T) { return pulso(t, T('e4b').t1 + .05, T('e5a').t0 - .7, .35, .5); },
    pintar(t, ctx) {
      const { T, sets, encima } = ctx;
      // la estrella: el rayo busca… y se queda fijo señalando la montaña
      const col = sets.colinas.g, rayo = col.querySelector('#colinas-rayo'), c0 = T('e4b').t0 + 3.6, fija = T('e4b').t0 + 5.2;
      let a = 0, o = 0;
      if (t >= c0) {
        const k = suave((t - fija) / 1.0);
        a = (1 - k) * (30 * Math.sin(t * 2.7) + 12 * Math.sin(t * 6.1));
        o = lerp(.55 + .35 * Math.abs(Math.sin(t * 9)), .95, k);
      }
      rayo.setAttribute('opacity', o.toFixed(2));
      rayo.setAttribute('transform', `rotate(${a.toFixed(1)} 650 210)`);
      op(col.querySelector('#colinas-brillo'), suave((t - fija - .6) / .6) * (.55 + .25 * Math.sin(t * 4)));
      // el resto de la carta, que se va escribiendo con la voz de Papá Noel
      const L = T('e5c'), carta = encima.querySelector('#e5-carta');
      const vis = pulso(t, L.t0 - .3, L.t1 + .6, .6, .5);
      carta.setAttribute('opacity', vis.toFixed(2));
      if (vis > 0) encima.querySelectorAll('.e5-linea').forEach((el, i) => el.setAttribute('opacity', suave((t - L.t0 - lineasCarta[i][1] + .15) / .45).toFixed(2)));
      sets.montana.g.querySelector('#montana-papel').setAttribute('transform', `translate(830 700) rotate(${(-10 + 3 * Math.sin(t * 1.7)).toFixed(1)})`);
      rotular(ctx, 'La montaña perdida', pulso(t, T('e5a').t0 - .2, T('e5a').t0 + 3.4, .6, .6));
    }
  };

  /* ================= Vídeo 3: el Grinch, la confesión y el final ================= */
  const GR3 = [500, 1150, 1], GOLPE = .47;
  const nota = [...(MIS.notaLineas || ['la carta de verdad está', 'escondida']).map(x => [x, 0]), [MIS.notaDestacado || 'debajo de la caja.', 1], ...(MIS.notaFin || ['Quita el papel de regalo', 'con mucho cuidado.']).map(x => [x, 0])];
  let yN = -214;
  const notaTxt = nota.map(([txt, gordo], i) => { yN += gordo ? 92 : (i && nota[i - 1][1] ? 98 : 76); return `<text x="-318" y="${yN}"${gordo ? ' font-size="88" fill="#b0182a"' : ''}>${txt}</text>`; }).join('');
  E.v3 = {
    defs: `<filter id="fSilueta" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix id="fSilMat" type="matrix" values="0 0 0 0 .02 0 0 0 0 .03 0 0 0 0 .06 0 0 0 1 0"/></filter>`,
    sets: {
      cabana: { deco: 'cabanaDentro', pj: [['gaspar', 122, 1100, .68], ['melchor', 322, 1092, .72], ['baltasar', 872, 1100, .68], ['papanoel', 606, 1108, .84]],
        extra: window.ARTE.cuerdaSuelta(770, 1196) + window.ARTE.cabanaVelo },
      puerta: { deco: 'umbral', pj: [['grinch', ...GR3]],
        extra: `<g id="umbral-puerta"><rect x="164" y="190" width="672" height="1080" fill="#2a1c14"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${164 + i * 96} 190 V1270" stroke="#120a06" stroke-width="4"/>`).join('')}<circle cx="790" cy="720" r="14" fill="#8a8a92"/></g>` },
      fiesta: { deco: 'cabanaDentro', pj: [['melchor', 162, 1036, .7], ['gaspar', 334, 1044, .7], ['baltasar', 676, 1044, .7], ['grinch', 850, 1040, .66], ['papanoel', 506, 1050, .74]],
        extra: `<g transform="translate(0 206)">${window.ARTE.mesaRoscon()}</g>` + window.ARTE.cabanaVelo }
    },
    camaras: { silla: [640, 900, 1.7], grupo: [500, 800, 1.25], puertaLejos: [500, 660, 1.05], cerca: [500, 760, 2.0], fiesta: [500, 660, 1.05] },
    base: { papanoel: { g: 'default', sonrisa: .5 }, melchor: { g: 'default', sonrisa: .4 }, gaspar: { g: 'default', sonrisa: .4 }, baltasar: { g: 'default', sonrisa: .4 } },
    encima: `
      <g id="e8-sobre" opacity="0">
        <rect x="-210" y="-135" width="420" height="270" rx="10" fill="#f6ecd4" stroke="#8a7a5a" stroke-width="5"/>
        <path d="M-210 -135 L0 30 L210 -135" fill="#efe0bc" stroke="#8a7a5a" stroke-width="5" stroke-linejoin="round"/>
        <circle cy="20" r="40" fill="#b0182a" stroke="#6a0a14" stroke-width="4"/>
        <path d="M0 -6 l7 15 l16 2 l-12 11 l4 16 l-15 -8 l-15 8 l4 -16 l-12 -11 l16 -2 Z" fill="#f5c242"/>
      </g>
      <g id="e8-nota" opacity="0">
        <rect x="-700" y="-900" width="1400" height="1800" fill="#050814" opacity=".5"/>
        <rect x="-370" y="-330" width="740" height="660" rx="8" fill="#fffaf0" stroke="#c8b89a" stroke-width="5"/>
        <rect x="-370" y="-330" width="740" height="16" fill="#d62f3f" opacity=".85"/><rect x="-370" y="314" width="740" height="16" fill="#1d7a55" opacity=".85"/>
        <g font-family="Caveat, 'Segoe Script', cursive" font-weight="700" fill="#3a2a5a" font-size="66">
          <text x="-318" y="-214" font-size="78" fill="#b0182a">Natalia:</text>
          ${notaTxt}
        </g>
        <path d="M232 222 c0 -30 46 -30 46 0 c0 -30 46 -30 46 0 c0 36 -46 56 -46 70 c0 -14 -46 -34 -46 -70 Z" fill="#d62f3f" stroke="#7a0a16" stroke-width="4"/>
      </g>`,
    planos: [
      { en: 0, set: 'cabana', cam: 'silla', a: 'grupo', dur: 5.2 },
      { en: 'e8b', set: 'cabana', cam: 'papanoel', trans: 'suave', tdur: .8 },
      { en: 'e8b', cuando: 'fin', d: .1, set: 'cabana', cam: 'grupo' },
      { en: 'e7b', d: -1.2, set: 'puerta', cam: 'puertaLejos' },
      { en: 'e7b', d: .1, set: 'puerta', cam: 'grinch', trans: 'suave', tdur: .9 },
      { en: 'e7c', set: 'cabana', cam: 'gaspar' },
      { en: 'e8c', set: 'puerta', cam: 'grinch' },
      { en: 'e8d', set: 'puerta', cam: 'cerca', trans: 'suave', tdur: 1.4 },
      { en: 'e8e', set: 'cabana', cam: 'papanoel' },
      { en: 'e8g', set: 'fiesta', cam: 'melchor' },
      { en: 'e8h', set: 'fiesta', cam: 'gaspar' },
      { en: 'e8i', set: 'fiesta', cam: 'baltasar' },
      { en: 'e8j', set: 'fiesta', cam: 'grinch' },
      { en: 'e8k', d: -.3, set: 'fiesta', cam: 'fiesta', trans: 'suave', tdur: .8 }
    ],
    gestos: {
      e8a: [{ pj: 'papanoel', g: 'abre', desde: .5, mira: [0, 0], sonrisa: .8 }],
      e8b: [{ pj: 'papanoel', g: 'arriba', hasta: .42, mira: [0, 0], feliz: 1, sonrisa: 1 }, { pj: 'papanoel', g: 'abre', desde: .46, mira: [-.8, 0], sonrisa: .8 },
        // algo se mueve en la puerta: todos miran
        ...['papanoel', 'melchor', 'gaspar', 'baltasar'].map(pj => ({ pj, g: pj === 'gaspar' ? 'miedo' : 'default', mira: [-1, -.1], cejas: 1.2, parpado: .05, desde: 1.02, mantiene: 1.3 }))],
      e7b: [{ pj: 'grinch', g: 'abre', sonrisa: 1, cejas: .6, mira: [0, 0], desde: -.05, hasta: .4 }, { pj: 'grinch', g: 'jarras', sonrisa: .7, cejas: -.7, desde: .45 }],
      e7c: [{ pj: 'gaspar', g: 'jarras', cejas: -.8 }, { pj: 'papanoel', g: 'default', mira: [-1, 0] }],
      e8c: [{ pj: 'grinch', g: 'hombros', parpado: .55, cejas: .9, inclina: -5 }],
      e8d: [{ pj: 'grinch', g: 'hombros', parpado: .5, cejas: .8, hasta: .5 }, { pj: 'grinch', g: 'pecho', parpado: .45, cejas: 1, sonrisa: .4, desde: .55 }],
      e8e: [{ pj: 'papanoel', g: 'pecho', mira: [0, .3], sonrisa: .5, hasta: .5 }, { pj: 'papanoel', g: 'abre', mira: [0, 0], sonrisa: .8, desde: .55, mantiene: 1.2 }],
      e8f: [{ pj: 'papanoel', g: 'lee', mira: [0, .7], cejas: 1, mantiene: 3.7 }],
      e8f2: [{ pj: 'papanoel', g: 'explica', mira: [0, 0], sonrisa: .5 }],
      e8g: [{ pj: 'melchor', g: 'abre', mira: [0, 0], sonrisa: .8 }],
      e8h: [{ pj: 'gaspar', g: 'arriba', cejas: 1, feliz: 1, sonrisa: 1 }],
      e8i: [{ pj: 'baltasar', g: 'saludo', mira: [0, 0], sonrisa: .8 }],
      e8j: [{ pj: 'grinch', g: 'saludo', sonrisa: .7, parpado: .45, mira: [0, 0] }],
      e8k: [...['papanoel', 'melchor', 'gaspar', 'baltasar'].map(pj => ({ pj, g: 'arriba', mira: [0, 0], feliz: 1, sonrisa: 1, desde: -.2, mantiene: 3 })), { pj: 'grinch', g: 'abre', sonrisa: .9, desde: -.2, mantiene: 3 }]
    },
    // el golpe de sonido de la puerta suena GOLPE segundos antes de que el Grinch empiece a hablar
    temblor(t, T) { const a = T('e7b').t0 - GOLPE; return t > a && t < a + .35 ? .45 : 0; },
    pintar(t, { T, sets, pjDe, encima }) {
      const r = T('e7b').t0 - GOLPE, susto = T('e8b').t1 + .1;
      // la cabaña: al soltar los nudos entra el calor; un apagón cuando llega el villano
      const luz = suave(t / 4), cab = sets.cabana.g;
      const parpadeo = t > susto && t < r ? .3 + .25 * Math.abs(Math.sin(t * 31) * Math.sin(t * 11)) : 0;
      op(cab.querySelector('#cabana-calido'), .4 * luz);
      op(cab.querySelector('#cabana-oscuro'), lerp(.4, .06, luz) + parpadeo);
      const fie = sets.fiesta.g;
      op(fie.querySelector('#cabana-calido'), .5); op(fie.querySelector('#cabana-oscuro'), .02);
      // la puerta se abre de golpe y el Grinch, en sombra, se descubre
      const k = suave((t - (r - .6)) / .55), puerta = sets.puerta.g.querySelector('#umbral-puerta');
      if (k < 1) { puerta.style.display = ''; puerta.setAttribute('transform', `translate(164 0) scale(${(1 - .97 * k).toFixed(3)} 1) translate(-164 0)`); }
      else puerta.style.display = 'none';
      const gr = pjDe.puerta.grinch, b = suave((t - r + .1) / .45);
      if (b < 1) {
        const v = .06 + .94 * b, o = n => ((1 - v) * n).toFixed(3);
        encima.ownerSVGElement.querySelector('#fSilMat').setAttribute('values', `${v} 0 0 0 ${o(.02)} 0 ${v} 0 0 ${o(.03)} 0 0 ${v} 0 ${o(.06)} 0 0 0 1 0`);
        gr.g.setAttribute('filter', 'url(#fSilueta)');
      } else gr.g.removeAttribute('filter');
      const salto = t > r && t < r + .5 ? Math.sin((t - r) / .5 * Math.PI) * .06 : 0;
      gr.colocar(GR3[0], GR3[1], GR3[2] * (1 + salto));
      // el sobre que le dieron a Papá Noel, y la nota de dentro
      const sobre = encima.querySelector('#e8-sobre'), notaG = encima.querySelector('#e8-nota');
      const e = T('e8e'), f = T('e8f'), f2 = T('e8f2');
      const sube = suave((t - e.t0 - 2.5) / .8), abre = suave((t - f.t0 + .3) / .7), fuera = suave((t - f2.t1 - .1) / .5);
      sobre.setAttribute('opacity', (sube * (1 - abre)).toFixed(2));
      sobre.setAttribute('transform', `translate(500 ${lerp(1500, 860, sube).toFixed(0)}) rotate(${(-6 + 6 * sube).toFixed(1)}) scale(${(1 + .25 * abre).toFixed(3)})`);
      notaG.setAttribute('opacity', (abre * (1 - fuera)).toFixed(2));
      notaG.setAttribute('transform', `translate(500 590) scale(${lerp(.4, 1, abre).toFixed(3)}) rotate(${lerp(-8, -1.5, abre).toFixed(1)})`);
    }
  };

  /* ================= QR bonus: la segunda parte del regalo ================= */
  const CORAZON = 'M0 -150 C-60 -250 -250 -230 -240 -80 C-232 40 -90 120 0 190 C90 120 232 40 240 -80 C250 -230 60 -250 0 -150 Z';
  E.bonus = {
    sets: { taller: { deco: 'taller', pj: [['papanoel', ...PN1]] } },
    camaras: { ventana: [246, 390, 2.0], medio: [500, 720, 1.3] },
    base: { papanoel: { g: 'default', sonrisa: .5 } },
    encima: `
      <rect id="e9-frio" x="-20" y="-20" width="1040" height="1290" fill="#9fd0ff" opacity="0"/>
      <g id="e9-cal" opacity="0">
        <rect x="-700" y="-900" width="1400" height="1800" fill="#050814" opacity=".5"/>
        <rect x="-262" y="-296" width="532" height="610" rx="22" fill="#000" opacity=".25"/>
        <rect x="-270" y="-310" width="540" height="610" rx="22" fill="#fffdf7" stroke="#17132b" stroke-width="6"/>
        <path d="M-270 -288 a22 22 0 0 1 22 -22 h496 a22 22 0 0 1 22 22 V-160 H-270 Z" fill="#d62f3f" stroke="#17132b" stroke-width="6"/>
        <circle cx="-150" cy="-310" r="16" fill="#17132b"/><circle cx="150" cy="-310" r="16" fill="#17132b"/>
        <rect x="-158" y="-350" width="16" height="50" rx="8" fill="#c3cbd8" stroke="#17132b" stroke-width="4"/><rect x="142" y="-350" width="16" height="50" rx="8" fill="#c3cbd8" stroke="#17132b" stroke-width="4"/>
        <text x="0" y="-206" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="72" fill="#fff">ENERO</text>
        <text x="0" y="-170" text-anchor="middle" font-family="Outfit, Arial, sans-serif" font-weight="700" font-size="30" fill="#ffd9dc" letter-spacing="6">2027</text>
        <text x="0" y="150" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="300" fill="#17132b">23</text>
        <path id="e9-corazon" d="${CORAZON}" transform="translate(0 40) scale(.98 .92)" fill="none" stroke="#d62f3f" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        <text x="0" y="262" text-anchor="middle" font-family="Caveat, 'Segoe Script', cursive" font-weight="700" font-size="54" fill="#b0182a">¡no lo olvides!</text>
      </g>`,
    planos: [
      { en: 0, set: 'taller', cam: [500, 625, 1], a: 'medio', dur: 4.2 },
      { en: 'e9b', set: 'taller', cam: 'papanoel', trans: 'suave', tdur: 1.2 },
      { en: 'e9c', d: 3.0, set: 'taller', cam: 'medio', trans: 'suave', tdur: 1 },
      { en: 'e9d', d: -.2, set: 'taller', cam: 'papanoel', trans: 'suave', tdur: .8 },
      { en: 'e9e', d: 2.4, set: 'taller', cam: 'ventana', trans: 'suave', tdur: .9 },
      { en: 'e9e', d: 5.0, set: 'taller', cam: 'papanoel', trans: 'suave', tdur: .6 },
      { en: 'e9f', set: 'taller', cam: 'papanoel' },
      { en: 'e9f', d: 6.2, set: 'taller', cam: 'medio', trans: 'suave', tdur: .9 }
    ],
    gestos: {
      e9b: [{ pj: 'papanoel', g: 'arriba', mira: [0, 0], feliz: 1, sonrisa: 1, hasta: .2 }, { pj: 'papanoel', g: 'explica', mira: [0, 0], cejas: .8, sonrisa: .5, desde: .24 }],
      e9c: [{ pj: 'papanoel', g: 'pecho', mira: [0, 0], sonrisa: .5, hasta: .35 }, { pj: 'papanoel', g: 'explica', mira: [.3, 0], inclina: 4, sonrisa: .6, desde: .45 }],
      e9d: [{ pj: 'papanoel', g: 'abre', mira: [0, 0], cejas: 1, sonrisa: .7 }],
      e9e: [{ pj: 'papanoel', g: 'explica', mira: [0, 0], hasta: .4 }, { pj: 'papanoel', g: 'miedo', mira: [0, 0], cejas: 1.2, parpado: .5, desde: .8, mantiene: .5 }],
      e9f: [{ pj: 'papanoel', g: 'pecho', mira: [0, 0], parpado: .45, sonrisa: .5, hasta: .6 }, { pj: 'papanoel', g: 'arriba', mira: [0, 0], feliz: 1, sonrisa: 1, desde: .82, mantiene: 2 }]
    },
    pintar(t, ctx) {
      const { T, pj, encima } = ctx, d = T('e9d'), e = T('e9e');
      // el calendario cae con un vaivén y el corazón se dibuja alrededor del 23
      const cal = encima.querySelector('#e9-cal');
      const baja = suave((t - d.t0 - .1) / .7), fuera = suave((t - d.t1 - 1.2) / .5);
      const vaiven = baja < 1 ? 0 : 3 * Math.sin((t - d.t0) * 4) * Math.exp(-(t - d.t0 - .8) * 1.5);
      cal.setAttribute('opacity', (baja * (1 - fuera)).toFixed(2));
      cal.setAttribute('transform', `translate(500 ${lerp(-500, 560, baja).toFixed(0)}) rotate(${(lerp(-14, 0, baja) + vaiven).toFixed(2)})`);
      encima.querySelector('#e9-corazon').setAttribute('stroke-dashoffset', (100 * (1 - suave((t - d.t0 - 1.0) / 1.3))).toFixed(1));
      // frío: tiritona y escarcha
      const frio = pulso(t, e.t1 - 1.1, e.t1 + .5, .5, .5);
      encima.querySelector('#e9-frio').setAttribute('opacity', (.22 * frio).toFixed(2));
      pj.papanoel.colocar(PN1[0], PN1[1], PN1[2], frio > .05 ? ` translate(${(Math.sin(t * 55) * 4 * frio).toFixed(1)} 0)` : '');
      rotular(ctx, 'Polo Norte · Esa misma noche', pulso(t, .6, 4.2, .6, .6));
    }
  };
})();
