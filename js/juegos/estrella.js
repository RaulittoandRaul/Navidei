/* Misión Papá Noel — juego «estrella»: La luz de la estrella.
   Puzle de espejos: el rayo de la estrella rebota en cristales de hielo (/ y \).
   Hay que girarlos para que pase por los 3 faroles y llegue a la montaña.
   Dos niveles hechos a mano con ayuda de una búsqueda; su solución se comprueba
   por fuerza bruta (2^n combinaciones) en pruebas/estrella_solucion.js. */
(function () {
  'use strict';

  var W = 6, H = 7;                       // rejilla de 6 columnas × 7 filas
  var TOP = 100, BOT = 100;               // franja de la estrella (arriba) y de la montaña (abajo)
  var ANCHO = W * 100, ALTO = TOP + H * 100 + BOT;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];   // N E S O
  var SL = [1, 0, 3, 2];                  // rebote en «/»
  var BK = [3, 2, 1, 0];                  // rebote en «\»

  // '.' nada · 'T' abeto · 'R' roca · 'F' farol · '/' y '\' cristal (posición inicial)
  var NIVELES = [
    { // calentamiento: 8 cristales, hay que cambiar 5
      estrella: 4, montana: 1,
      filas: [
        '/.\\...',
        '\\F.F\\T',
        '......',
        '..FT..',
        '..//R.',
        '.\\.\\T.',
        '...R..'
      ]
    },
    { // el de verdad: 11 cristales (uno de ellos despista), hay que cambiar 8
      estrella: 3, montana: 0,
      filas: [
        '\\.///.',
        '.R..FR',
        '.\\\\//\\',
        '....T.',
        'F..F..',
        '..T/.\\',
        '...T..'
      ]
    }
  ];

  /* ---------- núcleo (sin DOM: lo usan también las pruebas con node) ---------- */

  function parsear(def) {
    var celdas = [], espejos = [], ini = [], indice = {};
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var ch = def.filas[y].charAt(x), c = y * W + x;
        if (ch === '/' || ch === '\\') {
          indice[c] = espejos.length;
          espejos.push(c); ini.push(ch === '\\' ? 1 : 0);
          celdas.push('M');
        } else celdas.push(ch);
      }
    }
    return { est: def.estrella, mon: def.montana, celdas: celdas, espejos: espejos, ini: ini, indice: indice };
  }

  // sigue el rayo con los cristales en «est» (0 = «/», 1 = «\»)
  function trazar(niv, est) {
    var x = niv.est, y = -1, d = 2;
    var puntos = [[x + 0.5, -0.5]], faroles = [], tocados = [], fin = 'bucle', choque = null;
    for (var paso = 0; paso < 500; paso++) {
      var px = x, py = y;
      x += DX[d]; y += DY[d];
      if (x < 0 || x >= W || y < 0 || y >= H) {
        if (y === H && x === niv.mon && d === 2) { fin = 'meta'; puntos.push([x + 0.5, H + 0.18]); }
        else { fin = 'fuera'; puntos.push([px + 0.5 + DX[d] * 0.95, py + 0.5 + DY[d] * 0.95]); }
        break;
      }
      var c = y * W + x, t = niv.celdas[c];
      if (t === 'T' || t === 'R') {
        fin = 'choque'; choque = [x + 0.5 - DX[d] * 0.36, y + 0.5 - DY[d] * 0.36];
        puntos.push(choque); break;
      }
      if (t === 'F' && faroles.indexOf(c) < 0) faroles.push(c);
      if (t === 'M') {
        var i = niv.indice[c];
        tocados.push(i);
        d = est[i] ? BK[d] : SL[d];
        puntos.push([x + 0.5, y + 0.5]);
      }
    }
    return { puntos: puntos, faroles: faroles, tocados: tocados, fin: fin, choque: choque,
             gana: fin === 'meta' && faroles.length === 3 };
  }

  // todas las combinaciones ganadoras (fuerza bruta: 2^n)
  function soluciones(niv) {
    var n = niv.espejos.length, res = [];
    for (var mask = 0; mask < (1 << n); mask++) {
      var est = [];
      for (var i = 0; i < n; i++) est.push((mask >> i) & 1);
      if (trazar(niv, est).gana) res.push(est);
    }
    return res;
  }

  function distancia(a, b) { var d = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; }

  // pista: el primer cristal (siguiendo el rayo de la solución más cercana) que está mal
  function pistaEspejo(niv, sols, est) {
    var mejor = null, dm = Infinity;
    sols.forEach(function (s) { var d = distancia(s, est); if (d < dm) { dm = d; mejor = s; } });
    if (!mejor || dm === 0) return -1;
    var orden = trazar(niv, mejor).tocados;
    for (var k = 0; k < orden.length; k++) if (est[orden[k]] !== mejor[orden[k]]) return orden[k];
    for (var i = 0; i < est.length; i++) if (est[i] !== mejor[i]) return i;
    return -1;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- dibujo de la escena (SVG) ---------- */

  function px(gx) { return +(gx * 100).toFixed(1); }
  function py(gy) { return +(TOP + gy * 100).toFixed(1); }
  function tr(x, y) { return ' transform="translate(' + x + ' ' + y + ')"'; }

  function estrellaBelen() {
    var pts = [], largos = [42, 16, 34, 16, 50, 16, 34, 16];
    for (var k = 0; k < 16; k++) {
      var a = k * Math.PI / 8, r = k % 2 ? 8.5 : largos[k / 2];
      pts.push((Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1));
    }
    return 'M' + pts.join('L') + 'Z';
  }

  function abeto(c) {
    var x = (c % W) * 100 + 50, y = TOP + (c / W | 0) * 100 + 50;
    return '<g' + tr(x, y) + '>' +
      '<rect x="-7" y="24" width="14" height="15" rx="2" fill="#7a4a2a" stroke="#17132b" stroke-width="4"/>' +
      '<path d="M0 -41L20 -15H11L29 7H17L35 28H-35L-17 7H-29L-11 -15H-20Z" fill="#1d7a55" stroke="#17132b" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M-9 -26L0 -40L9 -26L4 -29L0 -25L-4 -29Z" fill="#fff"/>' +
      '<path d="M-11 -13L-5 -10L0 -13L5 -10L11 -13M-17 9L-9 13L-2 9L6 13L17 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>';
  }

  function roca(c) {
    var x = (c % W) * 100 + 50, y = TOP + (c / W | 0) * 100 + 50;
    return '<g' + tr(x, y) + '>' +
      '<path d="M-37 30L-32 2L-15 -18L4 -25L26 -10L37 30Z" fill="#7f86a3" stroke="#17132b" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M-28 -2L-15 -18L4 -25L23 -12L13 -6L4 -13L-6 -4L-16 -9Z" fill="#fff" stroke="#17132b" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-10 14L3 5M12 20L20 12" stroke="#5c627e" stroke-width="3.5" stroke-linecap="round"/>' +
      '</g>';
  }

  function farol(c) {
    var x = (c % W) * 100 + 50, y = TOP + (c / W | 0) * 100 + 50;
    return '<g class="j-estrella-farol" data-c="' + c + '" transform="translate(' + x + ' ' + y + ') scale(1.15)">' +
      '<circle class="j-estrella-farol-halo" r="52" fill="url(#j-estrella-gfar)"/>' +
      '<circle cy="-45" r="4.5" fill="none" stroke="#17132b" stroke-width="3"/>' +
      '<path d="M0 -40V-33" stroke="#17132b" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-15 -23H15L9 -34H-9Z" fill="#c8303f" stroke="#17132b" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect class="j-estrella-farol-vidrio" x="-14" y="-23" width="28" height="37" rx="5" stroke="#17132b" stroke-width="4"/>' +
      '<path d="M0 -23V14M-14 -5H14" stroke="#17132b" stroke-width="2.5" opacity=".5"/>' +
      '<rect x="-17" y="13" width="34" height="9" rx="3" fill="#c8303f" stroke="#17132b" stroke-width="4"/>' +
      '</g>';
  }

  function escena(niv, calma) {
    var s = '', k, r = mulberry32(2027);
    s += '<defs>' +
      '<linearGradient id="j-estrella-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071026"/><stop offset=".5" stop-color="#0c1a3b"/><stop offset="1" stop-color="#1f3670"/></linearGradient>' +
      '<radialGradient id="j-estrella-gest"><stop offset="0" stop-color="#fff7cf" stop-opacity=".95"/><stop offset=".35" stop-color="#f5c242" stop-opacity=".5"/><stop offset="1" stop-color="#f5c242" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="j-estrella-gfar"><stop offset="0" stop-color="#fff0a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffcf4a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="j-estrella-gmon"><stop offset="0" stop-color="#fff4b8" stop-opacity="1"/><stop offset="1" stop-color="#f5c242" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    s += '<rect width="' + ANCHO + '" height="' + ALTO + '" fill="url(#j-estrella-cielo)"/>';
    // estrellitas del cielo
    for (k = 0; k < 48; k++) {
      var sx = (r() * ANCHO).toFixed(0), sy = (r() * (ALTO - 90)).toFixed(0), sr = (0.9 + r() * 1.9).toFixed(1);
      s += '<circle class="' + (k % 4 === 0 && !calma ? 'j-estrella-titila' : '') + '" cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#fff" opacity="' + (0.25 + r() * 0.6).toFixed(2) + '" style="animation-delay:' + (-r() * 3).toFixed(1) + 's"/>';
    }
    // casillas (muy suaves, para ver la rejilla)
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      s += '<rect x="' + (x * 100 + 6) + '" y="' + (TOP + y * 100 + 6) + '" width="88" height="88" rx="16" fill="#bfe3ff" fill-opacity=".05" stroke="#bfe3ff" stroke-opacity=".14" stroke-width="2"/>';
    }
    // colinas y montaña de la meta
    var m = niv.mon * 100 + 50;
    s += '<path d="M0 900V856Q60 836 120 850T240 848T360 856T480 844T600 852V900Z" fill="#132654"/>';
    s += '<g class="j-estrella-montana">' +
      '<circle class="j-estrella-montana-halo" cx="' + m + '" cy="836" r="120" fill="url(#j-estrella-gmon)"/>' +
      '<path d="M' + (m - 175) + ' 905L' + (m - 62) + ' 842L' + (m - 24) + ' 820L' + m + ' 806L' + (m + 28) + ' 823L' + (m + 72) + ' 848L' + (m + 175) + ' 905Z" fill="#6878ab" stroke="#17132b" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M' + (m - 40) + ' 830L' + (m - 24) + ' 820L' + m + ' 806L' + (m + 28) + ' 823L' + (m + 42) + ' 832L' + (m + 26) + ' 840L' + (m + 13) + ' 831L' + m + ' 842L' + (m - 14) + ' 831L' + (m - 27) + ' 840Z" fill="#fff" stroke="#17132b" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle class="j-estrella-diana" cx="' + m + '" cy="814" r="27" fill="none" stroke="#f5c242" stroke-width="4" stroke-dasharray="7 7"/>' +
      '</g>';
    s += '<path d="M0 900V884Q150 872 300 882T600 878V900Z" fill="#e4ecff"/>';
    // obstáculos
    niv.celdas.forEach(function (t, c) { if (t === 'T') s += abeto(c); else if (t === 'R') s += roca(c); });
    // rayo
    s += '<g class="j-estrella-rayo"><path class="j-estrella-rayo-g"/><path class="j-estrella-rayo-c"/><path class="j-estrella-rayo-h"/><path class="j-estrella-rayo-p"/></g>';
    s += '<g class="j-estrella-chispa" style="display:none"><circle r="11" fill="#fff6c8" opacity=".9"/><path d="M-17 0H17M0 -17V17M-10 -10L10 10M-10 10L10 -10" stroke="#ffe27a" stroke-width="4" stroke-linecap="round"/></g>';
    // faroles
    niv.celdas.forEach(function (t, c) { if (t === 'F') s += farol(c); });
    // la estrella
    var e = niv.est * 100 + 50;
    s += '<g class="j-estrella-astro" transform="translate(' + e + ' 50) scale(1.15)">' +
      '<circle class="j-estrella-astro-halo" r="64" fill="url(#j-estrella-gest)"/>' +
      '<path d="' + estrellaBelen() + '" fill="#f5c242" stroke="#17132b" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<circle r="7" fill="#fff8d8"/>' +
      '</g>';
    // nieve
    for (k = 0; k < 18; k++) {
      var nx = (r() * ANCHO).toFixed(0), nr = (2 + r() * 3).toFixed(1);
      if (calma) s += '<circle cx="' + nx + '" cy="' + (r() * 860).toFixed(0) + '" r="' + nr + '" fill="#fff" opacity=".7"/>';
      else s += '<circle class="j-estrella-copo" cx="' + nx + '" cy="0" r="' + nr + '" fill="#fff" opacity=".75" style="animation-duration:' + (7 + r() * 7).toFixed(1) + 's;animation-delay:' + (-r() * 14).toFixed(1) + 's"/>';
    }
    return '<svg class="j-estrella-svg" viewBox="0 0 ' + ANCHO + ' ' + ALTO + '" aria-hidden="true" focusable="false">' + s + '</svg>';
  }

  var CRISTAL = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    '<path d="M5 50L19 37H81L95 50L81 63H19Z" fill="#bfe3ff" stroke="#17132b" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M19 37L32 50L19 63M81 37L68 50L81 63" fill="none" stroke="#7fbde8" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M27 43H72" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';

  /* ---------- estilo ---------- */

  var CSS = [
    '.j-estrella-raiz{display:flex;flex-direction:column;gap:12px}',
    '.j-estrella-hud{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:46px}',
    '.j-estrella-chip{display:inline-flex;align-items:center;gap:6px;background:var(--nieve);border:2px solid var(--tinta);border-radius:999px;padding:4px 11px;font-weight:700;font-size:14.5px;line-height:1.2;white-space:nowrap}',
    '.j-estrella-punto{width:12px;height:12px;border-radius:50%;background:#2d3a66;border:2px solid var(--tinta);transition:background .3s,box-shadow .3s}',
    '.j-estrella-punto.j-estrella-on{background:var(--oro);box-shadow:0 0 6px 2px rgba(245,194,66,.8)}',
    '.j-estrella-pista{margin-left:auto;visibility:hidden;min-width:96px}',
    '.j-estrella-pista.j-estrella-ver{visibility:visible;animation:popb .35s ease-out}',
    '.j-estrella-tablero{position:relative;width:100%;max-width:400px;margin:0 auto;border:3px solid var(--tinta);border-radius:18px;box-shadow:0 4px 0 var(--tinta);overflow:hidden;background:var(--noche);touch-action:manipulation}',
    '@keyframes j-estrella-aparece{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '.j-estrella-tablero.j-estrella-entra{animation:j-estrella-aparece .5s ease-out}',
    '.j-estrella-nivel{position:absolute;left:3%;top:2.2%;z-index:2;background:rgba(255,255,255,.94);color:var(--tinta);border:2px solid var(--tinta);border-radius:999px;padding:2px 10px;font-weight:700;font-size:13.5px;line-height:1.3;pointer-events:none;white-space:nowrap}',
    '.j-estrella-alto{padding-top:150%}',
    '.j-estrella-svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block}',
    '.j-estrella-capa{position:absolute;left:0;top:0;width:100%;height:100%}',
    '.j-estrella-cristal{position:absolute;-webkit-appearance:none;appearance:none;background:transparent;border:0;margin:0;padding:0;border-radius:50%;cursor:pointer;touch-action:manipulation;color:inherit;font:inherit}',
    '.j-estrella-cristal:focus-visible{outline:3px solid var(--oro);outline-offset:-2px}',
    '.j-estrella-aro{position:absolute;left:8%;top:8%;width:84%;height:84%;border-radius:50%;border:2.5px dashed rgba(191,227,255,.5);background:radial-gradient(circle,rgba(191,227,255,.2),rgba(191,227,255,0) 70%);transition:transform .12s}',
    '.j-estrella-cristal:active .j-estrella-aro{transform:scale(.86)}',
    '.j-estrella-cristal svg{position:absolute;left:2%;top:2%;width:96%;height:96%;display:block;transition:transform .24s cubic-bezier(.3,1.35,.5,1)}',
    '@keyframes j-estrella-pulso{0%,100%{box-shadow:0 0 0 0 rgba(245,194,66,0)}50%{box-shadow:0 0 14px 6px rgba(245,194,66,.95)}}',
    '.j-estrella-marca .j-estrella-aro{border:3px solid var(--oro);animation:j-estrella-pulso .6s ease-in-out 3}',
    '.j-estrella-rayo path{fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.j-estrella-rayo-g{stroke:#f5c242;stroke-width:26;opacity:.3;transition:opacity .4s,stroke-width .4s}',
    '.j-estrella-rayo-c{stroke:#ffd75e;stroke-width:9}',
    '.j-estrella-rayo-h{stroke:#fffbe6;stroke-width:3.5}',
    '.j-estrella-rayo-p{stroke:#fff;stroke-width:6;stroke-dasharray:1 34;opacity:.85}',
    '@keyframes j-estrella-flujo{to{stroke-dashoffset:-35}}',
    '.j-estrella-movil .j-estrella-rayo-p{animation:j-estrella-flujo .9s linear infinite}',
    '.j-estrella-farol-vidrio{fill:#2d3a66;transition:fill .3s}',
    '.j-estrella-farol-halo{opacity:0;transition:opacity .35s}',
    '.j-estrella-farol.j-estrella-on .j-estrella-farol-vidrio{fill:#ffe27a}',
    '.j-estrella-farol.j-estrella-on .j-estrella-farol-halo{opacity:1}',
    '.j-estrella-montana-halo{opacity:0;transition:opacity .6s}',
    '@keyframes j-estrella-gira{to{stroke-dashoffset:-28}}',
    '.j-estrella-movil .j-estrella-diana{animation:j-estrella-gira 2s linear infinite}',
    '@keyframes j-estrella-titila{0%,100%{opacity:.9}50%{opacity:.15}}',
    '.j-estrella-titila{animation:j-estrella-titila 3s ease-in-out infinite}',
    '@keyframes j-estrella-cae{from{transform:translate(0,-30px)}to{transform:translate(36px,930px)}}',
    '.j-estrella-copo{animation:j-estrella-cae 10s linear infinite}',
    '@keyframes j-estrella-late{0%,100%{opacity:.55}50%{opacity:1}}',
    '.j-estrella-gana .j-estrella-rayo-g{opacity:.65;stroke-width:36}',
    '.j-estrella-movil.j-estrella-gana .j-estrella-rayo-g{animation:j-estrella-late .45s ease-in-out 3}',
    '.j-estrella-gana .j-estrella-rayo-c{stroke:#fff1b0}',
    '.j-estrella-gana .j-estrella-montana-halo{opacity:1}',
    '.j-estrella-gana .j-estrella-diana{stroke-dasharray:none;stroke:#fff1b0}',
    '.j-estrella-oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  ].join('\n');

  function inyectarEstilo() {
    if (document.getElementById('estilo-estrella')) return;
    var st = document.createElement('style');
    st.id = 'estilo-estrella';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  /* ---------- juego ---------- */

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS.estrella = {
    titulo: 'La luz de la estrella',
    reglas: 'Toca los cristales de hielo para girarlos. Haz que el rayo de la estrella pase por los 3 faroles y llegue a la montaña.',
    _nucleo: { W: W, H: H, NIVELES: NIVELES, parsear: parsear, trazar: trazar, soluciones: soluciones, pistaEspejo: pistaEspejo, distancia: distancia },

    montar: function (caja, api) {
      inyectarEstilo();
      var calma = !!api.calma;
      var nivelActual = -1, niv = null, sols = null, est = null, angulos = null;
      var botones = [], farolesEl = [];
      var bloqueado = false, ganado = false, auto = false;
      var farolesAntes = 0, dichoFaroles = false, dichoMontana = false;
      var timers = [], intervalo = null, esperaPista = 0, timerPista = null;

      function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

      caja.innerHTML = '';
      var raiz = el('div', 'j-estrella-raiz' + (calma ? '' : ' j-estrella-movil'));
      var hud = el('div', 'j-estrella-hud');
      var chipFar = el('span', 'j-estrella-chip');
      chipFar.setAttribute('aria-label', 'Faroles encendidos');
      chipFar.appendChild(document.createTextNode('Faroles'));
      var puntos = [];
      for (var k = 0; k < 3; k++) { var pt = el('span', 'j-estrella-punto'); puntos.push(pt); chipFar.appendChild(pt); }
      var btnPista = el('button', 'btn oro peq j-estrella-pista', 'Pista');
      btnPista.type = 'button';
      btnPista.setAttribute('aria-hidden', 'true');
      btnPista.tabIndex = -1;
      hud.appendChild(chipFar); hud.appendChild(btnPista);
      var tablero = el('div', 'j-estrella-tablero');
      var aviso = el('p', 'j-estrella-oculto');
      aviso.setAttribute('aria-live', 'polite');
      raiz.appendChild(hud); raiz.appendChild(tablero); raiz.appendChild(aviso);
      caja.appendChild(raiz);

      var gRayo, gChispa;

      function cargarNivel(n) {
        nivelActual = n;
        niv = parsear(NIVELES[n]);
        sols = soluciones(niv);
        est = niv.ini.slice();
        angulos = est.map(function (v) { return v ? 45 : -45; });
        bloqueado = false; farolesAntes = 0;
        tablero.classList.remove('j-estrella-gana');
        tablero.innerHTML = '<div class="j-estrella-alto"></div>' + escena(niv, calma) + '<div class="j-estrella-capa"></div>' +
          '<span class="j-estrella-nivel">Nivel ' + (n + 1) + ' de ' + NIVELES.length + '</span>';
        if (n > 0 && !calma) { tablero.classList.remove('j-estrella-entra'); void tablero.offsetWidth; tablero.classList.add('j-estrella-entra'); }
        gRayo = tablero.querySelector('.j-estrella-rayo');
        gChispa = tablero.querySelector('.j-estrella-chispa');
        farolesEl = [].slice.call(tablero.querySelectorAll('.j-estrella-farol'));
        var capa = tablero.querySelector('.j-estrella-capa');
        botones = niv.espejos.map(function (c, i) {
          var x = c % W, y = c / W | 0;
          var b = el('button', 'j-estrella-cristal');
          b.type = 'button';
          b.dataset.i = i;
          b.setAttribute('aria-label', 'Cristal de hielo, fila ' + (y + 1) + ', columna ' + (x + 1));
          b.style.left = (x * 100 / W) + '%';
          b.style.top = ((TOP + y * 100) * 100 / ALTO) + '%';
          b.style.width = (100 / W) + '%';
          b.style.height = (100 * 100 / ALTO) + '%';
          b.innerHTML = '<span class="j-estrella-aro"></span>' + CRISTAL;
          capa.appendChild(b);
          return b;
        });
        botones.forEach(function (b, i) { pintarCristal(i); });
        farolesAntes = dibujar().faroles.length;
        // pista: aparece a los 75 s de cada nivel
        ocultarPista();
        clearTimeout(timerPista);
        timerPista = later(mostrarPista, 75000);
        if (auto) later(resolverNivel, 350);
      }

      function pintarCristal(i) {
        var svg = botones[i].querySelector('svg');
        svg.style.transform = 'rotate(' + angulos[i] + 'deg)';
      }

      function dibujar() {
        var r = trazar(niv, est);
        var d = 'M' + r.puntos.map(function (p) { return px(p[0]) + ' ' + py(p[1]); }).join('L');
        [].forEach.call(gRayo.querySelectorAll('path'), function (p) { p.setAttribute('d', d); });
        if (r.fin === 'choque') {
          gChispa.style.display = '';
          gChispa.setAttribute('transform', 'translate(' + px(r.choque[0]) + ' ' + py(r.choque[1]) + ')');
        } else gChispa.style.display = 'none';
        farolesEl.forEach(function (f) { f.classList.toggle('j-estrella-on', r.faroles.indexOf(+f.getAttribute('data-c')) >= 0); });
        puntos.forEach(function (p, k) { p.classList.toggle('j-estrella-on', k < r.faroles.length); });
        chipFar.setAttribute('aria-label', 'Faroles encendidos: ' + r.faroles.length + ' de 3');
        return r;
      }

      function tocar(i, porPista) {
        if (bloqueado || ganado || !niv || i < 0 || i >= est.length) return;
        est[i] = 1 - est[i];
        angulos[i] += 90;
        pintarCristal(i);
        var r = dibujar();
        if (r.faroles.length > farolesAntes) api.sonido('bien');
        else if (!porPista) api.sonido('toque');
        farolesAntes = r.faroles.length;
        if (r.gana) { nivelResuelto(); return; }
        if (porPista) return;
        if (!dichoFaroles && r.faroles.length === 3) {
          dichoFaroles = true;
          api.decir('¡Los tres faroles brillan! Ahora lleva el rayo hasta la montaña.');
        } else if (!dichoMontana && r.fin === 'meta') {
          dichoMontana = true;
          api.decir('¡La luz llega a la montaña! Pero antes tiene que pasar por los 3 faroles.');
        }
      }

      tablero.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('.j-estrella-cristal') : null;
        if (!b || !tablero.contains(b)) return;
        tocar(+b.dataset.i, false);
      });

      // flechas del teclado: saltar al cristal más cercano en esa dirección
      tablero.addEventListener('keydown', function (ev) {
        var dirs = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
        if (!(ev.key in dirs)) return;
        var b = ev.target.closest ? ev.target.closest('.j-estrella-cristal') : null;
        if (!b) return;
        ev.preventDefault();
        var d = dirs[ev.key], c0 = niv.espejos[+b.dataset.i], x0 = c0 % W, y0 = c0 / W | 0, mejor = -1, md = Infinity;
        niv.espejos.forEach(function (c, i) {
          var dx = c % W - x0, dy = (c / W | 0) - y0;
          var avance = dx * DX[d] + dy * DY[d], lado = Math.abs(dx * DY[d]) + Math.abs(dy * DX[d]);
          if (avance <= 0) return;
          var dist = avance + lado * 2;
          if (dist < md) { md = dist; mejor = i; }
        });
        if (mejor >= 0) botones[mejor].focus();
      });

      // --- pista
      function ocultarPista() {
        btnPista.classList.remove('j-estrella-ver');
        btnPista.setAttribute('aria-hidden', 'true');
        btnPista.tabIndex = -1;
      }
      function mostrarPista() {
        if (ganado || bloqueado) return;
        btnPista.classList.add('j-estrella-ver');
        btnPista.removeAttribute('aria-hidden');
        btnPista.tabIndex = 0;
      }
      function refrescarPista() {
        if (esperaPista > 0) { btnPista.disabled = true; btnPista.textContent = 'Pista (' + esperaPista + ')'; }
        else { btnPista.disabled = false; btnPista.textContent = 'Pista'; }
      }
      btnPista.addEventListener('click', function () {
        if (bloqueado || ganado || esperaPista > 0) return;
        var i = pistaEspejo(niv, sols, est);
        if (i < 0) return;
        api.sonido('bien');
        api.decir('Te echo una mano: he girado bien el cristal que brilla. ¡Sigue el rayo desde ahí!');
        var b = botones[i];
        b.classList.remove('j-estrella-marca'); void b.offsetWidth; b.classList.add('j-estrella-marca');
        later(function () { b.classList.remove('j-estrella-marca'); }, 1900);
        tocar(i, true);
        if (ganado || bloqueado) return;
        esperaPista = 10; refrescarPista();
        clearInterval(intervalo);
        intervalo = setInterval(function () {
          esperaPista--; refrescarPista();
          if (esperaPista <= 0) { clearInterval(intervalo); intervalo = null; }
        }, 1000);
      });

      // --- nivel resuelto / victoria
      function nivelResuelto() {
        bloqueado = true;
        tablero.classList.add('j-estrella-gana');
        ocultarPista();
        clearInterval(intervalo); intervalo = null; esperaPista = 0; refrescarPista();
        if (nivelActual < NIVELES.length - 1) {
          api.sonido('bien');
          api.decir('¡Eso es! La luz ya nos guía… Ahora el último tramo, que es más difícil.');
          aviso.textContent = 'Nivel superado';
          later(function () { cargarNivel(nivelActual + 1); }, calma ? 900 : 1700);
        } else {
          ganado = true;
          api.sonido('gana');
          api.decir('¡La estrella señala la montaña! Ahí tienen escondido a Papá Noel. ¡Vamos a por él!');
          aviso.textContent = '¡El rayo llega a la montaña!';
          later(function () { api.ganar(); }, calma ? 600 : 1400);
        }
      }

      function resolverNivel() {
        if (ganado || bloqueado || !niv) return;
        var mejor = null, dm = Infinity;
        sols.forEach(function (s) { var d = distancia(s, est); if (d < dm) { dm = d; mejor = s; } });
        if (!mejor) return;
        for (var i = 0; i < est.length; i++) if (est[i] !== mejor[i]) tocar(i, false);
      }

      cargarNivel(0);
      api.decir('¡Mira, Natalia! El hielo desvía la luz de la estrella. Llévala por los 3 faroles hasta la montaña.');

      if (api.prueba) {
        window.__estrella = { nivel: function () { return nivelActual; }, estado: function () { return est.slice(); } };
        window.__resolver = function () { auto = true; resolverNivel(); };
      }

      return function desmontar() {
        timers.forEach(clearTimeout); timers = [];
        clearInterval(intervalo); intervalo = null;
        bloqueado = true; auto = false;
        if (api.prueba) { delete window.__resolver; delete window.__estrella; }
      };
    }
  };
})();
