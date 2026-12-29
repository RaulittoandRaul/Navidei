/* Misión Papá Noel — juego «lago»: El lago helado.
   Puzle de hielo deslizante: el trineo de los Reyes resbala hasta chocar con
   una roca, un montón de nieve o el borde. Si cae en un agujero, ¡chof!, vuelve
   a la salida. Hay que llegar a las huellas de la otra orilla.
   Todo dibujado con SVG; sin librerías. Soluciones comprobadas con BFS en
   pruebas/lago_bfs.js (nivel 1: 5 movimientos; nivel 2: 10 movimientos). */
(function () {
  'use strict';

  var W = 7, H = 9, C = 100, TOP = 130, BOT = 48;
  var ANCHO = W * C, ALTO = TOP + H * C + BOT;
  var TINTA = '#17132b';
  var NS = 'http://www.w3.org/2000/svg';

  // '.' hielo · 'R' roca · 'N' montón de nieve · 'O' agujero · 'S' salida.
  // meta: columna por la que se sale (hacia arriba) a la orilla de las huellas.
  var NIVELES = [
    { meta: 3, filas: [
      '....R..',
      '..O....',
      '.....N.',
      'N......',
      '..O....',
      '.......',
      '....N..',
      '.......',
      '...N.S.'] },
    { meta: 2, filas: [
      '...R..R',
      '..RO.NO',
      'R..R..N',
      '.O..R..',
      'N......',
      'ON.....',
      '.....R.',
      '.......',
      '..R.S..'] }
  ];

  var DIRS = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] };
  var ORDEN = ['arriba', 'izquierda', 'derecha', 'abajo'];
  var NOMBRE = { arriba: 'arriba', abajo: 'abajo', izquierda: 'la izquierda', derecha: 'la derecha' };
  var ANGULO = { derecha: 0, abajo: 90, izquierda: 180, arriba: -90 };

  /* ---------- lógica pura (también la usan las pruebas de node) ---------- */

  function celda(niv, x, y) { return niv.filas[y].charAt(x); }

  function salidaDe(niv) {
    for (var y = 0; y < H; y++) {
      var x = niv.filas[y].indexOf('S');
      if (x >= 0) return { x: x, y: y };
    }
    return { x: 0, y: H - 1 };
  }

  // Desliza desde (x,y) en la dirección dada hasta chocar.
  // tipo: 'nada' (no se mueve), 'para' (se para), 'cae' (agujero), 'meta' (sale a la orilla).
  function mover(niv, x, y, dir) {
    var d = DIRS[dir], cx = x, cy = y, pasos = 0;
    if (!d || y < 0) return { tipo: 'nada', x: x, y: y, pasos: 0 };
    for (;;) {
      var nx = cx + d[0], ny = cy + d[1];
      if (ny < 0 && nx === niv.meta) return { tipo: 'meta', x: nx, y: -1, pasos: pasos + 1 };
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) break;
      var c = celda(niv, nx, ny);
      if (c === 'R' || c === 'N') break;
      if (c === 'O') return { tipo: 'cae', x: nx, y: ny, pasos: pasos + 1 };
      cx = nx; cy = ny; pasos++;
    }
    return pasos ? { tipo: 'para', x: cx, y: cy, pasos: pasos } : { tipo: 'nada', x: x, y: y, pasos: 0 };
  }

  // Camino más corto (lista de direcciones) desde (x,y) hasta la meta, por BFS.
  // Caer en un agujero lleva a la salida. Devuelve null si no hubiera camino.
  function camino(niv, x, y) {
    var s = salidaDe(niv), ini = y * W + x, prev = {}, cola = [ini], fin = null;
    prev[ini] = null;
    while (cola.length && !fin) {
      var k = cola.shift(), kx = k % W, ky = (k - kx) / W;
      for (var i = 0; i < ORDEN.length; i++) {
        var dir = ORDEN[i], r = mover(niv, kx, ky, dir);
        if (r.tipo === 'nada') continue;
        if (r.tipo === 'meta') { fin = { desde: k, dir: dir }; break; }
        var nk = r.tipo === 'cae' ? s.y * W + s.x : r.y * W + r.x;
        if (!(nk in prev)) { prev[nk] = { desde: k, dir: dir }; cola.push(nk); }
      }
    }
    if (!fin) return null;
    var res = [fin.dir], k2 = fin.desde;
    while (prev[k2]) { res.unshift(prev[k2].dir); k2 = prev[k2].desde; }
    return res;
  }

  /* ---------- dibujo ---------- */

  function rnd(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function n1(v) { return Math.round(v * 10) / 10; }
  function n3(v) { return Math.round(v * 1000) / 1000; }

  function poli(cx, cy, puntos, rmin, rmax, R, giro) {
    var s = [];
    for (var i = 0; i < puntos; i++) {
      var a = giro + i / puntos * Math.PI * 2, rr = rmin + (rmax - rmin) * R();
      s.push(n1(cx + Math.cos(a) * rr) + ',' + n1(cy + Math.sin(a) * rr));
    }
    return s.join(' ');
  }

  function arbol(x, base, h) {
    var s = '<rect x="' + n1(x - 6) + '" y="' + n1(base - 13) + '" width="12" height="15" rx="3" fill="#7a4a2a" stroke="' + TINTA + '" stroke-width="4"/>';
    for (var k = 0; k < 3; k++) {
      var w = h * 0.8 * (1 - k * 0.24), yb = base - 9 - k * h * 0.25, th = h * 0.42;
      s += '<path d="M' + n1(x - w / 2) + ' ' + n1(yb) + ' L' + n1(x) + ' ' + n1(yb - th) + ' L' + n1(x + w / 2) + ' ' + n1(yb) +
        ' Z" fill="#1d7a55" stroke="' + TINTA + '" stroke-width="4.5" stroke-linejoin="round"/>';
      s += '<path d="M' + n1(x - w * 0.19) + ' ' + n1(yb - th * 0.55) + ' L' + n1(x) + ' ' + n1(yb - th + 2.5) + ' L' + n1(x + w * 0.19) + ' ' +
        n1(yb - th * 0.55) + ' Q' + n1(x + w * 0.1) + ' ' + n1(yb - th * 0.44) + ' ' + n1(x) + ' ' + n1(yb - th * 0.53) + ' Q' +
        n1(x - w * 0.1) + ' ' + n1(yb - th * 0.44) + ' ' + n1(x - w * 0.19) + ' ' + n1(yb - th * 0.55) + ' Z" fill="#fff"/>';
    }
    return s;
  }

  function huella(x, y, rot, esc) {
    return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + rot + ') scale(' + esc + ')">' +
      '<ellipse cx="0" cy="-7" rx="12" ry="16" fill="#4d5c84"/>' +
      '<ellipse cx="0" cy="17" rx="9" ry="8.5" fill="#4d5c84"/>' +
      '<ellipse cx="-3" cy="-12" rx="4" ry="6" fill="#6f7fa8"/></g>';
  }

  function roca(cx, cy, R) {
    return '<ellipse cx="' + (cx + 4) + '" cy="' + (cy + 33) + '" rx="36" ry="9" fill="rgba(23,19,43,.18)"/>' +
      '<polygon points="' + poli(cx, cy + 3, 9, 31, 40, R, R() * 6) + '" fill="url(#j-lago-gr)" stroke="' + TINTA + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<polygon points="' + poli(cx - 10, cy - 8, 5, 8, 13, R, R() * 6) + '" fill="#e3e8f0" opacity=".9"/>' +
      '<path d="M' + (cx + 7) + ' ' + (cy - 1) + ' l9 10 l-4 10" fill="none" stroke="#596276" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function monton(cx, cy) {
    var formas = [
      ['circle', 'cx="' + (cx - 17) + '" cy="' + (cy + 12) + '" r="21"'],
      ['circle', 'cx="' + (cx + 17) + '" cy="' + (cy + 13) + '" r="20"'],
      ['circle', 'cx="' + cx + '" cy="' + (cy - 2) + '" r="25"'],
      ['rect', 'x="' + (cx - 37) + '" y="' + (cy + 10) + '" width="74" height="23" rx="10"']
    ];
    var s = '<ellipse cx="' + (cx + 3) + '" cy="' + (cy + 34) + '" rx="40" ry="8" fill="rgba(23,19,43,.16)"/>';
    formas.forEach(function (f) { s += '<' + f[0] + ' ' + f[1] + ' fill="' + TINTA + '" stroke="' + TINTA + '" stroke-width="12"/>'; });
    formas.forEach(function (f) { s += '<' + f[0] + ' ' + f[1] + ' fill="#fbfdff"/>'; });
    s += '<path d="M' + (cx + 2) + ' ' + (cy + 28) + ' Q' + (cx + 26) + ' ' + (cy + 27) + ' ' + (cx + 31) + ' ' + (cy + 10) + '" fill="none" stroke="#bcd6ef" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M' + (cx - 30) + ' ' + (cy + 26) + ' Q' + (cx - 18) + ' ' + (cy + 30) + ' ' + (cx - 6) + ' ' + (cy + 28) + '" fill="none" stroke="#d3e4f5" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 8) + '" cy="' + (cy - 12) + '" r="4" fill="#fff"/>';
    return s;
  }

  function agujero(cx, cy, R) {
    return '<polygon points="' + poli(cx, cy, 14, 40, 47, R, 0) + '" fill="#f6fcff" stroke="' + TINTA + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<polygon points="' + poli(cx, cy + 2, 12, 29, 36, R, 0.3) + '" fill="url(#j-lago-ga)" stroke="#0a2240" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse class="j-lago-ola" cx="' + (cx - 3) + '" cy="' + (cy - 5) + '" rx="15" ry="5" fill="none" stroke="#7cc4f5" stroke-width="3" opacity=".85"/>' +
      '<path d="M' + (cx - 14) + ' ' + (cy + 12) + ' q8 -5 16 0" fill="none" stroke="#5aa6dc" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>' +
      '<polygon points="' + poli(cx + 14, cy + 11, 5, 4, 7, R, 0) + '" fill="#fff" stroke="#0a2240" stroke-width="1.5"/>';
  }

  function grieta(x, y, R) {
    var px = x + 18 + R() * 50, py = y + 18 + R() * 50, a = R() * Math.PI * 2, d = 'M' + n1(px) + ' ' + n1(py), rama = '';
    for (var i = 0; i < 4; i++) {
      a += (R() - 0.5) * 1.6;
      var l = 9 + R() * 11;
      px += Math.cos(a) * l; py += Math.sin(a) * l;
      px = Math.max(x + 8, Math.min(x + 92, px)); py = Math.max(y + 8, Math.min(y + 92, py));
      d += ' L' + n1(px) + ' ' + n1(py);
      if (i === 1) rama = 'M' + n1(px) + ' ' + n1(py) + ' l' + n1(Math.cos(a + 1.1) * 11) + ' ' + n1(Math.sin(a + 1.1) * 11);
    }
    return '<path d="' + d + ' ' + rama + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.6 1.6)" opacity=".9"/>' +
      '<path d="' + d + ' ' + rama + '" fill="none" stroke="#6fa9d3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
  }

  function brillo(x, y, R) {
    var bx = x + 22 + R() * 46, by = y + 30 + R() * 44;
    if (R() < 0.5) {
      return '<path d="M' + n1(bx) + ' ' + n1(by) + ' l16 -16 M' + n1(bx + 9) + ' ' + n1(by + 5) + ' l8 -8" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".95"/>';
    }
    return '<path d="M' + n1(bx) + ' ' + n1(by - 9) + ' Q' + n1(bx + 1.5) + ' ' + n1(by - 1.5) + ' ' + n1(bx + 9) + ' ' + n1(by) + ' Q' + n1(bx + 1.5) + ' ' + n1(by + 1.5) +
      ' ' + n1(bx) + ' ' + n1(by + 9) + ' Q' + n1(bx - 1.5) + ' ' + n1(by + 1.5) + ' ' + n1(bx - 9) + ' ' + n1(by) + ' Q' + n1(bx - 1.5) + ' ' + n1(by - 1.5) + ' ' +
      n1(bx) + ' ' + n1(by - 9) + 'Z" fill="#fff"/>';
  }

  function rey(x, y, piel, barba, joya, oscuro) {
    var ojos = oscuro
      ? '<circle cx="-5" cy="-3" r="3.2" fill="#fff"/><circle cx="5" cy="-3" r="3.2" fill="#fff"/><circle cx="-5" cy="-3" r="1.8" fill="' + TINTA + '"/><circle cx="5" cy="-3" r="1.8" fill="' + TINTA + '"/>'
      : '<circle cx="-5" cy="-3" r="2.5" fill="' + TINTA + '"/><circle cx="5" cy="-3" r="2.5" fill="' + TINTA + '"/>';
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="j-lago-rey">' +
      '<circle r="15" fill="' + piel + '" stroke="' + TINTA + '" stroke-width="5"/>' +
      '<path d="M-12.5 1 Q-14 17 0 22 Q14 17 12.5 1 Q6 7 0 7 Q-6 7 -12.5 1Z" fill="' + barba + '" stroke="' + TINTA + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      ojos +
      '<path d="M-13 -9 L-14.5 -27 L-7 -18 L0 -30 L7 -18 L14.5 -27 L13 -9 Z" fill="#f5c242" stroke="' + TINTA + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="0" cy="-15" r="2.8" fill="' + joya + '"/></g></g>';
  }

  function trineo() {
    return '<ellipse cx="0" cy="44" rx="42" ry="8" fill="rgba(23,19,43,.22)"/>' +
      rey(-25, -7, '#f8d9bb', '#ffffff', '#d62f3f', false) +
      rey(25, -7, '#7f5034', '#2a1a12', '#2f7bd6', true) +
      rey(0, -13, '#f2c7a0', '#a0602c', '#1d7a55', false) +
      '<path d="M-44 4 H34 Q47 4 47 15 V22 Q47 32 36 32 H-35 Q-44 32 -44 24 Z" fill="#d62f3f" stroke="' + TINTA + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M-35 14 H38" stroke="#f5c242" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="-27" cy="23" r="3" fill="#f5c242"/><circle cx="1" cy="23" r="3" fill="#f5c242"/><circle cx="29" cy="23" r="3" fill="#f5c242"/>' +
      '<path d="M-37 32 V40 H37 Q52 40 52 25" fill="none" stroke="' + TINTA + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-37 32 V40 H37 Q52 40 52 25" fill="none" stroke="#f5c242" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function dibujarNivel(niv, idx) {
    var R = rnd(4021 + idx * 977), s = [], x, y, i, c;
    var Y0 = TOP + H * C;
    var mx = niv.meta * C + C / 2;
    var sal = salidaDe(niv);
    s.push('<svg viewBox="0 0 ' + ANCHO + ' ' + ALTO + '" xmlns="' + NS + '" role="img" aria-label="Lago helado con rocas, montones de nieve y agujeros">');
    s.push('<defs>' +
      '<linearGradient id="j-lago-gh" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#e6f7ff"/><stop offset=".55" stop-color="#c3e6fb"/><stop offset="1" stop-color="#a3d3f2"/></linearGradient>' +
      '<radialGradient id="j-lago-ga" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#2d70ab"/><stop offset=".6" stop-color="#0e355f"/><stop offset="1" stop-color="#061a33"/></radialGradient>' +
      '<linearGradient id="j-lago-gr" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#c2cad8"/><stop offset="1" stop-color="#76809a"/></linearGradient>' +
      '<linearGradient id="j-lago-gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc6ef"/><stop offset="1" stop-color="#e3f0ff"/></linearGradient>' +
      '</defs>');

    // hielo
    s.push('<rect x="0" y="' + TOP + '" width="' + ANCHO + '" height="' + (H * C) + '" fill="url(#j-lago-gh)"/>');
    [140, 430, 760, 1010].forEach(function (a, k) {
      var w = k % 2 ? 46 : 80;
      s.push('<polygon points="' + a + ',' + TOP + ' ' + (a + w) + ',' + TOP + ' ' + (a + w - 560) + ',' + Y0 + ' ' + (a - 560) + ',' + Y0 + '" fill="#fff" opacity=".17"/>');
    });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      s.push('<rect x="' + (x * C + 5) + '" y="' + (TOP + y * C + 5) + '" width="90" height="90" rx="17" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/>');
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      c = celda(niv, x, y);
      var r = R();
      if (c !== '.') continue;
      if (r < 0.3) s.push(grieta(x * C, TOP + y * C, R));
      else if (r < 0.52) s.push(brillo(x * C, TOP + y * C, R));
    }
    // marca de salida
    s.push('<circle cx="' + (sal.x * C + 50) + '" cy="' + (TOP + sal.y * C + 50) + '" r="38" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="5" stroke-dasharray="10 8"/>');
    // agujeros
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (celda(niv, x, y) === 'O') s.push(agujero(x * C + 50, TOP + y * C + 50, R));

    // orilla de abajo (de donde vienen los Reyes)
    var orilla = 'M0 ' + Y0;
    for (i = 0; i < 14; i++) orilla += ' Q' + (i * 50 + 25) + ' ' + (Y0 - 11) + ' ' + (i * 50 + 50) + ' ' + Y0;
    s.push('<path d="' + orilla + ' L' + ANCHO + ' ' + ALTO + ' L0 ' + ALTO + ' Z" fill="#f4f9ff"/>');
    s.push('<path d="' + orilla + '" fill="none" stroke="' + TINTA + '" stroke-width="5"/>');
    s.push('<path d="M40 ' + (Y0 + 30) + ' q12 -6 24 0 M600 ' + (Y0 + 26) + ' q14 -7 28 0 M300 ' + (Y0 + 34) + ' q10 -5 20 0" fill="none" stroke="#c9ddf1" stroke-width="4" stroke-linecap="round"/>');
    var fx = sal.x * C + 50 + (sal.x < W - 1 ? 34 : -34);
    s.push('<path d="M' + fx + ' ' + (Y0 + 40) + ' V' + (Y0 + 8) + '" stroke="' + TINTA + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M' + fx + ' ' + (Y0 + 8) + ' L' + (fx + 22) + ' ' + (Y0 + 15) + ' L' + fx + ' ' + (Y0 + 22) + ' Z" fill="#d62f3f" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>');

    // orilla de arriba: cielo, nieve, abetos y huellas
    s.push('<rect x="0" y="0" width="' + ANCHO + '" height="' + (TOP + 4) + '" fill="url(#j-lago-gc)"/>');
    s.push('<path d="M0 42 Q90 22 180 38 T360 34 T540 30 T700 36 L700 ' + (TOP + 4) + ' L0 ' + (TOP + 4) + ' Z" fill="#dcebfa"/>');
    s.push('<path d="M0 56 Q80 44 160 52 T330 50 T500 48 T700 54 L700 ' + (TOP + 4) + ' L0 ' + (TOP + 4) + ' Z" fill="#f4f9ff"/>');
    s.push('<path d="M0 56 Q80 44 160 52 T330 50 T500 48 T700 54" fill="none" stroke="#a9c9ea" stroke-width="3"/>');
    var at = [];
    for (i = 1; i < W; i++) {
      if (i === niv.meta || i === niv.meta + 1) continue;
      at.push(arbol(i * C + (R() - 0.5) * 16, 70 + R() * 8, 50 + R() * 10));
    }
    for (i = 0; i < W; i++) {
      if (i === niv.meta) continue;
      at.push(arbol(i * C + 50 + (R() - 0.5) * 22, 104 + R() * 12, 76 + R() * 16));
    }
    s.push(at.join(''));
    // camino pisado y huellas grandes en la meta
    s.push('<path d="M' + (mx - 34) + ' ' + (TOP + 4) + ' Q' + (mx - 22) + ' 80 ' + (mx - 14) + ' 50 L' + (mx + 14) + ' 50 Q' + (mx + 22) + ' 80 ' + (mx + 34) + ' ' + (TOP + 4) + ' Z" fill="#e7f0fb"/>');
    s.push('<rect class="j-lago-faro" x="' + (mx - 43) + '" y="42" width="86" height="' + (TOP - 34) + '" rx="22" fill="#ffd34d" fill-opacity=".5" stroke="#d9a11c" stroke-width="6" stroke-dasharray="14 9"/>');
    s.push('<path d="M' + (mx + 30) + ' 30 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z M' + (mx - 34) + ' 58 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z" fill="#f5c242" stroke="' + TINTA + '" stroke-width="2.5" stroke-linejoin="round"/>');
    s.push(huella(mx - 13, TOP - 22, -8, 1) + huella(mx + 13, TOP - 58, 8, 0.86) + huella(mx - 9, TOP - 88, -6, 0.7));
    // costa con festón
    var costa = 'M0 ' + TOP;
    for (i = 0; i < 14; i++) costa += ' Q' + (i * 50 + 25) + ' ' + (TOP + 11) + ' ' + (i * 50 + 50) + ' ' + TOP;
    s.push('<path d="' + costa + ' L' + ANCHO + ' ' + (TOP - 6) + ' L0 ' + (TOP - 6) + ' Z" fill="#f4f9ff"/>');
    s.push('<path d="' + costa + '" fill="none" stroke="' + TINTA + '" stroke-width="5"/>');

    // rocas y montones de nieve
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      c = celda(niv, x, y);
      if (c === 'R') s.push(roca(x * C + 50, TOP + y * C + 50, R));
      else if (c === 'N') s.push(monton(x * C + 50, TOP + y * C + 50));
    }

    s.push('<g class="j-lago-capa-pista"></g>');
    s.push('<g class="j-lago-t"><g class="j-lago-tanim"><g class="j-lago-tflip">' + trineo() + '</g></g></g>');
    s.push('<g class="j-lago-capa-fx"></g>');
    s.push('</svg>');
    return s.join('');
  }

  /* ---------- estilo ---------- */

  var CSS = [
    '.j-lago{display:flex;flex-direction:column;gap:12px}',
    '.j-lago-cab{display:flex;align-items:baseline;justify-content:space-between;gap:10px;white-space:nowrap;line-height:1.2}',
    '.j-lago-nivel{font-family:var(--tit);font-weight:800;font-size:20px}',
    '.j-lago-mov{font-size:16px;font-weight:600;color:var(--gris)}',
    '.j-lago-mov b{color:var(--tinta);font-variant-numeric:tabular-nums;font-size:18px}',
    '.j-lago-abajo{display:flex;flex-wrap:wrap;gap:10px}',
    '.j-lago-abajo .btn{flex:1 1 190px;white-space:nowrap;padding-left:12px;padding-right:12px}',
    '.j-lago .btn svg{width:22px;height:22px;flex:none}',
    '.j-lago-tablero{position:relative;border:3px solid var(--tinta);border-radius:18px;overflow:hidden;box-shadow:var(--sombra);background:#cfeeff;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:grab}',
    '.j-lago-tablero svg{display:block;width:100%;height:auto}',
    '.j-lago-flechas{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}',
    '.j-lago .j-lago-flecha{min-height:58px;padding:0}',
    '.j-lago .j-lago-flecha svg{width:32px;height:32px}',
    '.j-lago .j-lago-flecha.j-lago-sug{background:var(--oro);animation:j-lago-late .9s ease-in-out infinite}',
    '.j-lago-pista[hidden],.j-lago-cartel[hidden]{display:none!important}',
    '.j-lago-pista:not([hidden]){animation:popb .45s ease-out}',
    '.j-lago-cartel{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none;padding:16px}',
    '.j-lago-cartel span{background:#fff;color:var(--tinta);border:3px solid var(--tinta);border-radius:18px;box-shadow:0 5px 0 var(--tinta);padding:12px 20px;font-family:var(--tit);font-weight:800;font-size:clamp(22px,6vw,30px);line-height:1.1;text-align:center;animation:popb .5s ease-out}',
    '.j-lago-cartel span small{display:block;font-family:var(--txt);font-weight:600;font-size:15px;color:var(--gris);margin-top:4px}',
    '.j-lago-parpadea{animation:j-lago-parp .8s ease-in-out infinite}',
    '.j-lago-faro{animation:j-lago-faro 1.6s ease-in-out infinite}',
    '.j-lago-rey{animation:j-lago-bote 1.8s ease-in-out infinite}',
    '.j-lago-ola{animation:j-lago-parp 2.4s ease-in-out infinite}',
    '.j-lago-calma .j-lago-parpadea,.j-lago-calma .j-lago-faro,.j-lago-calma .j-lago-rey,.j-lago-calma .j-lago-ola,.j-lago-calma .j-lago-sug{animation:none!important}',
    '@keyframes j-lago-parp{50%{opacity:.3}}',
    '@keyframes j-lago-faro{50%{opacity:.55}}',
    '@keyframes j-lago-bote{50%{transform:translateY(-2.5px)}}',
    '@keyframes j-lago-late{50%{transform:scale(1.06)}}'
  ].join('\n');

  function estilo() {
    if (document.getElementById('estilo-lago')) return;
    var s = document.createElement('style');
    s.id = 'estilo-lago';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ICONO_REINICIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M4.5 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICONO_PISTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18.5h5M10.5 21.5h3M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.7.6 1.2 1.4 1.2 2.3h5c0-.9.5-1.7 1.2-2.3A6.2 6.2 0 0 0 12 2.8z" fill="#fff" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  function iconoFlecha(ang) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(' + ang + 'deg)"><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* ---------- juego ---------- */

  function suave(p) { return p * p * (3 - 2 * p) * 0.45 + p * 0.55; }
  function rebote(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }

  function montar(caja, api) {
    estilo();
    api = api || {};
    var calma = !!api.calma;
    var vivo = true, timers = [], tweens = [], raf = 0;
    var st = {
      nivel: 0, x: 0, y: 0, movs: 0, cara: 1, animando: false, bloqueo: false, transicion: false, fin: false,
      pendiente: null, caidas: 0, tNivel: 0, ultimaPista: -1e12, ganarHecho: false, pistaPedida: 0
    };
    var niv, svg, gT, gAnim, gFlip, capaPista, capaFx, cartel, sw = null;

    function son(n) { try { if (api.sonido) api.sonido(n); } catch (e) { /* nada */ } }
    function decir(t) { try { if (api.decir) api.decir(t); } catch (e) { /* nada */ } }
    function despues(ms, fn) {
      var t = setTimeout(function () {
        var i = timers.indexOf(t);
        if (i >= 0) timers.splice(i, 1);
        if (vivo) fn();
      }, ms);
      timers.push(t);
      return t;
    }
    function animar(dur, fn, fin) {
      tweens.push({ t0: performance.now(), dur: Math.max(1, dur), fn: fn, fin: fin });
      if (!raf) raf = requestAnimationFrame(cuadro);
    }
    function cuadro() {
      raf = 0;
      if (!vivo) return;
      var ahora = performance.now(), lista = tweens.slice();
      for (var i = 0; i < lista.length; i++) {
        var tw = lista[i], p = Math.max(0, Math.min(1, (ahora - tw.t0) / tw.dur));
        tw.fn(p);
        if (p >= 1) {
          var k = tweens.indexOf(tw);
          if (k >= 0) tweens.splice(k, 1);
          if (tw.fin) tw.fin();
        }
      }
      if (tweens.length && vivo) raf = requestAnimationFrame(cuadro);
    }

    caja.innerHTML =
      '<div class="j-lago">' +
        '<div class="j-lago-cab">' +
          '<span class="j-lago-nivel">Nivel 1 de 2</span><span class="j-lago-mov">Movimientos: <b>0</b></span>' +
        '</div>' +
        '<div class="j-lago-tablero"></div>' +
        '<div class="j-lago-flechas">' +
          '<button type="button" class="btn claro j-lago-flecha" data-dir="izquierda" aria-label="Izquierda">' + iconoFlecha(180) + '</button>' +
          '<button type="button" class="btn claro j-lago-flecha" data-dir="arriba" aria-label="Arriba">' + iconoFlecha(-90) + '</button>' +
          '<button type="button" class="btn claro j-lago-flecha" data-dir="abajo" aria-label="Abajo">' + iconoFlecha(90) + '</button>' +
          '<button type="button" class="btn claro j-lago-flecha" data-dir="derecha" aria-label="Derecha">' + iconoFlecha(0) + '</button>' +
        '</div>' +
        '<div class="j-lago-abajo">' +
          '<button type="button" class="btn claro j-lago-otra">' + ICONO_REINICIO + 'Volver a empezar</button>' +
          '<button type="button" class="btn oro j-lago-pista" hidden>' + ICONO_PISTA + '<span>Pista</span></button>' +
        '</div>' +
      '</div>';

    var raiz = caja.querySelector('.j-lago');
    var tablero = raiz.querySelector('.j-lago-tablero');
    var txtNivel = raiz.querySelector('.j-lago-nivel');
    var txtMov = raiz.querySelector('.j-lago-mov b');
    var btnOtra = raiz.querySelector('.j-lago-otra');
    var btnPista = raiz.querySelector('.j-lago-pista');
    var txtPista = btnPista.querySelector('span');
    var flechas = {};
    Array.prototype.forEach.call(raiz.querySelectorAll('.j-lago-flecha'), function (b) { flechas[b.getAttribute('data-dir')] = b; });
    if (calma) raiz.classList.add('j-lago-calma');

    function px(x) { return x * C + C / 2; }
    function py(y) { return y < 0 ? TOP - 46 : TOP + y * C + C / 2; }
    function ponT(x, y) { gT.setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(y) + ')'); }
    function animT(tx, ty, rot, sx, sy) {
      gAnim.setAttribute('transform', 'translate(' + n1(tx) + ' ' + n1(ty) + ') rotate(' + n1(rot) + ') scale(' + n3(sx) + ' ' + n3(sy) + ')');
    }
    function caraT() { gFlip.setAttribute('transform', 'scale(' + st.cara + ' 1)'); }
    function pintarInfo() {
      txtNivel.textContent = 'Nivel ' + (st.nivel + 1) + ' de ' + NIVELES.length;
      txtMov.textContent = String(st.movs);
    }

    function cargarNivel(i) {
      st.nivel = i;
      niv = NIVELES[i];
      var s = salidaDe(niv);
      st.x = s.x; st.y = s.y; st.movs = 0; st.caidas = 0; st.pendiente = null;
      st.tNivel = Date.now(); st.ultimaPista = -1e12;
      tablero.innerHTML = dibujarNivel(niv, i) + '<div class="j-lago-cartel" hidden></div>';
      svg = tablero.querySelector('svg');
      gT = svg.querySelector('.j-lago-t');
      gAnim = svg.querySelector('.j-lago-tanim');
      gFlip = svg.querySelector('.j-lago-tflip');
      capaPista = svg.querySelector('.j-lago-capa-pista');
      capaFx = svg.querySelector('.j-lago-capa-fx');
      cartel = tablero.querySelector('.j-lago-cartel');
      st.cara = s.x >= niv.meta ? -1 : 1;
      caraT();
      ponT(px(st.x), py(st.y));
      animT(0, 0, 0, 1, 1);
      quitarPista();
      btnPista.hidden = true;
      pintarInfo();
    }

    function mostrarCartel(txt, sub) {
      cartel.innerHTML = '<span>' + txt + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
      cartel.hidden = false;
    }

    /* --- efectos --- */
    function nuevo(tag, attrs, padre) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (padre || capaFx).appendChild(e);
      return e;
    }
    function particulas(lista, dur, grav) {
      if (calma || !lista.length) return;
      var g = nuevo('g', {});
      var els = lista.map(function (q) {
        return q.rect
          ? nuevo('rect', { x: -q.r, y: -q.r * 0.6, width: q.r * 2, height: q.r * 1.2, rx: 2, fill: q.color }, g)
          : nuevo('circle', { r: q.r, fill: q.color, stroke: q.borde || 'none', 'stroke-width': q.borde ? 2 : 0 }, g);
      });
      animar(dur, function (p) {
        var t = p * dur / 1000;
        for (var i = 0; i < lista.length; i++) {
          var q = lista[i], x = q.x + q.vx * t, y = q.y + q.vy * t + 0.5 * grav * t * t;
          els[i].setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1((q.giro || 0) * t) + ')');
          els[i].setAttribute('opacity', n3(Math.max(0, 1 - p * p)));
        }
      }, function () { if (g.parentNode) g.parentNode.removeChild(g); });
    }
    function nieveChoque(x, y, d) {
      var l = [];
      for (var i = 0; i < 6; i++) {
        var a = Math.atan2(-d[1], -d[0]) + (Math.random() - 0.5) * 2.2, v = 60 + Math.random() * 90;
        l.push({ x: x + d[0] * 40, y: y + d[1] * 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 4, color: '#fff', borde: '#9cc7ea' });
      }
      particulas(l, 380, 160);
    }
    function salpicar(x, y) {
      var l = [];
      for (var i = 0; i < 14; i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 160 + Math.random() * 220;
        l.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 5, color: i % 3 ? '#4fa3e0' : '#dff2ff', borde: TINTA });
      }
      particulas(l, 750, 900);
    }
    function chispas(x, y) {
      var l = [], cols = ['#f5c242', '#fff', '#f5c242', '#d62f3f'];
      for (var i = 0; i < 16; i++) {
        var a = (i / 16) * Math.PI * 2, v = 140 + Math.random() * 120;
        l.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 + Math.random() * 4, color: cols[i % 4], borde: TINTA });
      }
      particulas(l, 900, 220);
    }
    function confeti() {
      var l = [], cols = ['#d62f3f', '#f5c242', '#1d7a55', '#ffffff', '#2f7bd6'];
      for (var i = 0; i < 46; i++) {
        l.push({ x: Math.random() * ANCHO, y: -20 - Math.random() * 160, vx: (Math.random() - 0.5) * 120, vy: 160 + Math.random() * 200,
          r: 7 + Math.random() * 5, color: cols[i % cols.length], rect: true, giro: (Math.random() - 0.5) * 900 });
      }
      particulas(l, 2200, 380);
    }
    function chof(x, y) {
      var tx = nuevo('text', {
        x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'Fraunces,Georgia,serif', 'font-weight': '900', 'font-size': '50',
        fill: '#fff', stroke: TINTA, 'stroke-width': '9', 'stroke-linejoin': 'round', 'paint-order': 'stroke'
      });
      tx.textContent = '¡CHOF!';
      var ox = Math.max(110, Math.min(ANCHO - 110, x)), oy = Math.max(TOP + 60, y - 58);
      animar(calma ? 700 : 1100, function (p) {
        var e = p < 0.25 ? rebote(p / 0.25) : 1, op = p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25;
        tx.setAttribute('transform', 'translate(' + n1(ox) + ' ' + n1(oy - p * 26) + ') rotate(-6) scale(' + n3(0.4 + 0.6 * e) + ')');
        tx.setAttribute('opacity', n3(op));
      }, function () { if (tx.parentNode) tx.parentNode.removeChild(tx); });
    }

    /* --- movimiento --- */
    function quitarPista() {
      if (capaPista) capaPista.innerHTML = '';
      for (var k in flechas) flechas[k].classList.remove('j-lago-sug');
    }

    function intentar(dir) {
      if (!vivo || st.fin || st.transicion || st.bloqueo) return;
      if (st.animando) { st.pendiente = dir; return; }
      ejecutar(dir);
    }
    function siguiente() {
      var p = st.pendiente;
      st.pendiente = null;
      if (p === 'reinicio') reiniciar();
      else if (p) intentar(p);
    }

    function topeton(d) {
      son('toque');
      animar(calma ? 60 : 220, function (p) {
        var k = Math.sin(p * Math.PI * 2) * (1 - p) * 8;
        animT(d[0] * k, d[1] * k, 0, 1, 1);
      }, function () { animT(0, 0, 0, 1, 1); });
    }

    function aplastar(d) {
      if (calma) return;
      animar(190, function (p) {
        var k = Math.sin(p * Math.PI) * 0.16;
        if (d[0]) animT(d[0] * k * 20, 0, 0, 1 - k, 1 + k * 0.6);
        else animT(0, d[1] * k * 20, 0, 1 + k * 0.6, 1 - k);
      }, function () { animT(0, 0, 0, 1, 1); });
    }

    function ejecutar(dir) {
      var r = mover(niv, st.x, st.y, dir), d = DIRS[dir];
      quitarPista();
      if (d[0]) { st.cara = d[0]; caraT(); }
      if (r.tipo === 'nada') { topeton(d); return; }
      st.movs++;
      pintarInfo();
      son('paso');
      var x0 = px(st.x), y0 = py(st.y), x1 = px(r.x), y1 = py(r.y);
      st.animando = true;
      if (r.tipo !== 'para') { st.bloqueo = true; st.pendiente = null; }
      var dist = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      var dur = calma ? 80 + dist * 0.25 : 110 + dist * 0.72;
      animar(dur, function (p) {
        var e = suave(p);
        ponT(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e);
      }, function () {
        st.x = r.x; st.y = r.y;
        if (r.tipo === 'para') {
          aplastar(d);
          nieveChoque(x1, y1, d);
          st.animando = false;
          siguiente();
        } else if (r.tipo === 'cae') {
          caer(x1, y1);
        } else {
          llegar();
        }
      });
    }

    var FRASES_CAIDA = [
      '¡Chof! Melchor dice que el agua está «fresquita»… Volvemos a la salida, que no pasa nada.',
      '¡Chof otra vez! Baltasar ya tiene la barba hecha un carámbano. ¡Desde la salida, Natalia!',
      '¡Chof! Gaspar dice que él también se habría caído ahí. ¡Ánimo!'
    ];

    function caer(x, y) {
      st.caidas++;
      son('mal');
      salpicar(x, y);
      chof(x, y);
      if (st.caidas === 1) decir(FRASES_CAIDA[st.nivel % 2]);
      else if (st.caidas === 4) decir(FRASES_CAIDA[2]);
      animar(calma ? 120 : 520, function (p) {
        var e = p * p;
        animT(0, 8 * e, calma ? 0 : 320 * e, 1 - e, 1 - e);
      }, function () {
        animT(0, 0, 0, 0, 0);
        despues(calma ? 150 : 480, function () {
          var s = salidaDe(niv);
          st.x = s.x; st.y = s.y;
          ponT(px(s.x), py(s.y));
          aparecer(function () { st.animando = false; st.bloqueo = false; });
        });
      });
    }

    function aparecer(fin) {
      animar(calma ? 80 : 340, function (p) {
        var e = rebote(p);
        animT(0, 0, 0, e, e);
      }, function () { animT(0, 0, 0, 1, 1); if (fin) fin(); });
    }

    function saltitos() {
      if (calma) return;
      animar(900, function (p) {
        var k = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p * 0.4);
        animT(0, -26 * k, 0, 1, 1);
      }, function () { animT(0, 0, 0, 1, 1); });
    }

    function llegar() {
      st.transicion = true;
      st.animando = false;
      st.bloqueo = false;
      st.pendiente = null;
      btnPista.hidden = true;
      quitarPista();
      chispas(px(niv.meta), TOP - 50);
      saltitos();
      if (st.nivel < NIVELES.length - 1) {
        son('bien');
        decir('¡Bravo, Natalia! Primera parte cruzada. Ahora viene el hielo de verdad, lleno de agujeros… ¡piensa antes de deslizar!');
        mostrarCartel('¡Primera orilla!', st.movs + ' movimientos');
        despues(calma ? 900 : 2000, function () { cambiarNivel(st.nivel + 1); });
      } else {
        st.fin = true;
        son('gana');
        confeti();
        mostrarCartel('¡Lago cruzado!', 'Las huellas siguen hacia el bosque…');
        decir('¡Lo has conseguido, Natalia! Las huellas del secuestrador siguen hacia el bosque. ¡Vamos a por Papá Noel!');
        despues(calma ? 500 : 1300, function () {
          if (!st.ganarHecho) { st.ganarHecho = true; if (api.ganar) api.ganar(); }
        });
      }
    }

    function cambiarNivel(i) {
      animar(calma ? 60 : 240, function (p) { svg.style.opacity = String(1 - p); }, function () {
        cargarNivel(i);
        svg.style.opacity = '0';
        animar(calma ? 60 : 280, function (p) { svg.style.opacity = String(p); }, function () {
          svg.style.opacity = '';
          st.transicion = false;
        });
      });
    }

    function reiniciar() {
      quitarPista();
      var s = salidaDe(niv);
      st.x = s.x; st.y = s.y; st.movs = 0;
      pintarInfo();
      st.animando = true;
      ponT(px(s.x), py(s.y));
      animT(0, 0, 0, 0, 0);
      aparecer(function () { st.animando = false; siguiente(); });
    }

    /* --- pista --- */
    var REYES = ['Melchor', 'Gaspar', 'Baltasar'];
    function pistaLista() {
      return !st.fin && !st.transicion && (Date.now() - st.tNivel >= 60000 || st.caidas >= 4);
    }
    function actualizarPista() {
      if (!pistaLista()) { if (!btnPista.hidden) btnPista.hidden = true; return; }
      if (btnPista.hidden) btnPista.hidden = false;
      var espera = Math.ceil((st.ultimaPista + 8000 - Date.now()) / 1000);
      if (espera > 0) {
        btnPista.disabled = true;
        txtPista.textContent = 'Pista (' + espera + ')';
      } else {
        btnPista.disabled = false;
        txtPista.textContent = 'Pista';
      }
    }
    function darPista() {
      if (!pistaLista() || st.animando || st.bloqueo || Date.now() - st.ultimaPista < 8000) return;
      var sol = camino(niv, st.x, st.y);
      if (!sol || !sol.length) return;
      var dir = sol[0];
      st.ultimaPista = Date.now();
      son('toque');
      quitarPista();
      capaPista.innerHTML = '<g transform="translate(' + px(st.x) + ' ' + py(st.y) + ') rotate(' + ANGULO[dir] + ')"><g class="j-lago-parpadea">' +
        '<polygon points="44,-14 98,-14 98,-33 142,0 98,33 98,14 44,14" fill="#f5c242" stroke="' + TINTA + '" stroke-width="6" stroke-linejoin="round"/></g></g>';
      flechas[dir].classList.add('j-lago-sug');
      var quien = REYES[st.pistaPedida % 3];
      st.pistaPedida++;
      decir('Pista de ' + quien + ': desde aquí, desliza hacia ' + NOMBRE[dir] + '.' + (sol.length > 1 ? ' Te quedan ' + sol.length + ' movimientos.' : ' ¡Y ya estás!'));
      actualizarPista();
    }

    /* --- entrada: botones, teclado y deslizar el dedo --- */
    // Tras un toque o clic se quita el foco, para que no quede el anillo dorado.
    function soltarFoco(e) { if (e && e.detail > 0 && e.currentTarget && e.currentTarget.blur) e.currentTarget.blur(); }
    Object.keys(flechas).forEach(function (dir) {
      flechas[dir].addEventListener('click', function (e) { soltarFoco(e); intentar(dir); });
    });
    btnOtra.addEventListener('click', function (e) {
      soltarFoco(e);
      if (st.fin || st.transicion || st.bloqueo) return;
      son('toque');
      if (st.animando) { st.pendiente = 'reinicio'; return; }
      reiniciar();
    });
    btnPista.addEventListener('click', function (e) { soltarFoco(e); darPista(); });

    var TECLAS = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izquierda', ArrowRight: 'derecha' };
    function alTeclear(e) {
      var dir = TECLAS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (!document.body.contains(raiz)) return;
      e.preventDefault();
      intentar(dir);
    }
    window.addEventListener('keydown', alTeclear);

    function dirDe(dx, dy) {
      if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'derecha' : 'izquierda';
      return dy > 0 ? 'abajo' : 'arriba';
    }
    function alBajar(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      sw = { id: e.pointerId, x: e.clientX, y: e.clientY, hecho: false };
      try { tablero.setPointerCapture(e.pointerId); } catch (er) { /* nada */ }
      e.preventDefault();
    }
    function alMover(e) {
      if (!sw || sw.id !== e.pointerId || sw.hecho) return;
      var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) {
        sw.hecho = true;
        intentar(dirDe(dx, dy));
      }
    }
    function alSoltar(e) {
      if (!sw || sw.id !== e.pointerId) return;
      if (!sw.hecho) {
        var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 14) intentar(dirDe(dx, dy));
      }
      sw = null;
    }
    function alCancelar(e) { if (sw && sw.id === e.pointerId) sw = null; }
    function sinScroll(e) { if (e.cancelable) e.preventDefault(); }
    tablero.addEventListener('pointerdown', alBajar);
    tablero.addEventListener('pointermove', alMover);
    tablero.addEventListener('pointerup', alSoltar);
    tablero.addEventListener('pointercancel', alCancelar);
    tablero.addEventListener('touchmove', sinScroll, { passive: false });

    /* --- arranque --- */
    cargarNivel(0);
    var reloj = setInterval(function () { if (vivo) actualizarPista(); }, 400);
    decir('¡Mira, Natalia! Las huellas cruzan el lago helado. Cuidado: el hielo resbala tanto que no se frena hasta chocar con algo.');

    var resolverFn = null;
    if (api.prueba) {
      // Resuelve jugando por el camino normal (mismos movimientos y animaciones).
      resolverFn = function () {
        (function paso() {
          if (!vivo || st.fin) return;
          if (!st.animando && !st.bloqueo && !st.transicion) {
            var sol = camino(niv, st.x, st.y);
            if (sol && sol.length) intentar(sol[0]);
          }
          despues(90, paso);
        })();
      };
      window.__resolver = resolverFn;
    }

    return function desmontar() {
      vivo = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      tweens.length = 0;
      timers.forEach(clearTimeout);
      timers.length = 0;
      clearInterval(reloj);
      window.removeEventListener('keydown', alTeclear);
      tablero.removeEventListener('pointerdown', alBajar);
      tablero.removeEventListener('pointermove', alMover);
      tablero.removeEventListener('pointerup', alSoltar);
      tablero.removeEventListener('pointercancel', alCancelar);
      tablero.removeEventListener('touchmove', sinScroll);
      if (resolverFn && window.__resolver === resolverFn) { try { delete window.__resolver; } catch (e) { window.__resolver = undefined; } }
    };
  }

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS.lago = {
    titulo: 'El lago helado',
    reglas: 'Desliza el dedo sobre el lago (o usa las flechas): el trineo resbala hasta chocar con una roca, un montón de nieve o el borde. Esquiva los agujeros y llega a las huellas de la otra orilla.',
    montar: montar,
    // para las pruebas de node
    _niveles: NIVELES, _mover: mover, _camino: camino, _salida: salidaDe, _W: W, _H: H
  };
})();
