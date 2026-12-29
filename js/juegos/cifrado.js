/* Misión Papá Noel — Juego «El mensaje cifrado» (id: cifrado).
   Una nota del secuestrador escrita con símbolos: cada símbolo es siempre la misma letra.
   Se toca un símbolo y se escribe su letra con el teclado propio (A-Z y Ñ). */
(function () {
  'use strict';

  var ID = 'cifrado';
  var MENSAJE = 'TENGO AL GORDO EN LA MONTAÑA PERDIDA. LA CLAVE ES DOS MIL VEINTICUATRO. JE JE JE';
  var CLAVE = 'DOS MIL VEINTICUATRO';
  var CONOCIDAS = ['A', 'E', 'L', 'O'];           // vienen «del sello del villano»
  var TECLAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
  var SEG_PISTA = 45;                              // la pista aparece a los 45 s
  var SEG_ESPERA = 15;                             // y luego hay que esperar 15 s entre pistas

  /* ---------- símbolos del villano (SVG 40×40, trazo grueso) ---------- */
  function r1(n) { return Math.round(n * 10) / 10; }
  function punto(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="currentColor" stroke="none"/>'; }
  function espiral() {
    var d = '', n = 48, i;
    for (i = 0; i <= n; i++) {
      var t = i / n, a = t * 2.5 * 2 * Math.PI - Math.PI / 2, r = 1 + t * 16;
      d += (i ? 'L' : 'M') + r1(20 + r * Math.cos(a)) + ' ' + r1(20 + r * Math.sin(a));
    }
    return '<path d="' + d + '"/>';
  }
  function sol() {
    var d = '', i;
    for (i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + Math.PI / 8;
      d += 'M' + r1(20 + 11.5 * Math.cos(a)) + ' ' + r1(20 + 11.5 * Math.sin(a)) +
           'L' + r1(20 + 18 * Math.cos(a)) + ' ' + r1(20 + 18 * Math.sin(a));
    }
    return '<circle cx="20" cy="20" r="7"/><path d="' + d + '"/>' + punto(20, 20, 2.2);
  }

  var GLIFOS = {
    rayo: '<path d="M24 3L11 22H20L15 37L30 16H21L26 3Z"/>',
    ojo: '<path d="M3 22Q20 7 37 22Q20 36 3 22Z"/>' + punto(20, 22, 5) + '<path d="M11 11L9 5M20 9V3M29 11L31 5"/>',
    espiral: espiral(),
    hueso: '<path d="M12.5 27.5L27.5 12.5"/><circle cx="8" cy="27" r="4.2"/><circle cx="13" cy="32" r="4.2"/><circle cx="27" cy="8" r="4.2"/><circle cx="32" cy="13" r="4.2"/>',
    diana: '<circle cx="20" cy="20" r="11"/><path d="M20 3V37M3 20H37"/>',
    triangulo: '<path d="M20 4L36 34H4Z"/>' + punto(20, 24, 3.6),
    garra: '<path d="M8 35Q6 19 14 5M18.5 36Q16.5 20 24.5 6M29 36Q27 21 35 8"/>',
    luna: '<path d="M30 4A16 16 0 1 0 30 36A8 16 0 0 1 30 4Z"/><path d="M18.7 8.7L12 3M18.7 31.3L12 37"/>',
    calavera: '<path d="M9 23A11 11 0 1 1 31 23V30H9Z"/>' + punto(15, 21, 3.2) + punto(25, 21, 3.2) + '<path d="M15 30V36M20 30V36M25 30V36"/>',
    colmillos: '<path d="M4 12H36Q32 34 20 34Q8 34 4 12Z"/><path d="M11 12L14 22L17 12M23 12L26 22L29 12" fill="currentColor"/>',
    olas: '<path d="M3 27Q9 19 15 27T27 27T39 27"/>' + punto(13, 11, 3.3) + punto(27, 11, 3.3),
    tridente: '<path d="M20 38V4M9 8V16Q9 23 20 23Q31 23 31 16V8M5.5 11L9 5L12.5 11M16.5 8L20 2.5L23.5 8M27.5 11L31 5L34.5 11"/>',
    reloj: '<path d="M9 5H31L9 35H31Z"/>',
    sol: sol(),
    rombo: '<path d="M20 3L36 20L20 37L4 20ZM20 13L27 20L20 27L13 20Z"/>',
    infinito: '<path d="M20 20C15 11 4 11 4 20S15 29 20 20S36 11 36 20S25 29 20 20Z"/>' + punto(11, 20, 2.6) + punto(29, 20, 2.6),
    espina: '<path d="M3 20H31M31 20L37 13M31 20L37 27M9 12L13 20L9 28M16 11L20 20L16 29M23 12L27 20L23 28"/>',
    cejas: '<path d="M5 9L17 15M35 9L23 15"/>' + punto(12, 22, 3.6) + punto(28, 22, 3.6) + '<path d="M11 33Q20 27 29 33"/>'
  };

  // Cada letra del mensaje tiene su propio símbolo (y nunca se repite).
  var CIFRA = {
    T: 'rayo', E: 'ojo', N: 'espiral', G: 'hueso', O: 'diana', A: 'triangulo',
    L: 'garra', R: 'luna', D: 'calavera', M: 'colmillos', 'Ñ': 'olas', P: 'tridente',
    I: 'reloj', C: 'sol', V: 'rombo', S: 'infinito', U: 'espina', J: 'cejas'
  };

  function svgGlifo(nombre, clase) {
    return '<svg class="' + (clase || '') + '" viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="none" ' +
      'stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">' + GLIFOS[nombre] + '</svg>';
  }

  function esLetra(ch) { return TECLAS.indexOf(ch) >= 0; }
  // no robar teclas a un campo de texto de la página (si lo hubiera)
  function esCampo(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')); }

  /* ---------- núcleo sin DOM (lo usan el juego y las pruebas) ---------- */
  function crearNucleo() {
    var letras = [], veces = {}, i;
    for (i = 0; i < MENSAJE.length; i++) {
      var ch = MENSAJE.charAt(i);
      if (!esLetra(ch)) continue;
      if (letras.indexOf(ch) < 0) { letras.push(ch); veces[ch] = 0; }
      veces[ch]++;
    }
    var simbolos = letras.map(function (l, id) {
      var fija = CONOCIDAS.indexOf(l) >= 0 ? 'sello' : '';
      return { id: id, letra: l, glifo: CIFRA[l], veces: veces[l], fija: fija, puesta: fija ? l : '' };
    });
    var idDe = {};
    simbolos.forEach(function (s) { idDe[s.letra] = s.id; });

    function letraFija(l) { return simbolos.some(function (s) { return s.fija && s.puesta === l; }); }
    function usada(l) { return simbolos.some(function (s) { return s.puesta === l; }); }
    function quitarDeOtros(s, l) {
      simbolos.forEach(function (o) { if (o !== s && !o.fija && o.puesta === l) o.puesta = ''; });
    }
    // Pone (o borra, con letra vacía) la letra de un símbolo. Si esa letra la tenía otro, se le quita.
    function asignar(id, l) {
      var s = simbolos[id];
      l = l || '';
      if (!s || s.fija) return false;
      if (l && !esLetra(l)) return false;
      if (l && letraFija(l)) return false;
      if (l) quitarDeOtros(s, l);
      s.puesta = l;
      return true;
    }
    function llenas() { return simbolos.every(function (s) { return !!s.puesta; }); }
    function correctas() { return simbolos.every(function (s) { return s.puesta === s.letra; }); }
    function puestas() { return simbolos.filter(function (s) { return !!s.puesta; }).length; }
    // Pista: revela y fija la letra más repetida de las que aún no están bien.
    function pista() {
      var c = simbolos.filter(function (s) { return !s.fija && s.puesta !== s.letra; });
      if (!c.length) return null;
      c.sort(function (a, b) { return b.veces - a.veces || a.id - b.id; });
      var s = c[0];
      quitarDeOtros(s, s.letra);
      s.puesta = s.letra;
      s.fija = 'pista';
      return s;
    }
    function texto() {
      var out = '';
      for (var k = 0; k < MENSAJE.length; k++) {
        var ch = MENSAJE.charAt(k);
        out += esLetra(ch) ? (simbolos[idDe[ch]].puesta || '_') : ch;
      }
      return out;
    }
    return {
      simbolos: simbolos, idDe: idDe, asignar: asignar, llenas: llenas, correctas: correctas,
      puestas: puestas, pista: pista, letraFija: letraFija, usada: usada, texto: texto
    };
  }

  /* ---------- estilo ---------- */
  var CSS = [
    '.j-cifrado{display:flex;flex-direction:column;gap:12px;--tv:#1d4a29;--c:24px}',
    '.j-cifrado-hoja{position:relative;padding-top:10px}',
    '.j-cifrado-papel{position:relative;color:var(--tv);border:3px solid var(--tinta);border-radius:10px 18px 12px 20px/16px 10px 18px 12px;box-shadow:0 4px 0 var(--tinta);padding:26px 4px 12px;transform:rotate(-.5deg);',
    'background-color:#f0e2bd;background-image:',
    'radial-gradient(70px 46px at 12% 20%,rgba(112,166,52,.34),rgba(112,166,52,.14) 55%,transparent 72%),',
    'radial-gradient(46px 40px at 88% 62%,rgba(96,150,40,.30),rgba(96,150,40,.12) 55%,transparent 72%),',
    'radial-gradient(30px 24px at 30% 88%,rgba(126,176,60,.30),transparent 70%),',
    'radial-gradient(22px 18px at 70% 12%,rgba(90,140,40,.28),transparent 70%),',
    'radial-gradient(56px 38px at 55% 45%,rgba(140,180,70,.16),transparent 72%),',
    'linear-gradient(103deg,transparent 31%,rgba(255,255,255,.55) 32%,rgba(130,95,40,.16) 33.2%,transparent 35%),',
    'linear-gradient(78deg,transparent 64%,rgba(130,95,40,.15) 65%,rgba(255,255,255,.5) 66.2%,transparent 68%),',
    'linear-gradient(176deg,transparent 47%,rgba(255,255,255,.5) 48%,rgba(130,95,40,.14) 49.3%,transparent 51%),',
    'radial-gradient(ellipse at 50% 45%,transparent 58%,rgba(140,96,30,.22) 100%)}',
    '.j-cifrado-clavo{position:absolute;top:6px;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;border:3px solid var(--tinta);background:radial-gradient(circle at 35% 35%,#fff 0 2px,#b9bfcc 3px,#6d7386 100%);z-index:2}',
    '.j-cifrado-rama{position:absolute;top:-12px;left:-10px;width:92px;height:46px;transform:rotate(-8deg);pointer-events:none;z-index:1}',
    '.j-cifrado-tufo{position:absolute;top:2px;right:10px;width:46px;height:30px;color:#5f9a2f;pointer-events:none}',
    '.j-cifrado-tufo path{animation:j-cifrado-tufo 2.6s ease-in-out infinite}',
    '.j-cifrado-tufo path:nth-child(2){animation-delay:.6s}.j-cifrado-tufo path:nth-child(3){animation-delay:1.2s}',
    '@keyframes j-cifrado-tufo{0%,100%{transform:translateY(2px);opacity:.45}50%{transform:translateY(-3px);opacity:1}}',
    '.j-cifrado-msg{display:flex;flex-wrap:wrap;justify-content:center;column-gap:calc(var(--c)*.48);row-gap:10px;position:relative;z-index:1}',
    '.j-cifrado-pal{display:inline-flex;gap:1px;align-items:flex-end;flex:none;border-radius:8px;padding:1px;transition:background-color .4s,box-shadow .4s}',
    '.j-cifrado-c{-webkit-appearance:none;appearance:none;border:0;margin:0;padding:2px 0 0;background:transparent;width:var(--c);display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;color:var(--tv);border-radius:7px;touch-action:manipulation;font:inherit}',
    '.j-cifrado-c:disabled{cursor:default}',
    '.j-cifrado-g{display:block;width:calc(var(--c) - 3px);height:calc(var(--c) - 3px);transition:transform .15s,opacity .4s}',
    '.j-cifrado-l{display:flex;align-items:center;justify-content:center;width:var(--c);height:calc(var(--c)*1.22);border:2px solid var(--tinta);border-radius:5px;background:#fff;color:var(--tinta);font:800 calc(var(--c)*.74)/1 var(--tit);transition:background-color .3s,border-color .3s,color .3s}',
    '.j-cifrado-pt{flex:none;align-self:flex-end;width:calc(var(--c)*.32);font:900 calc(var(--c)*.9)/1 var(--tit);color:var(--tv);padding-bottom:2px;text-align:center}',
    '.j-cifrado-c.j-cifrado-sel{background:rgba(245,194,66,.62);box-shadow:0 0 0 2px rgba(214,47,63,.35)}',
    '.j-cifrado-c.j-cifrado-sel .j-cifrado-g{transform:scale(1.08)}',
    '.j-cifrado-c.j-cifrado-sel .j-cifrado-l{border-color:var(--rojo);box-shadow:inset 0 0 0 1.5px var(--rojo)}',
    '.j-cifrado-c.j-cifrado-sello .j-cifrado-l{background:#e7d6ab;color:var(--tv);border-color:#8a7246}',
    '.j-cifrado-c.j-cifrado-pist .j-cifrado-l{background:var(--oro);border-color:var(--oro2);color:var(--tinta)}',
    '.j-cifrado-pie{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:12px;padding-right:6px;flex-wrap:wrap}',
    '.j-cifrado-pie-txt{font:700 12px/1.2 var(--txt);color:var(--tv);text-transform:uppercase;letter-spacing:.06em}',
    '.j-cifrado-pares{display:flex;gap:6px}',
    '.j-cifrado-par{display:flex;align-items:center;gap:1px;font:800 14px/1 var(--tit);color:var(--pino2)}',
    '.j-cifrado-par svg{width:20px;height:20px;color:var(--tv)}',
    '.j-cifrado-cera{width:34px;height:34px;flex:none}',
    '.j-cifrado-papel.j-cifrado-mal{animation:sacude .45s}',
    /* panel con el teclado: se queda pegado abajo mientras se lee la nota */
    /* 7 teclas de 44 px + huecos = 326 px; en móviles estrechos el panel aprovecha el margen de la tarjeta */
    '.j-cifrado-panel{position:sticky;bottom:0;z-index:3;background:#fffdf6;border:3px solid var(--tinta);border-radius:16px;box-shadow:0 -6px 14px rgba(23,19,43,.18),0 4px 0 var(--tinta);padding:8px 3px 10px;',
    'margin-left:min(0px,calc((100% - 338px)/2));margin-right:min(0px,calc((100% - 338px)/2))}',
    '@media(max-width:370px){.j-cifrado-panel{border-left:0;border-right:0;border-radius:0;padding-left:0;padding-right:0;margin-left:min(0px,calc((100% - 326px)/2));margin-right:min(0px,calc((100% - 326px)/2))}}',
    '.j-cifrado-barra{display:flex;align-items:center;gap:10px;min-height:44px;margin-bottom:6px;padding:0 4px}',
    '.j-cifrado-vista{display:flex;align-items:center;gap:6px;color:var(--tv);flex:none}',
    '.j-cifrado-vista svg{width:36px;height:36px}',
    '.j-cifrado-vista-flecha{font:700 18px/1 var(--txt);color:var(--gris)}',
    '.j-cifrado-vista-l{width:34px;height:40px;border:2.5px solid var(--rojo);border-radius:7px;background:#fff;display:flex;align-items:center;justify-content:center;font:800 26px/1 var(--tit);color:var(--tinta)}',
    '.j-cifrado-vista.j-cifrado-nada{opacity:.35}',
    '.j-cifrado-cuenta{flex:1;font:600 14px/1.25 var(--txt);color:var(--gris);white-space:nowrap}',
    '.j-cifrado-cuenta b{color:var(--tinta)}',
    '.j-cifrado-pista{flex:none;animation:popb .4s both}',
    '.j-cifrado-pista[hidden]{display:none}',
    '.j-cifrado-teclado{display:grid;grid-template-columns:repeat(7,minmax(44px,1fr));gap:4px 3px}',
    '.j-cifrado-tecla{-webkit-appearance:none;appearance:none;position:relative;height:45px;min-width:44px;margin:0;padding:0;border:2.5px solid var(--tinta);border-radius:10px;background:#fff;color:var(--tinta);font:800 20px/1 var(--tit);box-shadow:0 3px 0 var(--tinta);cursor:pointer;touch-action:manipulation;transition:transform .08s,box-shadow .08s}',
    '.j-cifrado-tecla:active{transform:translateY(3px);box-shadow:0 0 0 var(--tinta)}',
    '.j-cifrado-tecla.j-cifrado-usada{background:#e9eef6}',
    '.j-cifrado-tecla.j-cifrado-usada::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:var(--gris)}',
    '.j-cifrado-tecla:disabled{opacity:.32;cursor:default;transform:none;box-shadow:0 3px 0 var(--tinta)}',
    '.j-cifrado-borrar{background:#ffe3e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:700 10.5px/1 var(--txt)}',
    '.j-cifrado-borrar svg{width:22px;height:18px}',
    /* victoria: el mensaje se lee en claro */
    '.j-cifrado.j-cifrado-gana .j-cifrado-panel{display:none}',
    '.j-cifrado.j-cifrado-gana .j-cifrado-c .j-cifrado-g{opacity:.18;transform:scale(.8)}',
    '.j-cifrado.j-cifrado-gana .j-cifrado-c .j-cifrado-l{border-color:transparent;background:transparent;color:var(--tinta);animation:j-cifrado-claro .5s both;animation-delay:var(--d,0s)}',
    '@keyframes j-cifrado-claro{0%{transform:scale(1)}45%{transform:scale(1.35) rotate(-6deg);color:var(--rojo)}100%{transform:none}}',
    '.j-cifrado-pal.j-cifrado-clave{background:rgba(245,194,66,.9);box-shadow:0 0 0 3px var(--oro2);animation:popb .5s both}',
    '.j-cifrado-final{display:none;text-align:center;font:800 19px/1.25 var(--tit);color:var(--tinta);background:var(--oro);border:3px solid var(--tinta);border-radius:14px;box-shadow:0 4px 0 var(--tinta);padding:10px 12px}',
    '.j-cifrado-final.j-cifrado-ver{display:block;animation:popb .5s both}',
    '@media(prefers-reduced-motion:reduce){.j-cifrado-tufo path{animation:none}}'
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

  var SVG_RAMA = '<svg viewBox="0 0 92 46" aria-hidden="true"><path d="M2 30Q40 22 90 20" stroke="#5b3a22" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    (function () {
      var s = '', i;
      for (i = 0; i < 9; i++) {
        var x = 8 + i * 9.5, y = 29 - i * 1.0;
        s += '<path d="M' + x + ' ' + y + 'l7 -13M' + x + ' ' + y + 'l8 12" stroke="' + (i % 2 ? '#1d7a55' : '#145c40') + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>';
      }
      return s;
    })() + '</svg>';
  var SVG_TUFO = '<svg viewBox="0 0 46 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">' +
    '<path d="M8 28Q4 22 8 16T8 4"/><path d="M22 28Q18 22 22 16T22 4"/><path d="M36 28Q32 22 36 16T36 4"/></svg>';
  var SVG_CERA = '<svg class="j-cifrado-cera" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2l4 3 5-1 2 5 4 3-2 5 2 4-4 3-1 5-5 0-4 3-4-3-5 0-1-5-4-3 2-4-2-5 4-3 2-5 5 1z" fill="#2f7d3a" stroke="#17132b" stroke-width="2"/>' +
    '<circle cx="17" cy="17" r="8" fill="#3f9a4b" stroke="#1d5a28" stroke-width="1.5"/><text x="17" y="22" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="14" fill="#123d1c">?</text></svg>';
  var SVG_BORRAR = '<svg viewBox="0 0 22 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M7 2H20V16H7L1 9Z"/><path d="M11 6L16 12M16 6L11 12"/></svg>';

  /* ---------- montar ---------- */
  function montar(caja, api) {
    inyectarEstilo();
    var N = crearNucleo();
    var S = N.simbolos;
    var calma = !!api.calma;
    var sel = -1, ganado = false, avisosMal = 0;
    var inicio = Date.now(), pistaVisible = false, esperaHasta = 0, pistasUsadas = 0;
    var timers = [];
    function despues(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    var raiz = el('div', 'j-cifrado');
    var hoja = el('div', 'j-cifrado-hoja');
    var papel = el('div', 'j-cifrado-papel');
    papel.appendChild(el('div', 'j-cifrado-clavo'));
    var rama = el('div', 'j-cifrado-rama', SVG_RAMA);
    var tufo = el('div', 'j-cifrado-tufo', SVG_TUFO);
    papel.appendChild(rama);
    papel.appendChild(tufo);
    var msg = el('div', 'j-cifrado-msg');
    msg.setAttribute('role', 'group');
    msg.setAttribute('aria-label', 'Mensaje cifrado');
    papel.appendChild(msg);

    // mensaje en palabras (una palabra nunca se parte entre líneas)
    var porSimbolo = S.map(function () { return []; });
    var celdas = [];
    var palabras = [];
    var iniClave = MENSAJE.indexOf(CLAVE), finClave = iniClave + CLAVE.length;
    var pos = 0;
    MENSAJE.split(' ').forEach(function (p) {
      var w = el('span', 'j-cifrado-pal');
      var inicioPal = pos;
      for (var k = 0; k < p.length; k++) {
        var ch = p.charAt(k);
        if (esLetra(ch)) {
          var sid = N.idDe[ch];
          var b = el('button', 'j-cifrado-c', svgGlifo(S[sid].glifo, 'j-cifrado-g'));
          b.type = 'button';
          b.setAttribute('data-s', sid);
          b.setAttribute('aria-label', 'Símbolo ' + (sid + 1));
          var l = el('span', 'j-cifrado-l');
          b.appendChild(l);
          w.appendChild(b);
          var celda = { b: b, l: l, s: sid, n: celdas.length };
          celdas.push(celda);
          porSimbolo[sid].push(celda);
        } else {
          var pt = el('span', 'j-cifrado-pt');
          pt.textContent = ch;
          w.appendChild(pt);
        }
      }
      palabras.push({ el: w, clave: inicioPal >= iniClave && inicioPal < finClave });
      msg.appendChild(w);
      pos += p.length + 1;
    });

    // pie: el sello del villano con las cuatro letras conocidas
    var pie = el('div', 'j-cifrado-pie');
    pie.appendChild(el('span', 'j-cifrado-pie-txt', 'Sello del villano'));
    var pares = el('div', 'j-cifrado-pares');
    CONOCIDAS.forEach(function (L) {
      pares.appendChild(el('span', 'j-cifrado-par', svgGlifo(CIFRA[L]) + '=' + L));
    });
    pie.appendChild(pares);
    pie.insertAdjacentHTML('beforeend', SVG_CERA);
    papel.appendChild(pie);
    hoja.appendChild(papel);
    raiz.appendChild(hoja);

    var final = el('div', 'j-cifrado-final');
    raiz.appendChild(final);

    // panel: vista del símbolo elegido + pista + teclado
    var panel = el('div', 'j-cifrado-panel');
    var barra = el('div', 'j-cifrado-barra');
    var vista = el('div', 'j-cifrado-vista');
    var vistaG = el('span', '');
    var vistaL = el('span', 'j-cifrado-vista-l');
    vista.appendChild(vistaG);
    vista.appendChild(el('span', 'j-cifrado-vista-flecha', '→'));
    vista.appendChild(vistaL);
    var cuenta = el('div', 'j-cifrado-cuenta');
    var btnPista = el('button', 'btn oro peq j-cifrado-pista', 'Pista');
    btnPista.type = 'button';
    btnPista.hidden = true;
    barra.appendChild(vista);
    barra.appendChild(cuenta);
    barra.appendChild(btnPista);
    panel.appendChild(barra);
    var teclado = el('div', 'j-cifrado-teclado');
    var teclas = [];
    TECLAS.forEach(function (L) {
      var t = el('button', 'j-cifrado-tecla');
      t.type = 'button';
      t.textContent = L;
      t.setAttribute('data-k', L);
      teclado.appendChild(t);
      teclas.push(t);
    });
    var tBorrar = el('button', 'j-cifrado-tecla j-cifrado-borrar', SVG_BORRAR + '<span>Borrar</span>');
    tBorrar.type = 'button';
    tBorrar.setAttribute('data-k', '');
    tBorrar.setAttribute('aria-label', 'Borrar');
    teclado.appendChild(tBorrar);
    panel.appendChild(teclado);
    raiz.appendChild(panel);
    caja.appendChild(raiz);
    if (calma) tufo.style.display = 'none';

    /* tamaño de las casillas: la palabra más larga (VEINTICUATRO.) cabe en una línea */
    var ultimoAncho = 0;
    function ajustar() {
      var w = msg.clientWidth;
      if (!w || Math.abs(w - ultimoAncho) < 1) return;
      ultimoAncho = w;
      var c = Math.floor((w - 14) / 12.4);
      c = Math.max(18, Math.min(38, c));
      raiz.style.setProperty('--c', c + 'px');
    }
    ajustar();
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(ajustar); ro.observe(msg); }
    window.addEventListener('resize', ajustar);

    /* ---------- pintar ---------- */
    function pintar() {
      celdas.forEach(function (c) {
        var s = S[c.s];
        c.l.textContent = s.puesta;
        c.b.classList.toggle('j-cifrado-sel', c.s === sel);
        c.b.classList.toggle('j-cifrado-sello', s.fija === 'sello');
        c.b.classList.toggle('j-cifrado-pist', s.fija === 'pista');
        c.b.disabled = ganado;
      });
      teclas.forEach(function (t) {
        var L = t.getAttribute('data-k');
        var fija = N.letraFija(L);
        t.disabled = ganado || fija;
        t.classList.toggle('j-cifrado-usada', !fija && N.usada(L));
      });
      tBorrar.disabled = ganado || sel < 0 || !S[sel].puesta;
      if (sel >= 0) {
        vista.classList.remove('j-cifrado-nada');
        vistaG.innerHTML = svgGlifo(S[sel].glifo);
        vistaL.textContent = S[sel].puesta || '?';
      } else {
        vista.classList.add('j-cifrado-nada');
        vistaG.innerHTML = svgGlifo('diana');
        vistaL.textContent = '';
      }
      cuenta.innerHTML = (sel >= 0 ? 'Elige su letra' : 'Toca un símbolo') + '<br><b>' + N.puestas() + '</b> de ' + S.length + ' puestos';
    }

    function siguienteLibre(desde) {
      for (var k = 1; k <= S.length; k++) {
        var s = S[(desde + k + S.length) % S.length];
        if (!s.fija && !s.puesta) return s.id;
      }
      return -1;
    }
    function siguienteEditable(desde, paso) {
      for (var k = 1; k <= S.length; k++) {
        var s = S[((desde + paso * k) % S.length + S.length) % S.length];
        if (!s.fija) return s.id;
      }
      return -1;
    }

    function seleccionar(sid) {
      if (ganado) return;
      if (sid < 0 || !S[sid] || S[sid].fija) return;
      sel = sid;
      api.sonido('toque');
      pintar();
    }

    function escribir(L) {
      if (ganado || sel < 0) return;
      if (L && N.letraFija(L)) { api.sonido('mal'); return; }
      if (!N.asignar(sel, L)) return;
      api.sonido('toque');
      if (L) {
        var sig = siguienteLibre(sel);
        if (sig >= 0) sel = sig;
      }
      pintar();
      comprobar();
    }

    var FRASES_MAL = [
      'Mmm… todavía no tiene sentido. Alguna letra está cambiada.',
      'Casi, casi… pero algo no cuadra. ¡Repasa las palabras, Natalia!',
      'Baltasar dice que así no se lee bien. Revisa alguna letra.'
    ];
    function comprobar() {
      if (ganado || !N.llenas()) return;
      if (N.correctas()) { victoria(); return; }
      api.sonido('mal');
      api.decir(FRASES_MAL[avisosMal % FRASES_MAL.length]);
      avisosMal++;
      papel.classList.remove('j-cifrado-mal');
      void papel.offsetWidth;
      papel.classList.add('j-cifrado-mal');
    }

    function usarPista() {
      if (ganado || Date.now() < esperaHasta) return;
      var s = N.pista();
      if (!s) return;
      pistasUsadas++;
      esperaHasta = Date.now() + SEG_ESPERA * 1000;
      api.sonido('bien');
      var quien = ['Gaspar', 'Melchor', 'Baltasar'][(pistasUsadas - 1) % 3];
      api.decir(quien + ' ha olfateado la nota (¡puaj, calcetín!): ese símbolo es la «' + s.letra + '».');
      if (sel < 0 || S[sel].fija || S[sel].puesta) { var sig = siguienteLibre(sel < 0 ? s.id : sel); if (sig >= 0 || S[sel] && S[sel].fija) sel = sig; }
      pintar();
      tick();
      comprobar();
    }

    function tick() {
      if (ganado) return;
      var ahora = Date.now();
      if (!pistaVisible && ahora - inicio >= SEG_PISTA * 1000) {
        pistaVisible = true;
        btnPista.hidden = false;
        api.decir('¿Te atascas? Pulsa «Pista» y los Reyes te chivan una letra.');
      }
      if (pistaVisible) {
        var resta = Math.ceil((esperaHasta - ahora) / 1000);
        if (resta > 0) { btnPista.disabled = true; btnPista.textContent = 'Pista (' + resta + ')'; }
        else { btnPista.disabled = false; btnPista.textContent = 'Pista'; }
      }
    }
    var intervalo = setInterval(tick, 250);

    function victoria() {
      if (ganado) return;
      ganado = true;
      sel = -1;
      clearInterval(intervalo);
      pintar();
      api.sonido('gana');
      celdas.forEach(function (c) { c.b.style.setProperty('--d', (calma ? 0 : c.n * 0.014) + 's'); });
      raiz.classList.add('j-cifrado-gana');
      api.decir('¡Descifrado! Papá Noel está en la Montaña Perdida… ¡y la clave es DOS MIL VEINTICUATRO!');
      despues(calma ? 100 : 950, function () {
        palabras.forEach(function (p) { if (p.clave) p.el.classList.add('j-cifrado-clave'); });
        final.textContent = 'La clave es DOS MIL VEINTICUATRO';
        final.classList.add('j-cifrado-ver');
      });
      despues(calma ? 700 : 1600, function () { api.ganar(); });
    }

    /* ---------- eventos ---------- */
    function alTocarMsg(ev) {
      var b = ev.target.closest ? ev.target.closest('.j-cifrado-c') : null;
      if (!b || !msg.contains(b)) return;
      var sid = +b.getAttribute('data-s');
      if (S[sid].fija) { api.sonido('toque'); return; }
      seleccionar(sid);
    }
    function alTocarTeclado(ev) {
      var t = ev.target.closest ? ev.target.closest('.j-cifrado-tecla') : null;
      if (!t || t.disabled) return;
      escribir(t.getAttribute('data-k'));
    }
    function alTeclear(ev) {
      if (ganado || ev.ctrlKey || ev.metaKey || ev.altKey || esCampo(ev.target)) return;
      var k = ev.key || '';
      if (k === 'Backspace' || k === 'Delete') { ev.preventDefault(); escribir(''); return; }
      if (k === 'ArrowRight' || k === 'ArrowLeft') {
        ev.preventDefault();
        var s = siguienteEditable(sel < 0 ? 0 : sel, k === 'ArrowRight' ? 1 : -1);
        if (s >= 0) seleccionar(s);
        return;
      }
      if (k.length === 1) {
        var L = k.toUpperCase();
        if (esLetra(L)) { ev.preventDefault(); escribir(L); }
      }
    }
    msg.addEventListener('click', alTocarMsg);
    teclado.addEventListener('click', alTocarTeclado);
    btnPista.addEventListener('click', usarPista);
    window.addEventListener('keydown', alTeclear);

    sel = siguienteLibre(-1);
    pintar();
    api.decir('¡Una nota clavada en el abeto… y huele a calcetín! El sello del villano nos chiva cuatro letras. ¡Descifra el resto, Natalia!');

    if (api.prueba) {
      // Resuelve por el camino normal: elige cada símbolo y escribe su letra con el teclado.
      window.__resolver = function () {
        S.forEach(function (s) {
          if (!s.fija && s.puesta !== s.letra && !ganado) { seleccionar(s.id); escribir(s.letra); }
        });
      };
    }

    return function desmontar() {
      clearInterval(intervalo);
      timers.forEach(clearTimeout);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('keydown', alTeclear);
      msg.removeEventListener('click', alTocarMsg);
      teclado.removeEventListener('click', alTocarTeclado);
      btnPista.removeEventListener('click', usarPista);
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      if (api.prueba) { try { delete window.__resolver; } catch (e) { window.__resolver = undefined; } }
    };
  }

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS[ID] = {
    titulo: 'El mensaje cifrado',
    reglas: 'Cada símbolo es siempre la misma letra. Toca un símbolo, elige su letra en el teclado y descifra la nota del villano.',
    montar: montar,
    // solo para las pruebas automáticas (node)
    _nucleo: { MENSAJE: MENSAJE, CLAVE: CLAVE, CONOCIDAS: CONOCIDAS, TECLAS: TECLAS, GLIFOS: GLIFOS, CIFRA: CIFRA, crearNucleo: crearNucleo, svgGlifo: svgGlifo }
  };
})();
