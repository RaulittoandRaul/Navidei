/* Misión Papá Noel — juego «luces»: Las luces del taller.
   Puzle de girar piezas: une los cables desde el generador hasta todas las bombillas.
   El tablero se genera con un árbol de expansión aleatorio desde el generador
   (así siempre tiene solución) y luego se desordenan los giros. */
(function () {
  'use strict';

  var N = 5;                        // tablero de 5 × 5
  var DX = [0, 1, 0, -1];           // N E S O  (bit 1, 2, 4, 8)
  var DY = [-1, 0, 1, 0];
  var COLORES = ['#e8394a', '#2fbf71', '#3f8cff', '#ffc531', '#ff6fb1', '#ff8a2a', '#a66bff'];

  /* ---------- núcleo (sin DOM: lo usan también las pruebas con node) ---------- */

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // gira una máscara de conexiones k veces 90° en el sentido de las agujas del reloj
  function rotar(m, k) {
    k = ((k % 4) + 4) % 4;
    while (k--) m = ((m << 1) | (m >> 3)) & 15;
    return m;
  }

  function grado(m) { return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1); }

  function vecino(c, d) {
    var x = c % N + DX[d], y = (c / N | 0) + DY[d];
    return (x < 0 || y < 0 || x >= N || y >= N) ? -1 : y * N + x;
  }

  // casillas que reciben corriente desde el generador con las máscaras m
  function encendidas(fuente, m) {
    var on = [], cola = [fuente], i, c, d, v;
    for (i = 0; i < N * N; i++) on.push(false);
    on[fuente] = true;
    while (cola.length) {
      c = cola.shift();
      for (d = 0; d < 4; d++) {
        if (!(m[c] & (1 << d))) continue;
        v = vecino(c, d);
        if (v >= 0 && !on[v] && (m[v] & (1 << ((d + 2) % 4)))) { on[v] = true; cola.push(v); }
      }
    }
    return on;
  }

  function cuantasEncendidas(p, m) {
    var on = encendidas(p.fuente, m), n = 0;
    p.bombillas.forEach(function (c) { if (on[c]) n++; });
    return n;
  }

  function resuelto(p, m) { return cuantasEncendidas(p, m) === p.bombillas.length; }

  function generar(rng) {
    var borde = [], c, x, y;
    for (c = 0; c < N * N; c++) {
      x = c % N; y = c / N | 0;
      if (x === 0 || y === 0 || x === N - 1 || y === N - 1) borde.push(c);
    }
    var fuente = (N * N - 1) / 2;   // el generador, en el centro
    for (var intento = 1; intento <= 5000; intento++) {
      var regalo = borde[rng() * borde.length | 0];   // casilla de adorno (caja de regalo)
      var sol = [], dentro = [], i;
      for (i = 0; i < N * N; i++) { sol.push(0); dentro.push(false); }
      dentro[fuente] = true; dentro[regalo] = true;
      // árbol de expansión aleatorio («growing tree»): mezcla de último y al azar
      var activos = [fuente];
      while (activos.length) {
        i = rng() < 0.5 ? activos.length - 1 : (rng() * activos.length | 0);
        c = activos[i];
        var opciones = [];
        if (c === fuente || grado(sol[c]) < 3) {          // sin cruces de 4 salidas
          for (var d = 0; d < 4; d++) { var v = vecino(c, d); if (v >= 0 && !dentro[v]) opciones.push(d); }
        }
        if (!opciones.length) { activos.splice(i, 1); continue; }
        var d2 = opciones[rng() * opciones.length | 0], v2 = vecino(c, d2);
        sol[c] |= 1 << d2; sol[v2] |= 1 << ((d2 + 2) % 4);
        dentro[v2] = true; activos.push(v2);
      }
      if (dentro.indexOf(false) >= 0) continue;          // alguna casilla quedó fuera
      var bombillas = [], piezas = [];
      for (c = 0; c < N * N; c++) {
        if (c === fuente || c === regalo) continue;
        piezas.push(c);
        if (grado(sol[c]) === 1) bombillas.push(c);
      }
      if (bombillas.length < 5 || bombillas.length > 7) continue;
      // profundidad de cada casilla en el árbol (distancia al generador)
      var prof = [], cola = [fuente], orden = [];
      for (i = 0; i < N * N; i++) prof.push(-1);
      prof[fuente] = 0;
      while (cola.length) {
        c = cola.shift(); orden.push(c);
        for (d = 0; d < 4; d++) {
          if (!(sol[c] & (1 << d))) continue;
          v = vecino(c, d);
          if (prof[v] < 0) { prof[v] = prof[c] + 1; cola.push(v); }
        }
      }
      // desordenar los giros: más de la mitad mal y como mucho 1 bombilla encendida
      for (var s = 0; s < 80; s++) {
        var ini = sol.slice(), malas = 0;
        piezas.forEach(function (q) { ini[q] = rotar(sol[q], rng() * 4 | 0); if (ini[q] !== sol[q]) malas++; });
        if (malas * 2 <= piezas.length) continue;
        var p = { n: N, fuente: fuente, regalo: regalo, sol: sol, ini: ini, piezas: piezas, bombillas: bombillas, prof: prof, intento: intento };
        if (cuantasEncendidas(p, ini) > 1) continue;
        // colores navideños barajados para las bombillas
        var cols = COLORES.slice();
        for (i = cols.length - 1; i > 0; i--) { var j = rng() * (i + 1) | 0, t = cols[i]; cols[i] = cols[j]; cols[j] = t; }
        p.color = {};
        // orden de la animación final: de la más cercana a la más lejana
        p.ordenBombillas = orden.filter(function (q) { return bombillas.indexOf(q) >= 0; });
        p.ordenBombillas.forEach(function (q, k) { p.color[q] = cols[k % cols.length]; });
        p.malas = malas;
        return p;
      }
    }
    return null;
  }

  // pista: la pieza mal girada más cercana al generador y cuántos giros le faltan
  function piezaPista(p, m) {
    var mejor = -1;
    p.piezas.forEach(function (c) {
      if (m[c] !== p.sol[c] && (mejor < 0 || p.prof[c] < p.prof[mejor])) mejor = c;
    });
    if (mejor < 0) return null;
    for (var k = 1; k < 4; k++) if (rotar(m[mejor], k) === p.sol[mejor]) return { c: mejor, k: k };
    return null;
  }

  /* ---------- dibujo ---------- */

  var BRAZO = ['M50 50V-6', 'M50 50H106', 'M50 50V106', 'M50 50H-6'];

  function capas(d, extra) {
    extra = extra || '';
    return '<path class="j-luces-g" d="' + d + '"' + extra + '/>' +
           '<path class="j-luces-t" d="' + d + '"' + extra + '/>' +
           '<path class="j-luces-c" d="' + d + '"' + extra + '/>';
  }

  function svgCable(m) {
    var dentro;
    if (grado(m) === 2 && m !== 5 && m !== 10) {
      var giro = { 3: 0, 6: 1, 12: 2, 9: 3 }[m];
      dentro = capas('M50 -6V0A50 50 0 0 0 100 50H106', ' transform="rotate(' + (giro * 90) + ' 50 50)"');
    } else {
      var d = '';
      for (var k = 0; k < 4; k++) if (m & (1 << k)) d += BRAZO[k];
      dentro = capas(d);
      if (grado(m) === 3) dentro += '<circle class="j-luces-nudo" cx="50" cy="50" r="9"/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + dentro + '</svg>';
  }

  function svgBombilla(m, color, uid) {
    var salida = [1, 2, 4, 8].indexOf(m);
    var gid = 'j-luces-h' + uid;
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + gid + '"><stop offset="0" stop-color="' + color + '" stop-opacity=".85"/>' +
      '<stop offset="1" stop-color="' + color + '" stop-opacity="0"/></radialGradient></defs>' +
      '<g transform="rotate(' + ((salida - 2) * 90) + ' 50 50)">' +
        capas('M50 66V106') +
        '<circle class="j-luces-halo" cx="50" cy="36" r="44" fill="url(#' + gid + ')"/>' +
        '<path class="j-luces-vidrio" d="M50 7C57 14 71 33 67 47C65 53 61 56.5 57 57.5H43C39 56.5 35 53 33 47C29 33 43 14 50 7Z"/>' +
        '<path class="j-luces-brillo" d="M45 20C41 27 38.5 36 40 44"/>' +
        '<rect x="39.5" y="55" width="21" height="14" rx="3.5" fill="#3d4258" stroke="#17132b" stroke-width="4.5"/>' +
        '<path d="M42 62H58" stroke="#8a90a8" stroke-width="2.5"/>' +
      '</g></svg>';
  }

  function svgFuente(m) {
    var d = '';
    for (var k = 0; k < 4; k++) if (m & (1 << k)) d += BRAZO[k];
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + capas(d) +
      '<circle cx="50" cy="50" r="28" fill="#fff3c4" stroke="#17132b" stroke-width="5"/>' +
      '<path d="M55 29L37 54H49L44 71L63 45H51Z" fill="#d62f3f" stroke="#17132b" stroke-width="3.5" stroke-linejoin="round"/>' +
      '</svg>';
  }

  function svgRegalo() {
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<ellipse cx="50" cy="88" rx="36" ry="6" fill="#000" opacity=".25"/>' +
      '<rect x="21" y="42" width="58" height="44" rx="5" fill="#d62f3f" stroke="#17132b" stroke-width="5"/>' +
      '<rect x="15" y="31" width="70" height="16" rx="4" fill="#ea4b5a" stroke="#17132b" stroke-width="5"/>' +
      '<rect x="44" y="31" width="12" height="55" fill="#f5c242" stroke="#17132b" stroke-width="4"/>' +
      '<path d="M50 31C42 15 26 15 30 25C33 31 42 31 50 31ZM50 31C58 15 74 15 70 25C67 31 58 31 50 31Z" fill="#f5c242" stroke="#17132b" stroke-width="4" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* ---------- estilo ---------- */

  var CSS = [
    '.j-luces-raiz{display:flex;flex-direction:column;gap:12px}',
    '.j-luces-hud{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:46px}',
    '.j-luces-chip{display:inline-flex;align-items:center;gap:5px;background:var(--nieve);border:2px solid var(--tinta);border-radius:999px;padding:4px 11px;font-weight:700;font-size:14.5px;line-height:1.2;white-space:nowrap}',
    '.j-luces-chip b{font-variant-numeric:tabular-nums}',
    '.j-luces-chip.j-luces-giros{background:#fff;border-color:var(--linea);color:var(--gris);font-weight:600}',
    '.j-luces-punto{width:10px;height:10px;border-radius:50%;background:#c9cedb;border:2px solid var(--tinta)}',
    '.j-luces-pista{margin-left:auto;visibility:hidden;min-width:96px}',
    '.j-luces-pista.j-luces-ver{visibility:visible;animation:popb .35s ease-out}',
    '.j-luces-taller{position:relative;width:100%;max-width:372px;margin:0 auto;padding:9px;border:3px solid var(--tinta);border-radius:18px;box-shadow:0 4px 0 var(--tinta);overflow:hidden;',
    ' background:repeating-linear-gradient(180deg,rgba(0,0,0,.34) 0 2px,transparent 2px 46px),',
    ' repeating-linear-gradient(90deg,rgba(255,232,196,.045) 0 1px,transparent 1px 7px,rgba(0,0,0,.06) 7px 9px,transparent 9px 17px),',
    ' repeating-linear-gradient(180deg,#5c3a21 0 46px,#4b2f1a 46px 92px)}',
    '.j-luces-oscuro,.j-luces-calido{position:absolute;inset:0;pointer-events:none;transition:opacity .6s}',
    '.j-luces-oscuro{background:radial-gradient(circle at 50% 50%,rgba(10,6,24,.35),rgba(6,4,16,.8))}',
    '.j-luces-calido{background:radial-gradient(circle at 50% 50%,rgba(255,196,92,.34),rgba(255,170,60,.06) 75%);opacity:0}',
    '.j-luces-rejilla{position:relative;z-index:1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}',
    '.j-luces-casilla{position:relative;width:100%;aspect-ratio:1/1;margin:0;padding:0;border-radius:12px}',
    '.j-luces-casilla svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;overflow:hidden}',
    '.j-luces-pieza{-webkit-appearance:none;appearance:none;display:block;border:3px solid var(--tinta);background:#d9dee9;box-shadow:0 3px 0 var(--tinta);overflow:hidden;cursor:pointer;touch-action:manipulation;transition:background-color .35s,box-shadow .35s;color:inherit;font:inherit}',
    '.j-luces-pieza svg{transition:transform .18s ease-out}',
    '.j-luces-pieza.j-luces-on{background:#fffbef}',
    '.j-luces-pieza:active{transform:translateY(2px);box-shadow:0 1px 0 var(--tinta)}',
    '.j-luces-pieza:focus-visible{outline:3px solid var(--oro);outline-offset:2px}',
    '.j-luces-fuente{border:3px solid var(--tinta);background:var(--rojo);box-shadow:0 3px 0 var(--tinta),0 0 16px 3px rgba(245,194,66,.55);overflow:hidden}',
    '.j-luces-regalo{overflow:visible}',
    '.j-luces-t{fill:none;stroke:var(--tinta);stroke-width:26;stroke-linecap:round}',
    '.j-luces-c{fill:none;stroke:#a3a9bb;stroke-width:14;stroke-linecap:round;transition:stroke .3s}',
    '.j-luces-g{fill:none;stroke:var(--oro);stroke-width:42;stroke-linecap:round;opacity:0;transition:opacity .3s}',
    '.j-luces-nudo{fill:#a3a9bb;stroke:var(--tinta);stroke-width:4;transition:fill .3s}',
    '.j-luces-on .j-luces-c{stroke:var(--oro)}',
    '.j-luces-on .j-luces-nudo{fill:var(--oro)}',
    '.j-luces-on .j-luces-g{opacity:.38}',
    '.j-luces-vidrio{fill:var(--c);fill-opacity:.3;stroke:var(--tinta);stroke-width:4.5;stroke-linejoin:round;transition:fill-opacity .3s}',
    '.j-luces-brillo{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;opacity:.7}',
    '.j-luces-halo{opacity:0;transition:opacity .3s}',
    '.j-luces-on .j-luces-vidrio{fill-opacity:1}',
    '.j-luces-on .j-luces-halo{opacity:1}',
    '.j-luces-bombilla.j-luces-on{box-shadow:0 3px 0 var(--tinta),0 0 16px 4px var(--c)}',
    '@keyframes j-luces-titila{0%,100%{opacity:1}50%{opacity:.55}}',
    '.j-luces-movil .j-luces-on .j-luces-halo{animation:j-luces-titila 2.4s ease-in-out infinite}',
    '@keyframes j-luces-marca{0%,100%{box-shadow:0 3px 0 var(--tinta),0 0 0 0 rgba(245,194,66,0)}50%{box-shadow:0 3px 0 var(--tinta),0 0 0 6px rgba(245,194,66,1)}}',
    '.j-luces-marca{outline:4px solid var(--oro);outline-offset:1px;animation:j-luces-marca .6s ease-in-out 3;z-index:2}',
    '@keyframes j-luces-destello{0%{transform:scale(1)}45%{transform:scale(1.16);filter:brightness(1.3)}100%{transform:scale(1)}}',
    '.j-luces-destello{animation:j-luces-destello .45s ease-out;z-index:2}',
    '@keyframes j-luces-latido{0%,100%{opacity:.38}50%{opacity:.9}}',
    '.j-luces-fiesta .j-luces-on .j-luces-g{animation:j-luces-latido .45s ease-in-out 2}',
    '.j-luces-oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  ].join('\n');

  function inyectarEstilo() {
    if (document.getElementById('estilo-luces')) return;
    var st = document.createElement('style');
    st.id = 'estilo-luces';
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

  var contador = 0;

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS.luces = {
    titulo: 'Las luces del taller',
    reglas: 'Toca las piezas para girarlas y lleva la corriente del generador a todas las bombillas. Cuando se enciendan todas, ¡vuelve la luz!',
    _nucleo: { N: N, generar: generar, rotar: rotar, grado: grado, encendidas: encendidas, cuantasEncendidas: cuantasEncendidas, resuelto: resuelto, piezaPista: piezaPista, mulberry32: mulberry32 },

    montar: function (caja, api) {
      inyectarEstilo();
      var calma = !!api.calma;
      var semilla = (Math.random() * 4294967296) >>> 0;
      var p = generar(mulberry32(semilla));
      for (var s2 = 1; !p; s2++) p = generar(mulberry32(semilla + s2));   // nunca debería hacer falta
      var uid = ++contador;

      var m = p.ini.slice();               // máscaras actuales
      var pasos = [];                      // giros visuales acumulados (90° cada uno)
      for (var i = 0; i < N * N; i++) pasos.push(0);
      var giros = 0, encendidasAntes = 0, dichoCasi = false;
      var bloqueado = false, ganado = false;
      var timers = [], intervalo = null, esperaPista = 0;

      function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

      // --- estructura
      caja.innerHTML = '';
      var raiz = el('div', 'j-luces-raiz' + (calma ? '' : ' j-luces-movil'));
      var hud = el('div', 'j-luces-hud');
      var chipLuces = el('span', 'j-luces-chip');
      var chipGiros = el('span', 'j-luces-chip j-luces-giros');
      var btnPista = el('button', 'btn oro peq j-luces-pista', 'Pista');
      btnPista.type = 'button';
      btnPista.setAttribute('aria-hidden', 'true');
      btnPista.tabIndex = -1;
      hud.appendChild(chipLuces); hud.appendChild(chipGiros); hud.appendChild(btnPista);

      var taller = el('div', 'j-luces-taller');
      var oscuro = el('div', 'j-luces-oscuro');
      var calido = el('div', 'j-luces-calido');
      var rejilla = el('div', 'j-luces-rejilla');
      rejilla.setAttribute('role', 'group');
      rejilla.setAttribute('aria-label', 'Tablero del taller, 5 por 5');
      taller.appendChild(oscuro); taller.appendChild(calido); taller.appendChild(rejilla);
      var aviso = el('p', 'j-luces-oculto');
      aviso.setAttribute('aria-live', 'polite');
      raiz.appendChild(hud); raiz.appendChild(taller); raiz.appendChild(aviso);
      caja.appendChild(raiz);

      var casillas = [];
      for (var c = 0; c < N * N; c++) {
        var cas, fila = (c / N | 0) + 1, col = c % N + 1;
        if (c === p.fuente) {
          cas = el('div', 'j-luces-casilla j-luces-fuente j-luces-on');
          cas.setAttribute('role', 'img');
          cas.setAttribute('aria-label', 'Generador');
          cas.innerHTML = svgFuente(p.sol[c]);
        } else if (c === p.regalo) {
          cas = el('div', 'j-luces-casilla j-luces-regalo');
          cas.setAttribute('aria-hidden', 'true');
          cas.innerHTML = svgRegalo();
        } else {
          var esBombilla = p.bombillas.indexOf(c) >= 0;
          cas = el('button', 'j-luces-casilla j-luces-pieza' + (esBombilla ? ' j-luces-bombilla' : ''));
          cas.type = 'button';
          cas.dataset.c = c;
          cas.setAttribute('aria-label', (esBombilla ? 'Bombilla' : 'Cable') + ', fila ' + fila + ', columna ' + col);
          if (esBombilla) {
            cas.style.setProperty('--c', p.color[c]);
            cas.innerHTML = svgBombilla(p.ini[c], p.color[c], uid + '-' + c);
          } else {
            cas.innerHTML = svgCable(p.ini[c]);
          }
        }
        casillas.push(cas);
        rejilla.appendChild(cas);
      }

      function pintarGiro(c) {
        var svg = casillas[c].querySelector('svg');
        svg.style.transform = 'rotate(' + (pasos[c] * 90) + 'deg)';
      }

      function actualizar() {
        var on = encendidas(p.fuente, m), n = 0;
        p.piezas.forEach(function (q) { casillas[q].classList.toggle('j-luces-on', on[q]); });
        p.bombillas.forEach(function (q) { if (on[q]) n++; });
        var total = p.bombillas.length;
        chipLuces.innerHTML = 'Luces <b>' + n + '/' + total + '</b>';
        chipGiros.innerHTML = 'Giros <b>' + giros + '</b>';
        var f = n / total;
        oscuro.style.opacity = String(1 - 0.85 * f);
        calido.style.opacity = String(f);
        return n;
      }

      function tocar(c, porPista) {
        if (bloqueado || ganado) return;
        if (p.piezas.indexOf(c) < 0) return;
        var k = porPista ? porPista : 1;
        if (k === 3) { pasos[c] -= 1; } else { pasos[c] += k; }
        m[c] = rotar(m[c], k);
        if (!porPista) giros++;
        pintarGiro(c);
        var n = actualizar();
        if (n > encendidasAntes) api.sonido('bien'); else if (!porPista) api.sonido('toque');
        encendidasAntes = n;
        if (n === p.bombillas.length) { victoria(); return; }
        if (!dichoCasi && n === p.bombillas.length - 1 && !porPista) {
          dichoCasi = true;
          api.decir('¡Ya casi, Natalia! Solo queda una bombilla a oscuras.');
        }
      }

      rejilla.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('.j-luces-pieza') : null;
        if (!b || !rejilla.contains(b)) return;
        tocar(+b.dataset.c, 0);
      });

      // flechas del teclado para moverse entre piezas
      rejilla.addEventListener('keydown', function (ev) {
        var dirs = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
        if (!(ev.key in dirs)) return;
        var b = ev.target.closest ? ev.target.closest('.j-luces-pieza') : null;
        if (!b) return;
        ev.preventDefault();
        var d = dirs[ev.key], c = +b.dataset.c;
        for (var v = vecino(c, d); v >= 0; v = vecino(v, d)) {
          if (casillas[v].tagName === 'BUTTON') { casillas[v].focus(); return; }
        }
      });

      // --- pista
      function mostrarPista() {
        if (ganado) return;
        btnPista.classList.add('j-luces-ver');
        btnPista.removeAttribute('aria-hidden');
        btnPista.tabIndex = 0;
      }

      function refrescarPista() {
        if (esperaPista > 0) { btnPista.disabled = true; btnPista.textContent = 'Pista (' + esperaPista + ')'; }
        else { btnPista.disabled = false; btnPista.textContent = 'Pista'; }
      }

      btnPista.addEventListener('click', function () {
        if (bloqueado || ganado || esperaPista > 0) return;
        var h = piezaPista(p, m);
        if (!h) return;
        api.sonido('bien');
        api.decir('Te echo una mano: he girado bien la pieza que brilla. ¡Sigue tú desde ahí!');
        var cas = casillas[h.c];
        cas.classList.remove('j-luces-marca'); void cas.offsetWidth; cas.classList.add('j-luces-marca');
        later(function () { cas.classList.remove('j-luces-marca'); }, 1900);
        tocar(h.c, h.k);
        if (ganado) return;
        esperaPista = 10; refrescarPista();
        clearInterval(intervalo);
        intervalo = setInterval(function () {
          esperaPista--; refrescarPista();
          if (esperaPista <= 0) { clearInterval(intervalo); intervalo = null; }
        }, 1000);
      });

      later(mostrarPista, 60000);

      // --- victoria
      function victoria() {
        if (ganado) return;
        ganado = true; bloqueado = true;
        btnPista.disabled = true;
        clearInterval(intervalo); intervalo = null;
        api.sonido('gana');
        api.decir('¡Luz! Ahora sí podemos buscar pistas.');
        aviso.textContent = '¡Todas las bombillas encendidas!';
        var espera;
        if (calma) {
          espera = 500;
        } else {
          p.ordenBombillas.forEach(function (q, k) {
            later(function () { casillas[q].classList.add('j-luces-destello'); }, 150 + k * 110);
          });
          var fin = 150 + p.ordenBombillas.length * 110;
          later(function () { rejilla.classList.add('j-luces-fiesta'); }, fin);
          espera = Math.max(1200, fin + 500);
        }
        later(function () { api.ganar(); }, espera);
      }

      // --- arranque
      actualizar();
      encendidasAntes = cuantasEncendidas(p, m);
      p.piezas.forEach(function (q) { pintarGiro(q); });
      api.decir('¡Natalia, el taller está a oscuras y Melchor ya se ha dado con un trineo! Gira los cables para que la luz llegue a todas las bombillas.');

      if (api.prueba) {
        window.__luces = { puzle: p, mascaras: m };
        window.__resolver = function () {
          p.piezas.forEach(function (q) {
            for (var k = 0; k < 3 && m[q] !== p.sol[q]; k++) tocar(q, 0);
          });
        };
      }

      return function desmontar() {
        timers.forEach(clearTimeout); timers = [];
        clearInterval(intervalo); intervalo = null;
        bloqueado = true;
        if (api.prueba) { delete window.__resolver; delete window.__luces; }
      };
    }
  };
})();
