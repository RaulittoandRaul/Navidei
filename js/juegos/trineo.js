/* Misión Papá Noel — Juego «Subida en trineo» (id: trineo).
   Acción en canvas, vista desde arriba: el trineo de los Reyes sube la montaña en tres carriles
   esquivando rocas, abetos y bolas de nieve del villano. Unos 45 s hasta la cabaña. */
(function () {
  'use strict';

  var ID = 'trineo';

  /* ---------- mundo lógico (unidades): 100 de ancho × 142 de alto = la pantalla de juego ---------- */
  var MW = 100, MH = 142;
  var CARRILES = [24.67, 50, 75.33];
  var TRINEO_Y = 112;          // centro del trineo en pantalla
  var DURACION = 45;           // segundos de subida
  var FIN_OBST = 3.2;          // los últimos segundos ya no aparecen obstáculos
  var V0 = 84;                 // velocidad base (unidades/s)
  var VEL_LATERAL = 210;       // unidades/s al cambiar de carril (un carril en ~0,12 s)
  var APARECE_Y = -14;         // las filas nacen justo por encima de la pantalla
  var ATERRIZA_Y = 44;         // las bolas de nieve caen hasta aquí (muy por delante del trineo)
  var HIT_X = 12, HIT_Y = 13;  // choque si |dx| < HIT_X y |dy| < HIT_Y (cajas generosas: menores que el dibujo)
  var REACCION = 0.5;          // segundos que se le dan para reaccionar entre fila y fila
  var POR_CARRIL = 0.22;       // y segundos extra por cada carril que haya que cambiar
  var INVULNERABLE = 1.5;
  var CABANA_FINAL = 40;       // la cabaña se para con la base aquí
  var PUERTA_Y = 64;           // el trineo se para delante de la puerta

  function velocidad(p, nivel) { return V0 * (0.92 + 0.28 * p) * Math.pow(0.85, nivel); }        // cada reintento un 15 % más lento
  function intervalo(p, nivel) { return (1.05 - 0.3 * p) / Math.pow(0.8, nivel); }                // y con menos obstáculos
  function probDoble(p, nivel) { return (0.14 + 0.3 * p) * Math.pow(0.7, nivel); }
  // Carriles que habrá que cambiar entre una fila y la siguiente, en el peor caso: esté en el hueco
  // libre que esté de la primera, lo que tiene que moverse hasta el hueco libre más cercano de la segunda.
  function cambioMinimo(libresA, libresB) {
    var peor = 0;
    libresA.forEach(function (a) {
      var d = 9;
      libresB.forEach(function (b) { d = Math.min(d, Math.abs(a - b)); });
      peor = Math.max(peor, d);
    });
    return peor;
  }
  // Tiempo entre dos filas: el normal, pero nunca menos del que hace falta para reaccionar y cambiar de carril.
  function separacion(p, nivel, v, d) {
    return Math.max(intervalo(p, nivel), (2 * HIT_Y) / v + REACCION + POR_CARRIL * d);
  }
  function vidasPara(nivel) { return nivel >= 2 ? 4 : 3; }

  // Una fila de obstáculos: 1 o 2 carriles tapados, NUNCA los 3. La estrella, si hay, va en un carril libre.
  function generarFila(rnd, p, nivel) {
    var n = rnd() < probDoble(p, nivel) ? 2 : 1;
    var c = [0, 1, 2], i, j, t;
    for (i = 2; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = c[i]; c[i] = c[j]; c[j] = t; }
    var bloq = c.slice(0, n), libres = c.slice(n);
    var obst = bloq.map(function (carril) {
      var r = rnd();
      var tipo = (p > 0.1 && r < 0.3) ? 'bola' : (r < 0.65 ? 'roca' : 'abeto');
      return { carril: carril, tipo: tipo };
    });
    var estrella = rnd() < 0.45 ? libres[Math.floor(rnd() * libres.length)] : -1;
    return { obst: obst, estrella: estrella, libres: libres };
  }

  /* ---------- simulación sin DOM (la usan el juego y las pruebas) ---------- */
  function crearPartida(o) {
    o = o || {};
    var rnd = o.rnd || Math.random, nivel = o.nivel || 0;
    var s = {
      nivel: nivel, t: 0, p: 0, v: velocidad(0, nivel),
      vidas: vidasPara(nivel), vidasMax: vidasPara(nivel), golpes: 0, estrellas: 0,
      objetivo: 1, x: CARRILES[1], y: TRINEO_Y,
      objs: [], filaId: 0, proxFila: 1.25, recorrido: 0, siguiente: null, filas: [],
      inv: 0, estado: 'juego', tFin: 0, cabanaY: null, vLlegada: 0, tLlegada: 0,
      eventos: []
    };
    function desplazar(dy) {
      s.recorrido += dy;
      for (var i = 0; i < s.objs.length; i++) s.objs[i].y += dy;
    }
    function lateral(dt) {
      var tx = CARRILES[s.objetivo], dx = tx - s.x, mx = VEL_LATERAL * dt;
      s.x = Math.abs(dx) <= mx ? tx : s.x + (dx > 0 ? mx : -mx);
    }
    function mover(dir) {
      if (s.estado !== 'juego') return false;
      var n = Math.max(0, Math.min(2, s.objetivo + dir));
      if (n === s.objetivo) return false;
      s.objetivo = n;
      return true;
    }
    function pasoJuego(dt) {
      s.t += dt;
      s.p = Math.min(1, s.t / DURACION);
      s.v = velocidad(s.p, nivel);
      desplazar(s.v * dt);
      s.proxFila -= dt;
      if (s.proxFila <= 0) {
        if (s.t < DURACION - FIN_OBST) {
          // la fila que sale ya estaba preparada; se prepara la siguiente para saber cuánto hueco dejar
          var f = s.siguiente || generarFila(rnd, s.p, nivel), id = ++s.filaId;
          f.obst.forEach(function (ob) {
            s.objs.push({ k: 'obst', tipo: ob.tipo, carril: ob.carril, x: CARRILES[ob.carril], y: APARECE_Y + (rnd() - 0.5) * 4, fila: id, golpeado: false, aterrizada: ob.tipo !== 'bola' });
          });
          if (f.estrella >= 0) s.objs.push({ k: 'estrella', carril: f.estrella, x: CARRILES[f.estrella], y: APARECE_Y, fila: id, cogida: false });
          s.filas.push({ t: s.t, libres: f.libres, v: s.v });
          s.siguiente = generarFila(rnd, s.p, nivel);
          s.proxFila += separacion(s.p, nivel, s.v, cambioMinimo(f.libres, s.siguiente.libres));
        } else {
          s.proxFila += 1;
        }
      }
      lateral(dt);
      if (s.inv > 0) s.inv -= dt;
      for (var i = 0; i < s.objs.length; i++) {
        var ob = s.objs[i];
        if (ob.k === 'obst') {
          if (!ob.aterrizada && ob.y >= ATERRIZA_Y) { ob.aterrizada = true; s.eventos.push({ tipo: 'aterriza', x: ob.x, y: ob.y }); }
          if (!ob.golpeado && ob.aterrizada && s.inv <= 0 && Math.abs(ob.x - s.x) < HIT_X && Math.abs(ob.y - s.y) < HIT_Y) {
            ob.golpeado = true;
            s.golpes++; s.vidas--; s.inv = INVULNERABLE;
            s.eventos.push({ tipo: 'golpe', x: ob.x, y: ob.y });
            if (s.vidas <= 0) { s.estado = 'perdido'; s.eventos.push({ tipo: 'perdido' }); return; }
          }
        } else if (!ob.cogida && Math.abs(ob.x - s.x) < 13 && Math.abs(ob.y - s.y) < 14) {
          ob.cogida = true; s.estrellas++;
          s.eventos.push({ tipo: 'estrella', x: ob.x, y: ob.y });
        }
      }
      s.objs = s.objs.filter(function (q) { return q.y < MH + 40 && !(q.k === 'estrella' && q.cogida); });
      if (s.t >= DURACION) {
        s.estado = 'llegada'; s.tFin = 0; s.cabanaY = -62;
        s.vLlegada = s.v;
        s.tLlegada = 2 * (CABANA_FINAL - s.cabanaY) / s.v;   // frena de forma uniforme hasta pararse
        s.eventos.push({ tipo: 'cabana' });
      }
    }
    function pasoLlegada(dt) {
      s.tFin += dt;
      var vel = Math.max(0, s.vLlegada * (1 - s.tFin / s.tLlegada));
      var dy = vel * dt;
      if (s.cabanaY + dy > CABANA_FINAL || s.tFin >= s.tLlegada) dy = Math.max(0, CABANA_FINAL - s.cabanaY);
      s.cabanaY += dy;
      desplazar(dy);
      s.objetivo = 1;
      lateral(dt);
      var t2 = s.tFin - s.tLlegada;
      if (t2 > 0) {
        var b = Math.min(1, t2 / 1.0);
        var e = b < 0.5 ? 2 * b * b : 1 - Math.pow(-2 * b + 2, 2) / 2;
        s.y = TRINEO_Y + (PUERTA_Y - TRINEO_Y) * e;
        if (b >= 1) { s.estado = 'fin'; s.eventos.push({ tipo: 'llegado' }); }
      }
    }
    function paso(dt) {
      if (s.estado === 'juego') pasoJuego(dt);
      else if (s.estado === 'llegada') pasoLlegada(dt);
    }
    return { s: s, paso: paso, mover: mover };
  }

  // Piloto automático: va al carril libre de la fila más cercana (preferiendo el que también esté
  // libre en la siguiente) y solo cruza un carril tapado si le da tiempo a dejarlo atrás.
  function piloto(partida) {
    var s = partida.s;
    if (s.estado !== 'juego') return;
    var filas = {}, k;
    s.objs.forEach(function (o) {
      if (o.k !== 'obst' || o.golpeado) return;
      var f = filas[o.fila] || (filas[o.fila] = { yMin: 1e9, yMax: -1e9, bloq: [false, false, false] });
      f.yMin = Math.min(f.yMin, o.y); f.yMax = Math.max(f.yMax, o.y); f.bloq[o.carril] = true;
    });
    var lista = [];
    for (k in filas) if (filas[k].yMin < s.y + HIT_Y) lista.push(filas[k]);
    if (!lista.length) return;
    lista.sort(function (a, b) { return b.yMax - a.yMax; });
    var R1 = lista[0], R2 = lista[1];
    var actual = Math.round((s.x - CARRILES[0]) / (CARRILES[1] - CARRILES[0]));
    var llega = (s.y - HIT_Y - R1.yMax) / Math.max(1, s.v);   // segundos hasta que la fila toca al trineo
    var cand = [0, 1, 2].filter(function (c) { return !R1.bloq[c]; });
    cand.sort(function (a, b) {
      var pa = Math.abs(a - actual) + (R2 && R2.bloq[a] ? 3 : 0), pb = Math.abs(b - actual) + (R2 && R2.bloq[b] ? 3 : 0);
      return pa - pb;
    });
    for (var i = 0; i < cand.length; i++) {
      var c = cand[i], xc = CARRILES[c], llegaATiempo = true;
      for (var m = 0; m < 3; m++) {
        if (m === c || !R1.bloq[m]) continue;
        var cm = CARRILES[m];
        if (cm < Math.min(s.x, xc) - HIT_X || cm > Math.max(s.x, xc) + HIT_X) continue;   // no está en el camino
        var borde = xc > cm ? cm + HIT_X : cm - HIT_X;
        if (Math.abs(borde - s.x) / VEL_LATERAL > llega - 0.02) llegaATiempo = false;
      }
      if (!llegaATiempo) continue;
      s.objetivo = c;
      return;
    }
  }

  /* ---------- estilo ---------- */
  var CSS = [
    '.j-trineo{display:flex;flex-direction:column;align-items:center;gap:10px}',
    '.j-trineo-pantalla{position:relative;border:3px solid var(--tinta);border-radius:18px;overflow:hidden;box-shadow:0 4px 0 var(--tinta);background:#eef5ff;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
    '.j-trineo-lienzo{display:block;touch-action:none}',
    '.j-trineo-capa{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(12,26,59,.42);cursor:pointer;touch-action:manipulation}',
    '.j-trineo-capa[hidden]{display:none}',
    '.j-trineo-tarjeta{background:#fff;border:3px solid var(--tinta);border-radius:18px;box-shadow:0 5px 0 var(--tinta);padding:16px 16px 14px;text-align:center;max-width:290px;animation:popb .35s both}',
    '.j-trineo-tarjeta h3{font:800 28px/1.1 var(--tit);margin:0 0 6px;color:var(--tinta)}',
    '.j-trineo-tarjeta p{font:500 15px/1.35 var(--txt);color:var(--gris);margin:0 0 12px}',
    '.j-trineo-toca{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:10px 20px;border-radius:14px;border:3px solid var(--tinta);background:var(--rojo);color:#fff;font:700 18px/1.1 var(--txt);box-shadow:0 5px 0 var(--tinta);animation:j-trineo-late 1.2s ease-in-out infinite}',
    '@keyframes j-trineo-late{50%{transform:scale(1.05)}}',
    '.j-trineo-num{font:900 110px/1 var(--tit);color:var(--oro);-webkit-text-stroke:4px var(--tinta);text-shadow:0 6px 0 var(--tinta);animation:j-trineo-cuenta .7s ease-out both}',
    '@keyframes j-trineo-cuenta{0%{transform:scale(1.8);opacity:0}30%{transform:scale(1);opacity:1}100%{transform:scale(.85);opacity:.9}}',
    '.j-trineo-ayuda{font:600 14px/1.3 var(--txt);color:var(--gris);text-align:center}',
    '@media(prefers-reduced-motion:reduce){.j-trineo-toca{animation:none}}'
  ].join('');

  function inyectarEstilo() {
    if (document.getElementById('estilo-' + ID)) return;
    var st = document.createElement('style');
    st.id = 'estilo-' + ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, clase, html) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function semillero(a) {
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- dibujos (en unidades del mundo) ---------- */
  var TINTA = '#17132b';
  function estrellaPath(c, cx, cy, R, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
      if (i) c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); else c.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
    }
    c.closePath();
  }
  function corazonPath(c, cx, cy, t) {
    c.beginPath();
    c.moveTo(cx, cy + t * 0.38);
    c.bezierCurveTo(cx - t * 0.75, cy - t * 0.1, cx - t * 0.42, cy - t * 0.62, cx, cy - t * 0.25);
    c.bezierCurveTo(cx + t * 0.42, cy - t * 0.62, cx + t * 0.75, cy - t * 0.1, cx, cy + t * 0.38);
    c.closePath();
  }
  function rectR(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function dibAbeto(c, w, h) {
    var cx = w / 2;
    c.fillStyle = 'rgba(120,150,200,.28)';
    c.beginPath(); c.ellipse(cx + 2, h - 2.4, w * 0.42, 2.4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6b4428'; c.strokeStyle = TINTA; c.lineWidth = 0.9;
    c.fillRect(cx - 1.6, h - 6, 3.2, 4.5); c.strokeRect(cx - 1.6, h - 6, 3.2, 4.5);
    var pisos = [[h - 5.5, w * 0.48, h * 0.42], [h * 0.62, w * 0.38, h * 0.36], [h * 0.36, w * 0.27, h * 0.33]];
    pisos.forEach(function (pz, i) {
      var base = pz[0], ancho = pz[1], alto = pz[2];
      c.beginPath(); c.moveTo(cx, base - alto); c.lineTo(cx + ancho, base); c.lineTo(cx - ancho, base); c.closePath();
      c.fillStyle = i % 2 ? '#1d7a55' : '#187049'; c.fill();
      c.lineWidth = 0.9; c.strokeStyle = TINTA; c.stroke();
      c.beginPath(); c.moveTo(cx, base - alto); c.lineTo(cx + ancho, base); c.lineTo(cx, base); c.closePath();
      c.fillStyle = 'rgba(10,50,35,.35)'; c.fill();
      c.beginPath(); c.moveTo(cx - ancho * 0.55, base - alto * 0.45); c.quadraticCurveTo(cx - ancho * 0.1, base - alto * 0.62, cx + ancho * 0.2, base - alto * 0.5);
      c.lineWidth = 1.5; c.strokeStyle = '#ffffff'; c.stroke();
    });
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx, h * 0.03); c.lineTo(cx + 2.2, h * 0.12); c.lineTo(cx - 2.2, h * 0.12); c.closePath(); c.fill();
  }
  function dibRoca(c, w, h) {
    c.fillStyle = 'rgba(120,150,200,.3)';
    c.beginPath(); c.ellipse(w / 2 + 1.5, h - 2.6, w * 0.44, 2.6, 0, 0, Math.PI * 2); c.fill();
    var pts = [[2, h - 4], [3.5, h * 0.42], [w * 0.32, 2.4], [w * 0.62, 1.8], [w - 2.5, h * 0.36], [w - 1.5, h - 4.5], [w * 0.5, h - 2.2]];
    c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
    c.fillStyle = '#8d96a8'; c.fill();
    c.save(); c.clip();
    c.fillStyle = '#6a7386'; c.beginPath(); c.moveTo(w * 0.55, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(w * 0.42, h); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w * 0.44, 3, w * 0.34, 3.6, -0.1, 0, Math.PI * 2); c.fill();
    c.restore();
    c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
    c.lineWidth = 1; c.strokeStyle = TINTA; c.stroke();
    c.beginPath(); c.moveTo(w * 0.36, h * 0.5); c.lineTo(w * 0.5, h * 0.62); c.lineTo(w * 0.47, h * 0.8); c.lineWidth = 0.8; c.stroke();
  }
  function dibBola(c, w) {
    var r = w / 2 - 0.8, cx = w / 2;
    c.beginPath(); c.arc(cx, cx, r, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
    c.save(); c.clip();
    c.fillStyle = '#c9dcf3'; c.beginPath(); c.arc(cx + r * 0.45, cx + r * 0.45, r * 0.95, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx - r * 0.12, cx - r * 0.12, r * 0.8, 0, Math.PI * 2); c.fill();
    c.restore();
    c.beginPath(); c.arc(cx, cx, r, 0, Math.PI * 2); c.lineWidth = 0.9; c.strokeStyle = TINTA; c.stroke();
    c.fillStyle = '#e8f1fc'; c.beginPath(); c.arc(cx - r * 0.35, cx - r * 0.4, r * 0.22, 0, Math.PI * 2); c.fill();
  }
  function dibEstrella(c, w) {
    var cx = w / 2;
    var g = c.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0, 'rgba(255,230,120,.75)'); g.addColorStop(1, 'rgba(255,230,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, w);
    estrellaPath(c, cx, cx + 0.3, w * 0.33, w * 0.145);
    c.fillStyle = '#f5c242'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = TINTA; c.stroke();
    c.beginPath(); c.moveTo(cx - 1.2, cx - 1.6); c.lineTo(cx - 0.4, cx - 3.2); c.lineWidth = 0.7; c.strokeStyle = '#fff'; c.stroke();
  }
  // Un Rey visto desde arriba: coronita dorada de puntas alrededor de la cabeza.
  function corona(c, x, y, pelo) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.5 : 3.8;
      if (i) c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); else c.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }
    c.closePath();
    c.fillStyle = '#f5c242'; c.fill();
    c.lineWidth = 0.55; c.strokeStyle = TINTA; c.stroke();
    c.beginPath(); c.arc(x, y, 1.95, 0, Math.PI * 2);
    c.fillStyle = pelo; c.fill(); c.lineWidth = 0.5; c.stroke();
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(x, y - 3.1, 0.6, 0, Math.PI * 2); c.fill();
  }
  function dibTrineo(c, w, h) {
    // patines dorados
    c.lineCap = 'round';
    [3, w - 3].forEach(function (x) {
      c.beginPath(); c.moveTo(x, h - 2); c.lineTo(x, 6); c.quadraticCurveTo(x, 1.5, x + (x < w / 2 ? 2.5 : -2.5), 2.2);
      c.lineWidth = 2.2; c.strokeStyle = TINTA; c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = '#f5c242'; c.stroke();
    });
    // cuerpo rojo
    rectR(c, 4.2, 5, w - 8.4, h - 7.5, 3.6);
    c.fillStyle = '#d62f3f'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = TINTA; c.stroke();
    c.save(); rectR(c, 4.2, 5, w - 8.4, h - 7.5, 3.6); c.clip();
    c.fillStyle = '#a81f2e'; c.fillRect(w / 2 + 2.2, 0, w, h);
    c.restore();
    rectR(c, 5.6, 6.4, w - 11.2, h - 10.3, 2.6); c.lineWidth = 0.7; c.strokeStyle = '#f5c242'; c.stroke();
    // los tres Reyes (vistos desde arriba: tres coronitas)
    var reyes = [['#6b3fa0', '#f3f3f3', '#f2cfae'], ['#1d7a55', '#7b4a2a', '#e5b994'], ['#e08a1c', '#2b1a12', '#8a5a3c']];
    reyes.forEach(function (r, i) {
      var y = 10.6 + i * 5.9;
      c.beginPath(); c.ellipse(w / 2, y + 1.4, 4.3, 2.5, 0, 0, Math.PI * 2); c.fillStyle = r[0]; c.fill(); c.lineWidth = 0.6; c.strokeStyle = TINTA; c.stroke();
      corona(c, w / 2, y, r[1]);
    });
  }
  function dibCabana(c, w, h) {
    var cx = w / 2;
    // sombra y nieve alrededor
    c.fillStyle = 'rgba(110,140,190,.35)'; c.beginPath(); c.ellipse(cx + 3, h - 3, w * 0.48, 4, 0, 0, Math.PI * 2); c.fill();
    // chimenea torcida
    c.fillStyle = '#2a1d17'; c.strokeStyle = TINTA; c.lineWidth = 1;
    c.beginPath(); c.moveTo(w * 0.66, h * 0.12); c.lineTo(w * 0.76, h * 0.1); c.lineTo(w * 0.77, h * 0.34); c.lineTo(w * 0.66, h * 0.36); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(w * 0.645, h * 0.08, w * 0.13, 1.8);
    // paredes
    c.beginPath(); c.moveTo(w * 0.12, h * 0.48); c.lineTo(w * 0.88, h * 0.46); c.lineTo(w * 0.9, h - 4); c.lineTo(w * 0.1, h - 3.5); c.closePath();
    c.fillStyle = '#3a2a22'; c.fill(); c.lineWidth = 1.1; c.stroke();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 0.6;
    for (var y = h * 0.52; y < h; y += 3.2) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y - 0.4); c.stroke(); }
    c.restore();
    // tejado torcido con nieve
    c.beginPath(); c.moveTo(w * 0.02, h * 0.52); c.lineTo(w * 0.47, h * 0.08); c.lineTo(w * 0.98, h * 0.5); c.closePath();
    c.fillStyle = '#1f1512'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = TINTA; c.stroke();
    c.beginPath(); c.moveTo(w * 0.06, h * 0.47); c.lineTo(w * 0.47, h * 0.1); c.lineTo(w * 0.94, h * 0.46); c.quadraticCurveTo(w * 0.7, h * 0.36, w * 0.5, h * 0.4); c.quadraticCurveTo(w * 0.3, h * 0.32, w * 0.06, h * 0.47);
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 0.7; c.stroke();
    // ventana verde (alguien hay dentro…)
    var g = c.createRadialGradient(w * 0.27, h * 0.66, 0, w * 0.27, h * 0.66, 8);
    g.addColorStop(0, 'rgba(140,255,150,.9)'); g.addColorStop(1, 'rgba(140,255,150,0)');
    c.fillStyle = g; c.fillRect(w * 0.27 - 8, h * 0.66 - 8, 16, 16);
    c.fillStyle = '#7dff8a'; c.fillRect(w * 0.2, h * 0.58, w * 0.14, h * 0.15);
    c.strokeStyle = TINTA; c.lineWidth = 0.9; c.strokeRect(w * 0.2, h * 0.58, w * 0.14, h * 0.15);
    c.beginPath(); c.moveTo(w * 0.27, h * 0.58); c.lineTo(w * 0.27, h * 0.73); c.moveTo(w * 0.2, h * 0.655); c.lineTo(w * 0.34, h * 0.655); c.stroke();
    // puerta
    c.beginPath(); c.moveTo(w * 0.52, h - 3.8); c.lineTo(w * 0.52, h * 0.66); c.quadraticCurveTo(w * 0.6, h * 0.56, w * 0.68, h * 0.66); c.lineTo(w * 0.68, h - 3.9); c.closePath();
    c.fillStyle = '#120c0a'; c.fill(); c.lineWidth = 1; c.stroke();
    c.fillStyle = '#f5c242'; c.beginPath(); c.arc(w * 0.65, h * 0.8, 0.8, 0, Math.PI * 2); c.fill();
    // ventanita redonda con ojos verdes
    c.fillStyle = '#0b0706'; c.beginPath(); c.arc(w * 0.78, h * 0.65, 2.4, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#7dff8a'; c.beginPath(); c.arc(w * 0.765, h * 0.65, 0.5, 0, Math.PI * 2); c.arc(w * 0.795, h * 0.65, 0.5, 0, Math.PI * 2); c.fill();
  }
  function dibFondo(c, w, h) {
    var r = semillero(2027), i;
    var g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f2f7fe'); g.addColorStop(0.5, '#f8fbff'); g.addColorStop(1, '#eef4fc');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // márgenes de la pista, algo más azulados
    c.fillStyle = 'rgba(176,201,233,.32)'; c.fillRect(0, 0, 11.5, h); c.fillRect(w - 11.5, 0, 11.5, h);
    c.fillStyle = 'rgba(150,180,220,.4)'; c.fillRect(11, 0, 1, h); c.fillRect(w - 12, 0, 1, h);
    // manchas de sombra azulada y ondas de nieve (se repiten arriba y abajo para que encajen)
    function dosVeces(fn) { fn(0); fn(-h); fn(h); }
    for (i = 0; i < 16; i++) {
      var x = r() * w, y = r() * h, rx = 6 + r() * 12, ry = 2 + r() * 3;
      dosVeces(function (o) { c.fillStyle = 'rgba(190,212,240,.30)'; c.beginPath(); c.ellipse(x, y + o, rx, ry, 0, 0, Math.PI * 2); c.fill(); });
    }
    c.lineCap = 'round';
    for (i = 0; i < 34; i++) {
      var x2 = r() * w, y2 = r() * h, l = 3 + r() * 6;
      dosVeces(function (o) {
        c.beginPath(); c.moveTo(x2 - l, y2 + o); c.quadraticCurveTo(x2, y2 + o - 1.6, x2 + l, y2 + o);
        c.lineWidth = 0.7; c.strokeStyle = 'rgba(160,188,226,.55)'; c.stroke();
        c.beginPath(); c.moveTo(x2 - l, y2 + o + 0.7); c.quadraticCurveTo(x2, y2 + o - 0.9, x2 + l, y2 + o + 0.7);
        c.lineWidth = 0.6; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
      });
    }
    // separación de carriles muy suave
    c.setLineDash([3, 5]); c.lineWidth = 0.5; c.strokeStyle = 'rgba(150,180,220,.45)';
    [37.33, 62.67].forEach(function (x) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); });
    c.setLineDash([]);
  }

  /* ---------- montar ---------- */
  function montar(caja, api) {
    inyectarEstilo();
    var calma = !!api.calma;
    var raiz = el('div', 'j-trineo');
    var pantalla = el('div', 'j-trineo-pantalla');
    var lienzo = el('canvas', 'j-trineo-lienzo');
    lienzo.setAttribute('aria-label', 'Pista de nieve con el trineo de los Reyes');
    var capa = el('div', 'j-trineo-capa');
    pantalla.appendChild(lienzo);
    pantalla.appendChild(capa);
    raiz.appendChild(pantalla);
    var ayuda = el('p', 'j-trineo-ayuda', '◀ Desliza o toca a un lado ▶');
    raiz.appendChild(ayuda);
    caja.appendChild(raiz);
    var ctx = lienzo.getContext('2d');

    var W = 300, H = 426, dpr = 1, esc = 3, spr = {};
    var nivel = 0, partida = null, s = null;
    var modo = 'espera';               // espera | cuenta | juego | perdido | fiesta | ganado | pausa
    var cuentaT = 0, cuentaMostrada = -1, perdidoT = 0, fiestaT = 0, reloj = 0;
    var autopiloto = false, turbo = 1, ganadoLlamado = false, dichoEstrellas = false;
    var particulas = [], decor = [], rastro = [], decorProx = 0, ultimoRecorrido = 0;
    var flash = 0, sacudida = 0, giro = 0;
    var timers = [];
    var rndDecor = semillero(77);
    function despues(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    function nuevaPartida() {
      partida = crearPartida({ nivel: nivel });
      s = partida.s;
      particulas = []; rastro = []; flash = 0; sacudida = 0; giro = 0; ultimoRecorrido = 0;
      decor = [];
      for (var i = 0; i < 9; i++) ponerDecor(-10 + i * 18 + rndDecor() * 8);
      decorProx = 0.4;
    }
    function ponerDecor(y) {
      var der = rndDecor() < 0.5;
      decor.push({ x: der ? 93 + rndDecor() * 4 : 3 + rndDecor() * 4, y: y, t: 0.62 + rndDecor() * 0.3, tipo: rndDecor() < 0.8 ? 'abeto' : 'roca' });
    }

    /* tamaño del lienzo (con devicePixelRatio, máximo 2) */
    function medir() {
      var anchoCaja = caja.clientWidth || 320;
      var w = Math.min(anchoCaja - 6, 440);
      var maxH = Math.max(380, (window.innerHeight || 700) - 110);
      if (w * MH / MW > maxH) w = maxH * MW / MH;
      W = Math.max(240, Math.round(w));
      H = Math.round(W * MH / MW);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      esc = W / MW;
      lienzo.width = Math.round(W * dpr);
      lienzo.height = Math.round(H * dpr);
      lienzo.style.width = W + 'px';
      lienzo.style.height = H + 'px';
      pantalla.style.width = (W + 6) + 'px';
      crearSprites();
    }
    function hacerSprite(wU, hU, fn) {
      var cv = document.createElement('canvas'), k = esc * dpr;
      cv.width = Math.max(1, Math.ceil(wU * k));
      cv.height = Math.max(1, Math.ceil(hU * k));
      var c = cv.getContext('2d');
      c.setTransform(k, 0, 0, k, 0, 0);
      c.lineJoin = 'round'; c.lineCap = 'round';
      fn(c, wU, hU);
      return cv;
    }
    function crearSprites() {
      spr.abeto = hacerSprite(19, 27, dibAbeto);
      spr.roca = hacerSprite(19, 15, dibRoca);
      spr.bola = hacerSprite(15, 15, dibBola);
      spr.estrella = hacerSprite(14, 14, dibEstrella);
      spr.trineo = hacerSprite(17, 27, dibTrineo);
      spr.cabana = hacerSprite(54, 46, dibCabana);
      // el fondo, del tamaño exacto del lienzo en píxeles, para que al repetirse no se vea la costura
      var fondo = document.createElement('canvas');
      fondo.width = lienzo.width; fondo.height = lienzo.height;
      var fc = fondo.getContext('2d');
      fc.setTransform(lienzo.width / MW, 0, 0, lienzo.height / MH, 0, 0);
      dibFondo(fc, MW, MH);
      spr.fondo = fondo;
    }

    /* ---------- capa de mensajes (encima del lienzo) ---------- */
    function capaTarjeta(titulo, texto, boton) {
      capa.hidden = false;
      capa.innerHTML = '<div class="j-trineo-tarjeta"><h3>' + titulo + '</h3><p>' + texto + '</p><span class="j-trineo-toca">' + boton + '</span></div>';
    }
    function capaNumero(n) {
      capa.hidden = false;
      capa.innerHTML = '<div class="j-trineo-num">' + n + '</div>';
    }
    function mostrarEspera(reintento) {
      modo = 'espera';
      if (reintento) capaTarjeta('¡Otra vez!', 'Ahora el villano lanza menos cosas y el trineo va más despacio' + (s.vidasMax > 3 ? '. ¡Y tienes un corazón extra!' : '.'), 'Toca para empezar');
      else capaTarjeta('¿Lista?', 'Esquiva rocas, abetos y bolas de nieve. ¡Las estrellas doradas dan ánimo!', 'Toca para empezar');
      dibujar();
      if (autopiloto) empezarCuenta();
    }
    function empezarCuenta() {
      if (modo !== 'espera' && modo !== 'pausa') return;
      modo = 'cuenta';
      cuentaT = 3;
      cuentaMostrada = -1;
      api.sonido('toque');
      var r = pantalla.getBoundingClientRect();
      if (r.top < 0 || r.bottom > (window.innerHeight || 800)) {
        try { pantalla.scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' }); } catch (e) { pantalla.scrollIntoView(); }
      }
      arrancar();
    }

    /* ---------- bucle ---------- */
    var raf = 0, ultimo = 0;
    function bucle(ahora) {
      raf = requestAnimationFrame(bucle);
      var dt = ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 1 / 60;
      ultimo = ahora;
      actualizar(dt);
      dibujar();
    }
    function arrancar() { if (!raf) { ultimo = 0; raf = requestAnimationFrame(bucle); } }
    function parar() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    function actualizar(dt) {
      reloj += dt;
      if (modo === 'cuenta') {
        cuentaT -= dt * turbo;
        var n = cuentaT > 2 ? 3 : cuentaT > 1 ? 2 : cuentaT > 0 ? 1 : 0;
        if (n !== cuentaMostrada) {
          cuentaMostrada = n;
          if (n > 0) { capaNumero(n); api.sonido('paso'); }
          else { capaNumero('¡Ya!'); }
        }
        if (cuentaT <= -0.35) { modo = 'juego'; capa.hidden = true; capa.innerHTML = ''; }
        return;
      }
      if (modo === 'juego') {
        var pasos = turbo, d = Math.min(dt, 1 / 30);
        for (var i = 0; i < pasos && modo === 'juego'; i++) {
          if (autopiloto) piloto(partida);
          partida.paso(d);
          moverDecor(d);
          atenderEventos();
          if (s.estado === 'perdido') { modo = 'perdido'; perdidoT = 0; }
          else if (s.estado === 'fin') { modo = 'fiesta'; fiestaT = 0; empezarFiesta(); }
        }
      } else if (modo === 'perdido') {
        perdidoT += dt;
        giro += dt * 12 * Math.max(0, 1 - perdidoT);
        if (perdidoT > 1.15) reintentar();
      } else if (modo === 'fiesta' || modo === 'ganado') {
        fiestaT += dt;
        if (!calma && fiestaT < 2.2 && Math.random() < 0.5) chispa(50 + (Math.random() - 0.5) * 40, s.cabanaY - 30 + Math.random() * 20, '#f5c242', 1);
        if (fiestaT > 1.25 && !ganadoLlamado) { ganadoLlamado = true; modo = 'ganado'; api.ganar(); }
        if (fiestaT > 3.5) { dibujar(); parar(); }
      }
      if (flash > 0) flash -= dt;
      if (sacudida > 0) sacudida -= dt;
      actualizarParticulas(dt);
    }

    function moverDecor(dt) {
      var dy = s.recorrido - ultimoRecorrido;
      ultimoRecorrido = s.recorrido;
      for (var i = 0; i < decor.length; i++) decor[i].y += dy;
      decor = decor.filter(function (d) { return d.y < MH + 30; });
      if (s.estado === 'juego') {
        decorProx -= dt;
        if (decorProx <= 0) { ponerDecor(-20); decorProx = 0.28 + rndDecor() * 0.45; }
      }
      if (rastro.length === 0 || s.recorrido - rastro[rastro.length - 1].r > 1.2) rastro.push({ x: s.x, r: s.recorrido });
      while (rastro.length > 2 && s.recorrido - rastro[0].r > MH) rastro.shift();
    }

    function chispa(x, y, color, n) {
      for (var i = 0; i < n; i++) {
        if (particulas.length > 90) particulas.shift();
        var a = Math.random() * Math.PI * 2, v = 12 + Math.random() * 26;
        particulas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8, vida: 0.6 + Math.random() * 0.4, t: 0, color: color, r: 0.8 + Math.random() * 1.2 });
      }
    }
    function actualizarParticulas(dt) {
      for (var i = particulas.length - 1; i >= 0; i--) {
        var q = particulas[i];
        q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 30 * dt;
        if (q.t >= q.vida) particulas.splice(i, 1);
      }
    }

    var FRASES_PERDER = [
      '¡Catapum! El trineo ha hecho la croqueta por la nieve. Melchor dice que ha sido culpa del GPS… ¡Otra vez, más despacito!',
      '¡Plof! Baltasar tiene nieve hasta dentro de la corona. Vamos más tranquilos esta vez, Natalia.',
      'Gaspar jura que esa roca se ha movido sola… ¡Je! Otro intento, ahora más despacio.'
    ];
    function atenderEventos() {
      var ev = s.eventos;
      for (var i = 0; i < ev.length; i++) {
        var e = ev[i];
        if (e.tipo === 'golpe') {
          api.sonido('mal');
          flash = 0.22; sacudida = calma ? 0 : 0.3;
          chispa(s.x, s.y - 8, '#ffffff', calma ? 4 : 12);
        } else if (e.tipo === 'estrella') {
          api.sonido('bien');
          chispa(e.x, e.y, '#f5c242', calma ? 3 : 9);
          if (s.estrellas === 10 && !dichoEstrellas) { dichoEstrellas = true; api.decir('¡Diez estrellas! Los Reyes están flipando contigo, Natalia.'); }
        } else if (e.tipo === 'aterriza') {
          if (!calma) chispa(e.x, e.y, '#dfeaf8', 5);
        } else if (e.tipo === 'perdido') {
          api.sonido('mal');
        }
      }
      ev.length = 0;
    }
    function reintentar() {
      var frase = FRASES_PERDER[nivel % FRASES_PERDER.length];
      nivel++;
      api.decir(frase);
      parar();
      nuevaPartida();
      mostrarEspera(true);
    }
    function empezarFiesta() {
      api.sonido('gana');
      var conEstrellas = s.estrellas ? ' con ' + s.estrellas + (s.estrellas === 1 ? ' estrella' : ' estrellas') : '';
      api.decir('¡Habéis llegado a la cabaña del villano' + conEstrellas + '! Hay una luz verde en la ventana… ¡Papá Noel tiene que estar dentro!');
      chispa(50, CABANA_FINAL - 20, '#f5c242', calma ? 6 : 24);
      chispa(s.x, s.y, '#ffffff', calma ? 4 : 12);
    }

    /* ---------- dibujar ---------- */
    function dibujar() {
      var c = ctx;
      c.setTransform(dpr * esc, 0, 0, dpr * esc, 0, 0);
      var sx = 0, sy = 0;
      if (sacudida > 0) { sx = (Math.random() - 0.5) * 2.4; sy = (Math.random() - 0.5) * 2.4; }
      c.save();
      // fondo de nieve que se desplaza (en píxeles enteros)
      c.setTransform(1, 0, 0, 1, 0, 0);
      var hp = lienzo.height, k = dpr * esc;
      var offp = Math.round((((s.recorrido % MH) + MH) % MH) / MH * hp);
      var sxp = Math.round(sx * k), syp = Math.round(sy * k);
      if (sxp || syp) { c.fillStyle = '#eef4fc'; c.fillRect(0, 0, lienzo.width, hp); }
      c.drawImage(spr.fondo, sxp, offp - hp + syp);
      c.drawImage(spr.fondo, sxp, offp + syp);
      c.setTransform(k, 0, 0, k, 0, 0);
      c.translate(sx, sy);

      // rastro del trineo
      if (rastro.length > 1) {
        c.lineWidth = 1.1; c.strokeStyle = 'rgba(140,170,212,.7)'; c.lineCap = 'round';
        [-5.2, 5.2].forEach(function (dx) {
          c.beginPath();
          c.moveTo(s.x + dx, s.y + 10);
          for (var i = rastro.length - 1; i >= 0; i--) {
            var y = s.y + 10 + (s.recorrido - rastro[i].r);
            if (y > MH + 4) break;
            c.lineTo(rastro[i].x + dx, y);
          }
          c.stroke();
        });
      }
      // decorado de los lados
      for (var d = 0; d < decor.length; d++) {
        var de = decor[d], sp = de.tipo === 'abeto' ? spr.abeto : spr.roca;
        var ww = (de.tipo === 'abeto' ? 19 : 19) * de.t, hh = (de.tipo === 'abeto' ? 27 : 15) * de.t;
        c.drawImage(sp, de.x - ww / 2, de.y - hh + 4, ww, hh);
      }
      // cabaña
      if (s.cabanaY !== null) c.drawImage(spr.cabana, 50 - 27, s.cabanaY - 46 + 4, 54, 46);
      // humo de la chimenea
      if (s.cabanaY !== null && s.cabanaY > -40) {
        for (var h = 0; h < 4; h++) {
          var fase = (reloj * 0.6 + h / 4) % 1;
          c.fillStyle = 'rgba(120,130,150,' + (0.45 * (1 - fase)) + ')';
          c.beginPath(); c.arc(50 + 9 + fase * 6 + Math.sin(reloj * 2 + h) * 1.5, s.cabanaY - 41 - fase * 16, 2 + fase * 3, 0, Math.PI * 2); c.fill();
        }
      }
      // sombras de las bolas que caen
      var objs = s.objs, i, o;
      for (i = 0; i < objs.length; i++) {
        o = objs[i];
        if (o.k === 'obst' && o.tipo === 'bola' && !o.aterrizada) {
          var a = Math.max(0, Math.min(1, (o.y - APARECE_Y) / (ATERRIZA_Y - APARECE_Y)));
          c.fillStyle = 'rgba(70,100,160,' + (0.15 + 0.3 * a) + ')';
          c.beginPath(); c.ellipse(o.x, o.y + 4, 3 + 5 * a, 1.4 + 2 * a, 0, 0, Math.PI * 2); c.fill();
        }
      }
      // obstáculos en el suelo y estrellas
      for (i = 0; i < objs.length; i++) {
        o = objs[i];
        if (o.k === 'estrella') {
          var pz = 1 + Math.sin(reloj * 6 + o.y * 0.1) * 0.08;
          c.drawImage(spr.estrella, o.x - 7 * pz, o.y - 7 * pz, 14 * pz, 14 * pz);
        } else if (o.tipo === 'roca') {
          c.drawImage(spr.roca, o.x - 9.5, o.y - 9, 19, 15);
        } else if (o.tipo === 'abeto') {
          c.drawImage(spr.abeto, o.x - 9.5, o.y - 20, 19, 27);
        } else if (o.aterrizada) {
          c.fillStyle = 'rgba(70,100,160,.3)'; c.beginPath(); c.ellipse(o.x + 1, o.y + 5, 7, 2.6, 0, 0, Math.PI * 2); c.fill();
          c.drawImage(spr.bola, o.x - 7.5, o.y - 6.5, 15, 15);
        }
      }
      // el trineo
      var parpadeo = s.inv > 0 && modo === 'juego' && Math.floor(reloj * 10) % 2 === 0;
      c.save();
      c.translate(s.x, s.y);
      if (giro) c.rotate(giro);
      c.globalAlpha = parpadeo ? 0.35 : 1;
      c.fillStyle = 'rgba(80,110,170,.25)';
      c.beginPath(); c.ellipse(1.5, 2, 8.5, 13, 0, 0, Math.PI * 2); c.fill();
      c.drawImage(spr.trineo, -8.5, -13.5, 17, 27);
      c.restore();
      // bolas en el aire (encima de todo)
      for (i = 0; i < objs.length; i++) {
        o = objs[i];
        if (o.k === 'obst' && o.tipo === 'bola' && !o.aterrizada) {
          var al = 1 - Math.max(0, Math.min(1, (o.y - APARECE_Y) / (ATERRIZA_Y - APARECE_Y)));
          var t = 15 * (1 + al * 0.5);
          c.drawImage(spr.bola, o.x - t / 2, o.y - 6.5 - al * 70 - t / 2 + 7.5, t, t);
        }
      }
      // partículas
      for (i = 0; i < particulas.length; i++) {
        var q = particulas[i];
        c.globalAlpha = Math.max(0, 1 - q.t / q.vida);
        c.fillStyle = q.color;
        c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
      c.restore();
      if (flash > 0) { c.fillStyle = 'rgba(214,47,63,' + (flash * 1.3) + ')'; c.fillRect(0, 0, MW, MH); }
      if (modo === 'fiesta' || modo === 'ganado') {
        var brillo = Math.min(1, fiestaT / 0.6) * (0.5 + 0.5 * Math.sin(reloj * 5));
        var g = c.createRadialGradient(50, s.cabanaY - 15, 0, 50, s.cabanaY - 15, 40);
        g.addColorStop(0, 'rgba(125,255,138,' + (0.35 * brillo) + ')'); g.addColorStop(1, 'rgba(125,255,138,0)');
        c.fillStyle = g; c.fillRect(0, 0, MW, MH);
      }
      dibujarHUD(c);
    }
    function dibujarHUD(c) {
      // corazones
      c.fillStyle = 'rgba(255,255,255,.86)';
      rectR(c, 2, 2, 7 + s.vidasMax * 6.4, 9, 3); c.fill();
      c.lineWidth = 0.7; c.strokeStyle = TINTA; c.stroke();
      for (var i = 0; i < s.vidasMax; i++) {
        corazonPath(c, 7 + i * 6.4, 6.9, 5.6);
        c.fillStyle = i < s.vidas ? '#d62f3f' : '#d9dee8'; c.fill();
        c.lineWidth = 0.6; c.strokeStyle = TINTA; c.stroke();
      }
      // estrellas recogidas
      c.fillStyle = 'rgba(255,255,255,.86)';
      rectR(c, 66, 2, 23, 9, 3); c.fill(); c.lineWidth = 0.7; c.strokeStyle = TINTA; c.stroke();
      estrellaPath(c, 71, 6.7, 3.4, 1.5); c.fillStyle = '#f5c242'; c.fill(); c.lineWidth = 0.5; c.stroke();
      c.fillStyle = TINTA; c.font = '800 6px Outfit, system-ui, -apple-system, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
      c.fillText(String(s.estrellas), 76, 6.9);
      // barra de altitud
      var x = 93.2, y0 = 18, y1 = 134, p = s.estado === 'juego' ? s.p : 1;
      c.fillStyle = 'rgba(255,255,255,.9)'; rectR(c, x, y0, 4.8, y1 - y0, 2.4); c.fill();
      c.save(); rectR(c, x, y0, 4.8, y1 - y0, 2.4); c.clip();
      var gr = c.createLinearGradient(0, y1, 0, y0);
      gr.addColorStop(0, '#7fb6ff'); gr.addColorStop(1, '#f5c242');
      c.fillStyle = gr; c.fillRect(x, y1 - (y1 - y0) * p, 4.8, (y1 - y0) * p);
      c.restore();
      rectR(c, x, y0, 4.8, y1 - y0, 2.4); c.lineWidth = 0.7; c.strokeStyle = TINTA; c.stroke();
      // cabañita arriba y trineo en la barra
      c.fillStyle = '#2a1d17'; c.beginPath(); c.moveTo(x - 1, y0 - 2.5); c.lineTo(x + 2.4, y0 - 6.5); c.lineTo(x + 5.8, y0 - 2.5); c.closePath(); c.fill();
      c.fillRect(x + 0.2, y0 - 2.8, 4.4, 2.8);
      c.fillStyle = '#7dff8a'; c.fillRect(x + 1, y0 - 2.1, 1.2, 1.2);
      var my = y1 - (y1 - y0) * p;
      c.beginPath(); c.arc(x + 2.4, my, 2.6, 0, Math.PI * 2); c.fillStyle = '#d62f3f'; c.fill(); c.lineWidth = 0.7; c.strokeStyle = TINTA; c.stroke();
    }

    /* ---------- controles ---------- */
    var gesto = null;
    function mover(dir) {
      if (modo !== 'juego' || autopiloto) return;
      if (partida.mover(dir)) api.sonido('paso');
    }
    function alBajar(ev) {
      if (modo !== 'juego') return;
      ev.preventDefault();
      gesto = { id: ev.pointerId, x: ev.clientX, movido: false };
    }
    function alMover(ev) {
      if (!gesto || ev.pointerId !== gesto.id) return;
      var dx = ev.clientX - gesto.x;
      if (Math.abs(dx) >= 24) {
        mover(dx > 0 ? 1 : -1);
        gesto.x = ev.clientX;
        gesto.movido = true;
      }
    }
    function alSubir(ev) {
      if (!gesto || ev.pointerId !== gesto.id) return;
      if (!gesto.movido) {
        var r = lienzo.getBoundingClientRect();
        mover(ev.clientX < r.left + r.width / 2 ? -1 : 1);
      }
      gesto = null;
    }
    function alCancelar() { gesto = null; }
    function alTocarCapa(ev) {
      ev.preventDefault();
      if (modo === 'espera' || modo === 'pausa') empezarCuenta();
    }
    function alTeclear(ev) {
      var k = ev.key, tg = ev.target;
      if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || ''))) return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { if (modo === 'juego') { ev.preventDefault(); mover(-1); } }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { if (modo === 'juego') { ev.preventDefault(); mover(1); } }
      else if (k === ' ' || k === 'Enter') { if (modo === 'espera' || modo === 'pausa') { ev.preventDefault(); empezarCuenta(); } }
    }
    function alCambiarVisibilidad() {
      if (document.hidden && (modo === 'juego' || modo === 'cuenta')) {
        modo = 'pausa';
        parar();
        capaTarjeta('Pausa', 'El trineo te espera aquí quietecito.', 'Toca para seguir');
      }
    }
    var anchoVisto = 0;
    function alRedimensionar() {
      var a = caja.clientWidth;
      if (Math.abs(a - anchoVisto) < 2) return;
      anchoVisto = a;
      medir();
      dibujar();
    }
    lienzo.addEventListener('pointerdown', alBajar);
    lienzo.addEventListener('pointermove', alMover);
    lienzo.addEventListener('pointerup', alSubir);
    lienzo.addEventListener('pointercancel', alCancelar);
    capa.addEventListener('click', alTocarCapa);
    window.addEventListener('keydown', alTeclear);
    window.addEventListener('resize', alRedimensionar);
    document.addEventListener('visibilitychange', alCambiarVisibilidad);

    anchoVisto = caja.clientWidth;
    medir();
    nuevaPartida();
    mostrarEspera(false);
    api.decir('¡Al trineo, Natalia! Sube a la Montaña Perdida esquivando lo que lanza el villano. ¡Coge estrellas por el camino!');

    if (api.prueba) {
      // Resuelve por el camino normal: el piloto automático conduce (en cámara rápida) hasta la cabaña.
      window.__resolver = function () {
        autopiloto = true;
        turbo = 6;
        if (modo === 'espera' || modo === 'pausa') empezarCuenta();
      };
    }

    return function desmontar() {
      parar();
      timers.forEach(clearTimeout);
      lienzo.removeEventListener('pointerdown', alBajar);
      lienzo.removeEventListener('pointermove', alMover);
      lienzo.removeEventListener('pointerup', alSubir);
      lienzo.removeEventListener('pointercancel', alCancelar);
      capa.removeEventListener('click', alTocarCapa);
      window.removeEventListener('keydown', alTeclear);
      window.removeEventListener('resize', alRedimensionar);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      if (api.prueba) { try { delete window.__resolver; } catch (e) { window.__resolver = undefined; } }
    };
  }

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS[ID] = {
    titulo: 'Subida en trineo',
    reglas: 'Lleva el trineo hasta la cabaña esquivando rocas, abetos y bolas de nieve. Desliza el dedo o toca a un lado para cambiar de carril.',
    montar: montar,
    // solo para las pruebas automáticas (node)
    _nucleo: {
      MW: MW, MH: MH, CARRILES: CARRILES, TRINEO_Y: TRINEO_Y, DURACION: DURACION, HIT_X: HIT_X, HIT_Y: HIT_Y,
      VEL_LATERAL: VEL_LATERAL, velocidad: velocidad, intervalo: intervalo, vidasPara: vidasPara,
      REACCION: REACCION, POR_CARRIL: POR_CARRIL, cambioMinimo: cambioMinimo, separacion: separacion,
      generarFila: generarFila, crearPartida: crearPartida, piloto: piloto
    }
  };
})();
