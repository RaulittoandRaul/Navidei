/* Misión Papá Noel — juego «nudos»: Los nudos del Grinch.
   Puzle de desenredar (tipo «Untangle»): se arrastran los nudos hasta que
   ninguna cuerda se cruce. Cada partida se genera a partir de un grafo plano
   con solución conocida (rejilla irregular), desordenado en un círculo.
   Comprobado 500 veces en pruebas/nudos_generador.js. Todo con SVG. */
(function () {
  'use strict';

  var T = 1000;          // lado del tablero en unidades SVG
  var M = 90;            // margen de la solución y del círculo inicial
  var LIM = 62;          // margen al arrastrar: el nudo nunca sale del tablero
  var RN = 44;           // radio visual del nudo
  var TOL = 30;          // un nudo encima de una cuerda ajena cuenta como cruce
  var SEP = 150;         // separación mínima entre nudos en la solución
  var DESPEJE = 80;      // distancia mínima de una cuerda a un nudo ajeno en la solución
  var OCUP = 100;        // radio de «sitio ocupado» para la pista
  var RC = (T - 2 * M) / 2;
  var TINTA = '#17132b';
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- geometría y generador (también los usan las pruebas de node) ---------- */

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function barajar(a, r) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function orient(a, b, c) {
    var v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    return v > 1e-7 ? 1 : (v < -1e-7 ? -1 : 0);
  }
  function enCaja(a, b, c) {
    return Math.min(a[0], b[0]) - 1e-7 <= c[0] && c[0] <= Math.max(a[0], b[0]) + 1e-7 &&
      Math.min(a[1], b[1]) - 1e-7 <= c[1] && c[1] <= Math.max(a[1], b[1]) + 1e-7;
  }
  function segCruzan(a, b, c, d) {
    var o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && enCaja(a, b, c)) return true;
    if (o2 === 0 && enCaja(a, b, d)) return true;
    if (o3 === 0 && enCaja(c, d, a)) return true;
    if (o4 === 0 && enCaja(c, d, b)) return true;
    return false;
  }
  function distSeg(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    var t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  }
  function comparten(a, b) { return a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1]; }

  // Cuenta cruces: pares de cuerdas que se cortan + nudos que tocan una cuerda ajena.
  function cruces(pos, ar) {
    var E = ar.length, mala = [], pares = 0, toques = 0, i, j, v;
    for (i = 0; i < E; i++) mala.push(false);
    for (i = 0; i < E; i++) {
      for (j = i + 1; j < E; j++) {
        if (comparten(ar[i], ar[j])) continue;
        if (segCruzan(pos[ar[i][0]], pos[ar[i][1]], pos[ar[j][0]], pos[ar[j][1]])) { pares++; mala[i] = mala[j] = true; }
      }
    }
    for (v = 0; v < pos.length; v++) {
      for (i = 0; i < E; i++) {
        if (ar[i][0] === v || ar[i][1] === v) continue;
        if (distSeg(pos[v], pos[ar[i][0]], pos[ar[i][1]]) < TOL) { toques++; mala[i] = true; }
      }
    }
    return { total: pares + toques, pares: pares, toques: toques, mala: mala };
  }

  function grados(n, ar) {
    var g = [];
    for (var i = 0; i < n; i++) g.push(0);
    ar.forEach(function (e) { g[e[0]]++; g[e[1]]++; });
    return g;
  }
  function conexo(n, ar) {
    var ady = [], visto = [true], pila = [0], k = 1, i;
    for (i = 0; i < n; i++) ady.push([]);
    for (i = 1; i < n; i++) visto.push(false);
    ar.forEach(function (e) { ady[e[0]].push(e[1]); ady[e[1]].push(e[0]); });
    while (pila.length) {
      var u = pila.pop();
      for (i = 0; i < ady[u].length; i++) {
        var w = ady[u][i];
        if (!visto[w]) { visto[w] = true; k++; pila.push(w); }
      }
    }
    return k === n;
  }

  // Coloca los nudos en un círculo en orden aleatorio. Exige al menos 8 cruces y
  // prefiere un lío «moderado» (12-34 cruces) para que dure unos 2-4 minutos.
  function enCirculo(n, ar, r) {
    var mejor = null, mejorC = Infinity;
    for (var t = 0; t < 300; t++) {
      var orden = [], ini = [], k;
      for (k = 0; k < n; k++) orden.push(k);
      barajar(orden, r);
      var a0 = r() * Math.PI * 2;
      for (k = 0; k < n; k++) {
        var ang = a0 + k / n * Math.PI * 2;
        ini[orden[k]] = [T / 2 + RC * Math.cos(ang), T / 2 + RC * Math.sin(ang)];
      }
      var c = cruces(ini, ar).pares;
      if (c >= 12 && c <= 34) return ini;
      if (c >= 8 && c < mejorC) { mejor = ini; mejorC = c; }
    }
    return mejor;
  }

  // Puzle de reserva (nunca debería hacer falta): rejilla 4x3 regular, 17 cuerdas.
  function reserva(r) {
    var sol = [], ar = [], f, c;
    for (f = 0; f < 3; f++) for (c = 0; c < 4; c++) sol.push([M + c * (T - 2 * M) / 3, M + f * (T - 2 * M) / 2]);
    for (f = 0; f < 3; f++) for (c = 0; c < 4; c++) {
      if (c < 3) ar.push([f * 4 + c, f * 4 + c + 1]);
      if (f < 2) ar.push([f * 4 + c, (f + 1) * 4 + c]);
    }
    return { n: 12, aristas: ar, sol: sol, ini: enCirculo(12, ar, r), reserva: true };
  }

  // Genera un puzle: grafo plano (10-12 nudos, 16-22 cuerdas, grado >= 2, conexo)
  // con su disposición solución, y la disposición inicial en círculo (>= 8 cruces).
  function generar(semilla) {
    var r = rng(semilla || 1);
    for (var intento = 0; intento < 300; intento++) {
      var horiz = r() < 0.5, cols = horiz ? 4 : 3, filas = horiz ? 3 : 4, g = [], i, j, k;
      for (var f = 0; f < filas; f++) for (var c = 0; c < cols; c++) g.push([c + (r() - 0.5) * 0.5, f + (r() - 0.5) * 0.5]);
      var quitar = Math.floor(r() * 3);
      for (i = 0; i < quitar; i++) g.splice(Math.floor(r() * g.length), 1);
      var n = g.length;
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      g.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      if (x1 - x0 < 1 || y1 - y0 < 1) continue;
      var sol = g.map(function (p) {
        return [M + (p[0] - x0) / (x1 - x0) * (T - 2 * M), M + (p[1] - y0) / (y1 - y0) * (T - 2 * M)];
      });
      var separados = true;
      for (i = 0; i < n && separados; i++) for (j = i + 1; j < n; j++) if (dist(sol[i], sol[j]) < SEP) { separados = false; break; }
      if (!separados) continue;

      // cuerdas candidatas entre vecinos, de las más cortas a las más largas (con algo de azar)
      var cand = [];
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        var d = dist(g[i], g[j]);
        if (d <= 2.1) cand.push([i, j, d + r() * 0.5]);
      }
      cand.sort(function (a, b) { return a[2] - b[2]; });
      var ar = [];
      for (k = 0; k < cand.length; k++) {
        var e = [cand[k][0], cand[k][1]], vale = true;
        for (i = 0; i < n && vale; i++) {
          if (i !== e[0] && i !== e[1] && distSeg(sol[i], sol[e[0]], sol[e[1]]) < DESPEJE) vale = false;
        }
        for (i = 0; i < ar.length && vale; i++) {
          if (!comparten(ar[i], e) && segCruzan(sol[ar[i][0]], sol[ar[i][1]], sol[e[0]], sol[e[1]])) vale = false;
        }
        if (vale) ar.push(e);
      }
      // quitar cuerdas al azar hasta el objetivo, sin dejar nudos de grado < 2 ni romper la conexión
      var objetivo = 16 + Math.floor(r() * 7);
      var lista = barajar(ar.slice(), r);
      for (k = 0; k < lista.length && ar.length > objetivo; k++) {
        var gr = grados(n, ar), q = lista[k];
        if (gr[q[0]] <= 2 || gr[q[1]] <= 2) continue;
        var sin = ar.filter(function (x) { return x !== q; });
        if (conexo(n, sin)) ar = sin;
      }
      if (ar.length < 16 || ar.length > 22) continue;
      if (grados(n, ar).some(function (x) { return x < 2; })) continue;
      if (!conexo(n, ar)) continue;
      if (cruces(sol, ar).total !== 0) continue;
      var ini = enCirculo(n, ar, r);
      if (!ini) continue;
      return { n: n, aristas: ar, sol: sol, ini: ini, intentos: intento + 1 };
    }
    return reserva(r);
  }

  // Pista: elige el nudo que, puesto en su sitio de la solución, deja menos cruces.
  // Si ese sitio está ocupado, aparta al que estorba (a su propio sitio si está libre).
  // Devuelve una lista de movimientos [{i, x, y}].
  function elegirPista(pos, sol, ar) {
    var n = pos.length, mejor = null, i, j;
    for (i = 0; i < n; i++) {
      if (dist(pos[i], sol[i]) < 3) continue;
      var p2 = pos.slice();
      p2[i] = sol[i];
      var ocupado = false;
      for (j = 0; j < n; j++) if (j !== i && dist(pos[j], sol[i]) < OCUP) ocupado = true;
      var nota = cruces(p2, ar).total * 10 + (ocupado ? 5 : 0);
      if (!mejor || nota < mejor.nota) mejor = { i: i, nota: nota };
    }
    if (!mejor) return [];
    var nuevo = pos.slice(), movs = [];
    nuevo[mejor.i] = sol[mejor.i];
    movs.push({ i: mejor.i, x: sol[mejor.i][0], y: sol[mejor.i][1] });
    function libre(p, salvo) {
      for (var k = 0; k < n; k++) if (k !== salvo && dist(nuevo[k], p) < OCUP) return false;
      return true;
    }
    for (j = 0; j < n; j++) {
      if (j === mejor.i || dist(pos[j], sol[mejor.i]) >= OCUP) continue;
      var dest = null;
      if (libre(sol[j], j)) dest = sol[j];
      else {
        var hueco = null, hd = Infinity;
        for (var gx = LIM + 20; gx <= T - LIM - 20; gx += 40) {
          for (var gy = LIM + 20; gy <= T - LIM - 20; gy += 40) {
            var c = [gx, gy];
            if (!libre(c, j)) continue;
            var dd = dist(c, pos[j]);
            if (dd < hd) { hd = dd; hueco = c; }
          }
        }
        dest = hueco || sol[j];
      }
      nuevo[j] = dest;
      movs.push({ i: j, x: dest[0], y: dest[1] });
    }
    return movs;
  }

  /* ---------- estilo ---------- */

  var CSS = [
    '.j-nudos{display:flex;flex-direction:column;gap:12px}',
    '.j-nudos-cab{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px}',
    '.j-nudos-marcador{display:flex;align-items:center;gap:10px}',
    '.j-nudos-santa{width:56px;height:56px;flex:none;overflow:visible}',
    '.j-nudos-cruces{font-family:var(--tit);font-weight:800;font-size:22px;line-height:1;white-space:nowrap}',
    '.j-nudos-cruces b{display:inline-block;min-width:1.7em;padding:4px 8px;margin-left:6px;border:3px solid var(--tinta);border-radius:12px;background:var(--rojo);color:#fff;text-align:center;font-variant-numeric:tabular-nums;box-shadow:0 3px 0 var(--tinta);transition:background .25s}',
    '.j-nudos-cruces.j-nudos-cero b{background:var(--bien)}',
    '.j-nudos .btn svg{width:22px;height:22px;flex:none}',
    '.j-nudos-pista{width:100%}',
    '.j-nudos-pista[hidden]{display:none!important}',
    '.j-nudos-pista:not([hidden]){animation:popb .45s ease-out}',
    '.j-nudos-tablero{position:relative;width:100%;border:3px solid var(--tinta);border-radius:18px;overflow:hidden;box-shadow:var(--sombra);background:#5e3b22;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
    '.j-nudos-tablero svg{display:block;width:100%;height:auto;aspect-ratio:1/1;touch-action:none;cursor:pointer}',
    '.j-nudos-ayuda{font-size:15px;color:var(--gris);text-align:center;line-height:1.35}',
    '.j-nudos-ayuda b{color:var(--rojo2)}',
    '.j-nudos-cuerda path{fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.j-nudos-cuerda .o{stroke:#1a0f08;stroke-width:27px}',
    '.j-nudos-cuerda .b{stroke:#c98e4f;stroke-width:18px;transition:stroke .3s}',
    '.j-nudos-cuerda .h{stroke:#f2d29e;stroke-width:7px;stroke-dasharray:11px 12px;transition:stroke .3s}',
    '.j-nudos-cuerda.j-nudos-cruza .b{stroke:#e23b4a}',
    '.j-nudos-cuerda.j-nudos-cruza .h{stroke:#ffb1b6}',
    '.j-nudos-ganado .j-nudos-cuerda .b{stroke:#e3a91d}',
    '.j-nudos-ganado .j-nudos-cuerda .h{stroke:#fff2a6}',
    '.j-nudos-aro{opacity:0;transition:opacity .2s}',
    '.j-nudos-activo .j-nudos-aro{opacity:1}',
    '.j-nudos-santa .j-nudos-sc{transition:opacity .4s}',
    '.j-nudos-santa .j-nudos-sb{opacity:0;transition:opacity .4s}',
    '.j-nudos-ganado .j-nudos-santa .j-nudos-sc{opacity:0}',
    '.j-nudos-ganado .j-nudos-santa .j-nudos-sb{opacity:1}',
    '.j-nudos-ganado .j-nudos-santa{animation:j-nudos-bote .6s ease-in-out 3}',
    '.j-nudos-cartel{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none;padding:16px}',
    '.j-nudos-cartel[hidden]{display:none!important}',
    '.j-nudos-cartel span{background:#fff;color:var(--tinta);border:3px solid var(--tinta);border-radius:18px;box-shadow:0 5px 0 var(--tinta);padding:12px 20px;font-family:var(--tit);font-weight:800;font-size:clamp(22px,6vw,30px);line-height:1.1;text-align:center;animation:popb .5s ease-out}',
    '.j-nudos-cartel span small{display:block;font-family:var(--txt);font-weight:600;font-size:15px;color:var(--gris);margin-top:4px}',
    '.j-nudos-calma *{animation:none!important;transition:none!important}',
    '@keyframes j-nudos-bote{50%{transform:translateY(-6px) rotate(-4deg)}}'
  ].join('\n');

  function estilo() {
    if (document.getElementById('estilo-nudos')) return;
    var s = document.createElement('style');
    s.id = 'estilo-nudos';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ICONO_PISTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18.5h5M10.5 21.5h3M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.7.6 1.2 1.4 1.2 2.3h5c0-.9.5-1.7 1.2-2.3A6.2 6.2 0 0 0 12 2.8z" fill="#fff" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  // Papá Noel atado (las cuerdas y las cejas preocupadas se van al ganar).
  var SANTA = '<svg class="j-nudos-santa" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M13 27 C14 11 29 4 43 9 C50 12 53 17 55 23 L47 25 Z" fill="#d62f3f" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="55" cy="23" r="5.5" fill="#fff" stroke="' + TINTA + '" stroke-width="3"/>' +
    '<circle cx="32" cy="36" r="14" fill="#f6d2b5" stroke="' + TINTA + '" stroke-width="3"/>' +
    '<rect x="11" y="23" width="42" height="9" rx="4.5" fill="#fff" stroke="' + TINTA + '" stroke-width="3"/>' +
    '<path d="M17 37 Q15 59 32 61 Q49 59 47 37 Q41 45 32 45 Q23 45 17 37 Z" fill="#fff" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="26.5" cy="36" r="2.2" fill="' + TINTA + '"/><circle cx="37.5" cy="36" r="2.2" fill="' + TINTA + '"/>' +
    '<g class="j-nudos-sb"><path d="M26 48 Q32 54 38 48 Z" fill="#a81f2e" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="22" cy="40.5" r="2.6" fill="#f3a0a0"/><circle cx="42" cy="40.5" r="2.6" fill="#f3a0a0"/></g>' +
    '<path d="M23 45 Q27 41 32 44 Q37 41 41 45 Q37 47 32 45.5 Q27 47 23 45 Z" fill="#fff" stroke="' + TINTA + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<circle cx="32" cy="41" r="2.6" fill="#e88a7a"/>' +
    '<g class="j-nudos-sc">' +
      '<path d="M23 31.5 L29 33 M41 31.5 L35 33" stroke="' + TINTA + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M4 41 L60 51 M6 53 L58 39" stroke="' + TINTA + '" stroke-width="8.5" stroke-linecap="round"/>' +
      '<path d="M4 41 L60 51 M6 53 L58 39" stroke="#c98e4f" stroke-width="4.5" stroke-linecap="round"/>' +
      '<circle cx="32" cy="46.2" r="4.4" fill="#c98e4f" stroke="' + TINTA + '" stroke-width="2.5"/>' +
    '</g></svg>';

  function fondoMadera() {
    var R = rng(20270106), s = '', alto = T / 6;
    var tonos = ['#6b4428', '#5d3a21', '#70492c', '#623f25', '#5a371e', '#6c452a'];
    for (var k = 0; k < 6; k++) {
      var y = k * alto;
      s += '<rect x="0" y="' + y.toFixed(1) + '" width="' + T + '" height="' + (alto + 1).toFixed(1) + '" fill="' + tonos[k] + '"/>';
      for (var l = 0; l < 5; l++) {
        var gy = y + 18 + l * (alto - 30) / 4 + (R() - 0.5) * 10, a = (R() - 0.5) * 16;
        s += '<path d="M-10 ' + gy.toFixed(1) + ' Q250 ' + (gy + a).toFixed(1) + ' 500 ' + gy.toFixed(1) + ' T1010 ' + (gy + (R() - 0.5) * 8).toFixed(1) +
          '" fill="none" stroke="' + (l % 2 ? 'rgba(255,214,165,.08)' : 'rgba(28,14,4,.28)') + '" stroke-width="' + (l % 2 ? 2.5 : 3.5) + '"/>';
      }
      var kx = 120 + R() * 760, ky = y + 40 + R() * (alto - 80);
      s += '<ellipse cx="' + kx.toFixed(1) + '" cy="' + ky.toFixed(1) + '" rx="22" ry="10" fill="rgba(35,18,6,.35)" stroke="rgba(28,14,4,.45)" stroke-width="3"/>' +
        '<ellipse cx="' + kx.toFixed(1) + '" cy="' + ky.toFixed(1) + '" rx="34" ry="17" fill="none" stroke="rgba(28,14,4,.25)" stroke-width="2.5"/>';
      s += '<circle cx="34" cy="' + (y + alto / 2).toFixed(1) + '" r="8" fill="#9aa0ad" stroke="#24160b" stroke-width="3"/>' +
        '<circle cx="' + (T - 34) + '" cy="' + (y + alto / 2).toFixed(1) + '" r="8" fill="#9aa0ad" stroke="#24160b" stroke-width="3"/>';
      if (k) s += '<rect x="0" y="' + (y - 3).toFixed(1) + '" width="' + T + '" height="6" fill="#2a180b"/>';
    }
    s += '<rect x="0" y="0" width="' + T + '" height="' + T + '" fill="url(#j-nudos-vin)"/>';
    return s;
  }

  var NUDO = '<g class="j-nudos-nin">' +
    '<ellipse cx="6" cy="11" rx="47" ry="42" fill="rgba(10,4,0,.45)"/>' +
    '<circle class="j-nudos-aro" r="62" fill="rgba(245,194,66,.25)" stroke="#f5c242" stroke-width="9"/>' +
    '<circle r="' + RN + '" fill="url(#j-nudos-gb)"/>' +
    '<g clip-path="url(#j-nudos-clip)">' +
      '<path d="M-52 -18 Q0 -32 52 -18 M-52 1 Q0 -13 52 1 M-52 20 Q0 6 52 20" fill="none" stroke="#7b4a20" stroke-width="13"/>' +
      '<path d="M-52 -18 Q0 -32 52 -18 M-52 1 Q0 -13 52 1 M-52 20 Q0 6 52 20" fill="none" stroke="#efc488" stroke-width="7"/>' +
      '<path d="M-20 -52 Q-32 0 -20 52 M1 -52 Q-11 0 1 52 M22 -52 Q10 0 22 52" fill="none" stroke="#7b4a20" stroke-width="13"/>' +
      '<path d="M-20 -52 Q-32 0 -20 52 M1 -52 Q-11 0 1 52 M22 -52 Q10 0 22 52" fill="none" stroke="#f6d4a0" stroke-width="7"/>' +
    '</g>' +
    '<circle r="' + RN + '" fill="none" stroke="' + TINTA + '" stroke-width="6"/>' +
    '<ellipse cx="-15" cy="-18" rx="12" ry="7" fill="#fff" opacity=".4" transform="rotate(-30 -15 -18)"/>' +
    '</g>';

  /* ---------- juego ---------- */

  function rebote(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function suave(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function limitar(v) { return Math.max(LIM, Math.min(T - LIM, v)); }

  function montar(caja, api) {
    estilo();
    api = api || {};
    var calma = !!api.calma;
    var vivo = true, timers = [], tweens = [], raf = 0;
    var juego = generar(((Math.random() * 4294967295) >>> 0) || 7);
    var n = juego.n, ar = juego.aristas, sol = juego.sol;
    var pos = juego.ini.map(function (p) { return p.slice(); });
    var t0 = Date.now(), ultimaPista = -1e12, pistas = 0;
    var ganado = false, ganarHecho = false, bloqueado = false, drag = null, avisoCasi = false;
    var holgura = 0, escalas = [];
    for (var z = 0; z < n; z++) escalas.push(1);

    function son(nm) { try { if (api.sonido) api.sonido(nm); } catch (e) { /* nada */ } }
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

    // ----- montaje del DOM -----
    var s = [];
    s.push('<svg viewBox="0 0 ' + T + ' ' + T + '" xmlns="' + NS + '" role="img" aria-label="Cuerdas con nudos: arrastra los nudos para desenredarlas">');
    s.push('<defs>' +
      '<radialGradient id="j-nudos-gb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#f4d29c"/><stop offset=".55" stop-color="#d39a5b"/><stop offset="1" stop-color="#a5662f"/></radialGradient>' +
      '<radialGradient id="j-nudos-vin" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>' +
      '<clipPath id="j-nudos-clip"><circle r="' + (RN - 1) + '"/></clipPath>' +
      '</defs>');
    s.push('<g>' + fondoMadera() + '</g>');
    s.push('<g class="j-nudos-cuerdas">');
    ar.forEach(function () { s.push('<g class="j-nudos-cuerda"><path class="o"/><path class="b"/><path class="h"/></g>'); });
    s.push('</g><g class="j-nudos-nudos">');
    for (var q = 0; q < n; q++) s.push('<g class="j-nudos-nudo" data-i="' + q + '">' + NUDO + '</g>');
    s.push('</g><g class="j-nudos-fx"></g></svg>');

    caja.innerHTML =
      '<div class="j-nudos">' +
        '<div class="j-nudos-cab">' +
          '<div class="j-nudos-marcador">' + SANTA + '<span class="j-nudos-cruces">Cruces: <b>0</b></span></div>' +
        '</div>' +
        '<div class="j-nudos-tablero">' + s.join('') + '<div class="j-nudos-cartel" hidden></div></div>' +
        '<p class="j-nudos-ayuda">Las cuerdas <b>rojas</b> se cruzan con otra. ¡Mueve los nudos hasta que no quede ninguna!</p>' +
        '<button type="button" class="btn oro j-nudos-pista" hidden>' + ICONO_PISTA + '<span>Pista</span></button>' +
      '</div>';

    var raiz = caja.querySelector('.j-nudos');
    var svg = raiz.querySelector('.j-nudos-tablero svg');
    var capaNudos = svg.querySelector('.j-nudos-nudos');
    var capaFx = svg.querySelector('.j-nudos-fx');
    var cuerdas = Array.prototype.slice.call(svg.querySelectorAll('.j-nudos-cuerda'));
    var trazos = cuerdas.map(function (g) { return Array.prototype.slice.call(g.querySelectorAll('path')); });
    var nodos = Array.prototype.slice.call(svg.querySelectorAll('.j-nudos-nudo'));
    var internos = nodos.map(function (g) { return g.querySelector('.j-nudos-nin'); });
    var marcador = raiz.querySelector('.j-nudos-cruces');
    var numero = marcador.querySelector('b');
    var btnPista = raiz.querySelector('.j-nudos-pista');
    var txtPista = btnPista.querySelector('span');
    var cartel = raiz.querySelector('.j-nudos-cartel');
    var ayuda = raiz.querySelector('.j-nudos-ayuda');
    if (calma) raiz.classList.add('j-nudos-calma');

    function escalar(i, e) { escalas[i] = e; internos[i].setAttribute('transform', 'scale(' + (Math.round(e * 1000) / 1000) + ')'); }

    function trazo(k) {
      var a = pos[ar[k][0]], b = pos[ar[k][1]];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (holgura) my += (dist(a, b) * 0.15 + 16) * 2 * holgura;
      return 'M' + r1(a[0]) + ' ' + r1(a[1]) + ' Q' + r1(mx) + ' ' + r1(my) + ' ' + r1(b[0]) + ' ' + r1(b[1]);
    }

    function pintar() {
      var i, k;
      for (i = 0; i < n; i++) nodos[i].setAttribute('transform', 'translate(' + r1(pos[i][0]) + ' ' + r1(pos[i][1]) + ')');
      for (k = 0; k < ar.length; k++) {
        var d = trazo(k);
        for (var j = 0; j < 3; j++) trazos[k][j].setAttribute('d', d);
      }
      var cr = cruces(pos, ar);
      if (!ganado) {
        for (k = 0; k < ar.length; k++) cuerdas[k].classList.toggle('j-nudos-cruza', cr.mala[k]);
      }
      numero.textContent = String(cr.total);
      marcador.classList.toggle('j-nudos-cero', cr.total === 0);
      return cr;
    }

    function traerAlFrente(i) { capaNudos.appendChild(nodos[i]); }

    // ----- efectos -----
    function nuevo(tag, attrs, padre) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (padre || capaFx).appendChild(e);
      return e;
    }
    function estrellas(x, y, cuantas, vel) {
      if (calma) return;
      var g = nuevo('g', {}), lista = [], cols = ['#f5c242', '#fff2a6', '#ffffff', '#f5c242'];
      for (var i = 0; i < cuantas; i++) {
        var a = Math.random() * Math.PI * 2, v = vel * (0.5 + Math.random());
        var e = nuevo('path', { d: 'M0 -12 L3 -3 12 0 3 3 0 12 -3 3 -12 0 -3 -3Z', fill: cols[i % 4], stroke: TINTA, 'stroke-width': 2 }, g);
        lista.push({ e: e, vx: Math.cos(a) * v, vy: Math.sin(a) * v, giro: (Math.random() - 0.5) * 500 });
      }
      animar(1100, function (p) {
        var t = p * 1.1;
        for (var i = 0; i < lista.length; i++) {
          var q = lista[i];
          q.e.setAttribute('transform', 'translate(' + r1(x + q.vx * t) + ' ' + r1(y + q.vy * t + 200 * t * t) + ') rotate(' + r1(q.giro * t) + ') scale(' + (1.2 - p * 0.6).toFixed(2) + ')');
          q.e.setAttribute('opacity', (1 - p * p).toFixed(3));
        }
      }, function () { if (g.parentNode) g.parentNode.removeChild(g); });
    }

    // ----- comprobar y ganar -----
    var inicial = pintar().total;

    function comprobar() {
      var cr = pintar();
      if (ganado) return;
      if (cr.total === 0) { victoria(); return; }
      if (!avisoCasi && cr.total <= 2 && inicial >= 8) {
        avisoCasi = true;
        decir(cr.total === 1 ? '¡Ya casi, Natalia! Solo queda un cruce.' : '¡Ya casi, Natalia! Solo quedan dos cruces.');
      }
    }

    function victoria() {
      ganado = true;
      bloqueado = true;
      if (drag) { nodos[drag.i].classList.remove('j-nudos-activo'); drag = null; }
      raiz.classList.add('j-nudos-ganado');
      for (var k = 0; k < ar.length; k++) cuerdas[k].classList.remove('j-nudos-cruza');
      ayuda.textContent = '¡Ninguna cuerda se cruza! Papá Noel ya puede moverse.';
      actualizarPista();
      son('gana');
      decir('¡Lo has conseguido, Natalia! Ni un solo cruce: las cuerdas se aflojan y Papá Noel ya puede moverse.');
      despues(calma ? 30 : 320, function () {
        animar(calma ? 150 : 1100, function (p) {
          holgura = calma ? p : 1 - Math.exp(-5 * p) * Math.cos(p * 9);
          for (var i = 0; i < n; i++) escalar(i, 1 + 0.12 * Math.sin(p * Math.PI));
          pintar();
        }, function () { for (var i = 0; i < n; i++) escalar(i, 1); });
        for (var i = 0; i < n; i += 2) estrellas(pos[i][0], pos[i][1], 5, 170);
        cartel.innerHTML = '<span>¡Nudos deshechos!<small>Papá Noel ya no está atado</small></span>';
        cartel.hidden = false;
      });
      despues(calma ? 450 : 1450, function () {
        if (!ganarHecho) { ganarHecho = true; if (api.ganar) api.ganar(); }
      });
    }

    // ----- mover con animación (pista y resolver) -----
    // soloPrimero: en la pista solo brilla el nudo que va a su sitio; el que estorbe se aparta sin brillo.
    function moverAnimado(movs, dur, fin, soloPrimero) {
      bloqueado = true;
      var desde = movs.map(function (m) { return pos[m.i].slice(); });
      movs.forEach(function (m, k) { if (k === 0 || !soloPrimero) nodos[m.i].classList.add('j-nudos-activo'); });
      traerAlFrente(movs[0].i);
      animar(dur, function (p) {
        var e = suave(p);
        movs.forEach(function (m, k) {
          pos[m.i] = [desde[k][0] + (m.x - desde[k][0]) * e, desde[k][1] + (m.y - desde[k][1]) * e];
        });
        pintar();
      }, function () {
        movs.forEach(function (m) { pos[m.i] = [m.x, m.y]; });
        despues(calma ? 300 : 1200, function () {
          movs.forEach(function (m) { if (!drag || drag.i !== m.i) nodos[m.i].classList.remove('j-nudos-activo'); });
        });
        bloqueado = false;
        if (fin) fin();
      });
    }

    // ----- pista -----
    var FRASES_PISTA = [
      'Pista de Melchor: he puesto un nudo en su sitio (el que brilla). ¡Sigue tú, Natalia!',
      'Pista de Gaspar: ese nudo dorado ya está donde tiene que estar. ¡Ánimo!',
      'Pista de Baltasar: un nudo menos. ¡Tú puedes con el resto!'
    ];
    function pistaLista() { return !ganado && Date.now() - t0 >= 90000; }
    function actualizarPista() {
      var lista = pistaLista();
      if (btnPista.hidden === lista) btnPista.hidden = !lista;
      if (!lista) return;
      var espera = Math.ceil((ultimaPista + 10000 - Date.now()) / 1000);
      if (espera > 0) { btnPista.disabled = true; txtPista.textContent = 'Pista (' + espera + ')'; }
      else { btnPista.disabled = false; txtPista.textContent = 'Pista'; }
    }
    function darPista() {
      if (!pistaLista() || bloqueado || drag || Date.now() - ultimaPista < 10000) return;
      var movs = elegirPista(pos, sol, ar);
      if (!movs.length) return;
      ultimaPista = Date.now();
      son('toque');
      decir(FRASES_PISTA[pistas % 3]);
      pistas++;
      moverAnimado(movs, calma ? 150 : 850, comprobar, true);
      actualizarPista();
    }
    btnPista.addEventListener('click', function (e) {
      if (e.detail > 0 && btnPista.blur) btnPista.blur();
      darPista();
    });

    // ----- arrastrar -----
    function aTablero(e) {
      var r = svg.getBoundingClientRect();
      return [(e.clientX - r.left) * T / r.width, (e.clientY - r.top) * T / r.height];
    }
    function alBajar(e) {
      if (drag || bloqueado || ganado) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var p = aTablero(e), u = T / svg.getBoundingClientRect().width;
      var alcance = Math.max(26 * u, RN + 10);
      var mejor = -1, md = Infinity;
      for (var i = 0; i < n; i++) {
        var d = dist(p, pos[i]);
        if (d < md) { md = d; mejor = i; }
      }
      if (mejor < 0 || md > alcance) return;
      e.preventDefault();
      drag = { id: e.pointerId, i: mejor, dx: pos[mejor][0] - p[0], dy: pos[mejor][1] - p[1] };
      try { svg.setPointerCapture(e.pointerId); } catch (er) { /* nada */ }
      traerAlFrente(mejor);
      nodos[mejor].classList.add('j-nudos-activo');
      escalar(mejor, 1.14);
      son('toque');
    }
    function alMover(e) {
      if (!drag || e.pointerId !== drag.id) return;
      e.preventDefault();
      var p = aTablero(e);
      pos[drag.i] = [limitar(p[0] + drag.dx), limitar(p[1] + drag.dy)];
      pintar();
    }
    function alSoltar(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var i = drag.i;
      drag = null;
      nodos[i].classList.remove('j-nudos-activo');
      escalar(i, 1);
      son('paso');
      comprobar();
    }
    function sinScroll(e) { if (e.cancelable) e.preventDefault(); }
    svg.addEventListener('pointerdown', alBajar);
    svg.addEventListener('pointermove', alMover);
    svg.addEventListener('pointerup', alSoltar);
    svg.addEventListener('pointercancel', alSoltar);
    svg.addEventListener('touchmove', sinScroll, { passive: false });

    // ----- arranque -----
    if (!calma) {
      bloqueado = true;
      for (var a = 0; a < n; a++) escalar(a, 0);
      animar(300 + n * 40, function (p) {
        var t = p * (300 + n * 40);
        for (var i = 0; i < n; i++) escalar(i, rebote(Math.max(0, Math.min(1, (t - i * 40) / 300))));
      }, function () {
        for (var i = 0; i < n; i++) escalar(i, 1);
        bloqueado = false;
      });
    }
    var reloj = setInterval(function () { if (vivo) actualizarPista(); }, 500);
    decir('¡Pobre Papá Noel! Lo han atado con un lío de cuerdas y nudos. Arrastra los nudos hasta que ninguna cuerda se cruce con otra.');

    var resolverFn = null;
    if (api.prueba) {
      // Resuelve por el camino normal: lleva cada nudo a su sitio con animación y comprueba.
      resolverFn = function () {
        (function intento() {
          if (!vivo || ganado) return;
          if (bloqueado || drag) { despues(150, intento); return; }
          var movs = [];
          for (var i = 0; i < n; i++) if (dist(pos[i], sol[i]) > 0.5) movs.push({ i: i, x: sol[i][0], y: sol[i][1] });
          if (!movs.length) { comprobar(); return; }
          moverAnimado(movs, calma ? 200 : 1000, comprobar);
        })();
      };
      window.__resolver = resolverFn;
      window.__nudos = { n: n, aristas: ar, sol: sol, pos: function () { return pos.map(function (p) { return p.slice(); }); } };
    }

    return function desmontar() {
      vivo = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      tweens.length = 0;
      timers.forEach(clearTimeout);
      timers.length = 0;
      clearInterval(reloj);
      svg.removeEventListener('pointerdown', alBajar);
      svg.removeEventListener('pointermove', alMover);
      svg.removeEventListener('pointerup', alSoltar);
      svg.removeEventListener('pointercancel', alSoltar);
      svg.removeEventListener('touchmove', sinScroll);
      if (resolverFn && window.__resolver === resolverFn) {
        try { delete window.__resolver; delete window.__nudos; } catch (e) { window.__resolver = undefined; window.__nudos = undefined; }
      }
    };
  }

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS.nudos = {
    titulo: 'Los nudos del Grinch',
    reglas: 'Arrastra los nudos con el dedo hasta que ninguna cuerda se cruce con otra. Las cuerdas que se cruzan se ven en rojo.',
    montar: montar,
    // para las pruebas de node
    _generar: generar, _cruces: cruces, _pista: elegirPista,
    _medidas: { T: T, M: M, LIM: LIM, RN: RN, TOL: TOL, SEP: SEP, DESPEJE: DESPEJE }
  };
})();
